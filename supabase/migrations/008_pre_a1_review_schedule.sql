-- ÖğrenGo Kids: durable SRS records for editorial Pre-A1 vocabulary.
-- This table intentionally stores the stable vocabulary slug without requiring
-- the full curriculum catalog to be seeded in public.vocabulary first.
CREATE TABLE IF NOT EXISTS public.pre_a1_review_schedule (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  vocab_slug TEXT NOT NULL CHECK (vocab_slug ~ '^v_kids_[a-z0-9_]+$'),
  interval_days INT NOT NULL DEFAULT 0 CHECK (interval_days IN (0, 1, 3, 7, 14, 30)),
  ease_factor NUMERIC(3,2) NOT NULL DEFAULT 2.50 CHECK (ease_factor BETWEEN 1.30 AND 3.00),
  exposure_count INT NOT NULL DEFAULT 0 CHECK (exposure_count >= 0),
  correct_count INT NOT NULL DEFAULT 0 CHECK (correct_count >= 0),
  incorrect_count INT NOT NULL DEFAULT 0 CHECK (incorrect_count >= 0),
  avg_response_ms INT NOT NULL DEFAULT 0 CHECK (avg_response_ms >= 0),
  retention_score INT NOT NULL DEFAULT 0 CHECK (retention_score BETWEEN 0 AND 100),
  last_reviewed_at TIMESTAMPTZ,
  next_review_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, vocab_slug),
  CHECK (correct_count + incorrect_count <= exposure_count)
);

CREATE INDEX IF NOT EXISTS idx_pre_a1_review_due
  ON public.pre_a1_review_schedule(user_id, next_review_at);

DROP TRIGGER IF EXISTS trg_pre_a1_review_schedule_updated_at ON public.pre_a1_review_schedule;
CREATE TRIGGER trg_pre_a1_review_schedule_updated_at
  BEFORE UPDATE ON public.pre_a1_review_schedule
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.pre_a1_review_schedule ENABLE ROW LEVEL SECURITY;
-- No learner-facing policies: reads/writes are performed by the authenticated
-- server using the service role after requireAuth has resolved auth.userId.
