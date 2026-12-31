-- Transactional event ledger for Pre-A1 SRS. A unique event key makes retries
-- safe even when requests arrive concurrently or out of order.
CREATE TABLE IF NOT EXISTS public.pre_a1_review_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  vocab_slug TEXT NOT NULL CHECK (vocab_slug ~ '^v_kids_[a-z0-9_]+$'),
  idempotency_key TEXT NOT NULL,
  rating TEXT NOT NULL CHECK (rating IN ('again', 'hard', 'good', 'easy')),
  response_ms INT NOT NULL DEFAULT 0 CHECK (response_ms BETWEEN 0 AND 120000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, idempotency_key)
);

CREATE INDEX IF NOT EXISTS idx_pre_a1_review_events_user_vocab
  ON public.pre_a1_review_events(user_id, vocab_slug, created_at);

ALTER TABLE public.pre_a1_review_events ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.apply_pre_a1_vocab_review(
  p_user_id UUID,
  p_vocab_slug TEXT,
  p_idempotency_key TEXT,
  p_rating TEXT,
  p_response_ms INT
)
RETURNS TABLE (
  duplicate BOOLEAN,
  interval_days INT,
  ease_factor NUMERIC,
  exposure_count INT,
  correct_count INT,
  incorrect_count INT,
  avg_response_ms INT,
  retention_score INT,
  last_reviewed_at TIMESTAMPTZ,
  next_review_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inserted INT;
  v_prev public.pre_a1_review_schedule%ROWTYPE;
  v_interval INT;
  v_idx INT;
  v_ease NUMERIC(3,2);
  v_exposure INT;
  v_correct INT;
  v_incorrect INT;
  v_avg INT;
  v_retention INT;
  v_now TIMESTAMPTZ := NOW();
BEGIN
  IF p_vocab_slug !~ '^v_kids_[a-z0-9_]+$'
     OR p_rating NOT IN ('again', 'hard', 'good', 'easy')
     OR p_response_ms < 0 OR p_response_ms > 120000
     OR length(p_idempotency_key) < 8 OR length(p_idempotency_key) > 160 THEN
    RAISE EXCEPTION 'INVALID_REVIEW_EVENT';
  END IF;

  INSERT INTO pre_a1_review_events(user_id, vocab_slug, idempotency_key, rating, response_ms)
  VALUES (p_user_id, p_vocab_slug, p_idempotency_key, p_rating, p_response_ms)
  ON CONFLICT (user_id, idempotency_key) DO NOTHING;
  GET DIAGNOSTICS v_inserted = ROW_COUNT;

  IF v_inserted = 0 THEN
    RETURN QUERY
      SELECT TRUE, s.interval_days, s.ease_factor, s.exposure_count,
             s.correct_count, s.incorrect_count, s.avg_response_ms,
             s.retention_score, s.last_reviewed_at, s.next_review_at
      FROM pre_a1_review_schedule s
      WHERE s.user_id = p_user_id AND s.vocab_slug = p_vocab_slug;
    RETURN;
  END IF;

  INSERT INTO pre_a1_review_schedule(user_id, vocab_slug)
  VALUES (p_user_id, p_vocab_slug)
  ON CONFLICT (user_id, vocab_slug) DO NOTHING;

  SELECT * INTO v_prev
  FROM pre_a1_review_schedule
  WHERE user_id = p_user_id AND vocab_slug = p_vocab_slug
  FOR UPDATE;

  v_idx := CASE v_prev.interval_days
    WHEN 1 THEN 1 WHEN 3 THEN 2 WHEN 7 THEN 3 WHEN 14 THEN 4 WHEN 30 THEN 5 ELSE 0 END;
  v_interval := CASE p_rating
    WHEN 'again' THEN 0
    WHEN 'hard' THEN (ARRAY[0,1,3,7,14,30])[LEAST(6, GREATEST(2, v_idx + 1))]
    WHEN 'easy' THEN (ARRAY[0,1,3,7,14,30])[LEAST(6, v_idx + 3)]
    ELSE (ARRAY[0,1,3,7,14,30])[LEAST(6, v_idx + 2)]
  END;
  v_ease := GREATEST(1.30, LEAST(3.00,
    COALESCE(v_prev.ease_factor, 2.50) +
    CASE p_rating WHEN 'again' THEN -0.20 WHEN 'hard' THEN -0.05 WHEN 'easy' THEN 0.15 ELSE 0.05 END
  ));
  v_exposure := v_prev.exposure_count + 1;
  v_correct := v_prev.correct_count + CASE WHEN p_rating = 'again' THEN 0 ELSE 1 END;
  v_incorrect := v_prev.incorrect_count + CASE WHEN p_rating = 'again' THEN 1 ELSE 0 END;
  v_avg := CASE WHEN v_prev.exposure_count = 0 THEN p_response_ms
                ELSE ROUND((v_prev.avg_response_ms + p_response_ms) / 2.0)::INT END;
  v_retention := ROUND((v_correct::NUMERIC / v_exposure) * 100)::INT;

  UPDATE pre_a1_review_schedule SET
    interval_days = v_interval,
    ease_factor = v_ease,
    exposure_count = v_exposure,
    correct_count = v_correct,
    incorrect_count = v_incorrect,
    avg_response_ms = v_avg,
    retention_score = v_retention,
    last_reviewed_at = v_now,
    next_review_at = v_now + make_interval(days => v_interval),
    last_idempotency_key = p_idempotency_key
  WHERE user_id = p_user_id AND vocab_slug = p_vocab_slug;

  RETURN QUERY
    SELECT FALSE, s.interval_days, s.ease_factor, s.exposure_count,
           s.correct_count, s.incorrect_count, s.avg_response_ms,
           s.retention_score, s.last_reviewed_at, s.next_review_at
    FROM pre_a1_review_schedule s
    WHERE s.user_id = p_user_id AND s.vocab_slug = p_vocab_slug;
END;
$$;

REVOKE ALL ON FUNCTION public.apply_pre_a1_vocab_review(UUID, TEXT, TEXT, TEXT, INT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.apply_pre_a1_vocab_review(UUID, TEXT, TEXT, TEXT, INT) TO service_role;
