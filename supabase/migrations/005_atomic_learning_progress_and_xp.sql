-- ÖGRENGO Migration 005: Atomic XP Ledger, Learning Activity Logs, Idempotency & Tamper-Proof RLS
-- Preserves all existing tables from 001–004 without deleting any data.
-- Idempotent and safe to re-run. Apply in Supabase SQL Editor.

-- =========================================================================
-- 1. ADD DAILY XP COLUMNS TO user_profiles & IDEMPOTENCY COLUMNS TO user_answers
-- =========================================================================

ALTER TABLE public.user_profiles
  ADD COLUMN IF NOT EXISTS daily_xp INT NOT NULL DEFAULT 0 CHECK (daily_xp >= 0),
  ADD COLUMN IF NOT EXISTS daily_xp_date DATE;

ALTER TABLE public.user_answers
  ADD COLUMN IF NOT EXISTS exercise_slug TEXT,
  ADD COLUMN IF NOT EXISTS idempotency_key TEXT;

CREATE INDEX IF NOT EXISTS idx_user_answers_user_created ON public.user_answers(user_id, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_user_answers_idempotency
  ON public.user_answers(user_id, idempotency_key)
  WHERE idempotency_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_user_progress_user_status ON public.user_progress(user_id, status);
CREATE INDEX IF NOT EXISTS idx_user_missions_user_date ON public.user_missions(user_id, mission_date DESC);

-- =========================================================================
-- 2. IMMUTABLE XP EVENTS LEDGER (SERVER/SERVICE_ROLE WRITES ONLY)
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.xp_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  source_type TEXT NOT NULL CHECK (source_type IN (
    'lesson_complete', 'exercise_correct', 'vocab_review',
    'speaking_turn', 'mission_complete', 'achievement_bonus'
  )),
  source_id TEXT NOT NULL,
  xp_amount INT NOT NULL CHECK (xp_amount > 0 AND xp_amount <= 500),
  idempotency_key TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, idempotency_key)
);

-- Guarantee that the same lesson, daily mission, or achievement can NEVER grant XP twice.
CREATE UNIQUE INDEX IF NOT EXISTS idx_xp_events_unique_single_award
  ON public.xp_events(user_id, source_type, source_id)
  WHERE source_type IN ('lesson_complete', 'mission_complete', 'achievement_bonus');

CREATE INDEX IF NOT EXISTS idx_xp_events_user_created ON public.xp_events(user_id, created_at DESC);

ALTER TABLE public.xp_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own xp events" ON public.xp_events;
CREATE POLICY "Users read own xp events" ON public.xp_events
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Parents read linked child xp events" ON public.xp_events;
CREATE POLICY "Parents read linked child xp events" ON public.xp_events
  FOR SELECT USING (public.is_parent_of(user_id));

DROP POLICY IF EXISTS "Super admins read all xp events" ON public.xp_events;
CREATE POLICY "Super admins read all xp events" ON public.xp_events
  FOR SELECT USING (public.is_super_admin());

-- Intentionally NO INSERT/UPDATE/DELETE policies for anon/authenticated (service_role / RPC only).

-- =========================================================================
-- 3. LEARNING ACTIVITY LOGS (IMMUTABLE AUDIT FOR LEARNER & ADMIN REPORTS)
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.learning_activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN (
    'lesson_started', 'exercise_answered', 'lesson_completed', 'unit_completed',
    'vocab_reviewed', 'speaking_completed', 'mission_completed', 'achievement_earned'
  )),
  entity_slug TEXT,
  xp_awarded INT NOT NULL DEFAULT 0 CHECK (xp_awarded >= 0),
  score INT CHECK (score IS NULL OR (score BETWEEN 0 AND 100)),
  idempotency_key TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_learning_activity_idempotency
  ON public.learning_activity_logs(user_id, idempotency_key)
  WHERE idempotency_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_learning_activity_user_created
  ON public.learning_activity_logs(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_learning_activity_created
  ON public.learning_activity_logs(created_at DESC);

ALTER TABLE public.learning_activity_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own learning activity" ON public.learning_activity_logs;
CREATE POLICY "Users read own learning activity" ON public.learning_activity_logs
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Parents read linked child learning activity" ON public.learning_activity_logs;
CREATE POLICY "Parents read linked child learning activity" ON public.learning_activity_logs
  FOR SELECT USING (public.is_parent_of(user_id));

DROP POLICY IF EXISTS "Super admins read all learning activity" ON public.learning_activity_logs;
CREATE POLICY "Super admins read all learning activity" ON public.learning_activity_logs
  FOR SELECT USING (public.is_super_admin());

-- =========================================================================
-- 4. PREVENT LEARNERS FROM DIRECTLY INFLATING THEIR OWN XP OR HEARTS
-- =========================================================================

CREATE OR REPLACE FUNCTION public.protect_user_profile_xp()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  jwt_role TEXT := COALESCE(current_setting('request.jwt.claim.role', TRUE), '');
BEGIN
  -- Allow trusted server service_role, direct migrations, and SECURITY DEFINER RPCs.
  IF jwt_role IN ('', 'service_role') OR current_setting('ogrengo.trusted_xp_write', TRUE) = 'on' THEN
    RETURN NEW;
  END IF;

  IF NEW.total_xp IS DISTINCT FROM OLD.total_xp
     OR NEW.daily_xp IS DISTINCT FROM OLD.daily_xp
     OR NEW.daily_xp_date IS DISTINCT FROM OLD.daily_xp_date
     OR NEW.hearts IS DISTINCT FROM OLD.hearts THEN
    IF NOT public.is_super_admin() THEN
      RAISE EXCEPTION 'XP and hearts can only be modified by the trusted server learning engine.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_user_profile_xp ON public.user_profiles;
CREATE TRIGGER trg_protect_user_profile_xp
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_user_profile_xp();

-- Also ensure learners cannot INSERT a profile row with pre-inflated XP.
CREATE OR REPLACE FUNCTION public.protect_user_profile_insert_xp()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  jwt_role TEXT := COALESCE(current_setting('request.jwt.claim.role', TRUE), '');
BEGIN
  IF jwt_role IN ('', 'service_role') THEN
    RETURN NEW;
  END IF;
  IF COALESCE(NEW.total_xp, 0) > 0 OR COALESCE(NEW.daily_xp, 0) > 0 THEN
    IF NOT public.is_super_admin() THEN
      NEW.total_xp := 0;
      NEW.daily_xp := 0;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_user_profile_insert_xp ON public.user_profiles;
CREATE TRIGGER trg_protect_user_profile_insert_xp
  BEFORE INSERT ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_user_profile_insert_xp();

-- =========================================================================
-- 5. ATOMIC IDEMPOTENT XP AWARD RPC (SERVICE_ROLE ONLY)
-- =========================================================================

CREATE OR REPLACE FUNCTION public.award_xp_atomic(
  p_user_id UUID,
  p_source_type TEXT,
  p_source_id TEXT,
  p_xp_amount INT,
  p_idempotency_key TEXT,
  p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inserted_id UUID;
  v_total_xp INT;
  v_daily_xp INT;
  v_today DATE := CURRENT_DATE;
BEGIN
  IF p_xp_amount IS NULL OR p_xp_amount <= 0 OR p_xp_amount > 500 THEN
    RETURN jsonb_build_object('ok', FALSE, 'error', 'INVALID_XP_AMOUNT');
  END IF;

  INSERT INTO public.xp_events (user_id, source_type, source_id, xp_amount, idempotency_key, metadata)
  VALUES (p_user_id, p_source_type, p_source_id, p_xp_amount, p_idempotency_key, COALESCE(p_metadata, '{}'::jsonb))
  ON CONFLICT DO NOTHING
  RETURNING id INTO v_inserted_id;

  IF v_inserted_id IS NULL THEN
    -- Already awarded (idempotent duplicate or duplicate single-award source).
    SELECT total_xp,
           CASE WHEN daily_xp_date = v_today THEN daily_xp ELSE 0 END
      INTO v_total_xp, v_daily_xp
      FROM public.user_profiles
     WHERE user_id = p_user_id;

    RETURN jsonb_build_object(
      'ok', TRUE,
      'awarded', FALSE,
      'xpAwarded', 0,
      'totalXp', COALESCE(v_total_xp, 0),
      'dailyXp', COALESCE(v_daily_xp, 0)
    );
  END IF;

  PERFORM set_config('ogrengo.trusted_xp_write', 'on', TRUE);

  UPDATE public.user_profiles
     SET total_xp = COALESCE(total_xp, 0) + p_xp_amount,
         daily_xp = CASE WHEN daily_xp_date = v_today THEN COALESCE(daily_xp, 0) + p_xp_amount ELSE p_xp_amount END,
         daily_xp_date = v_today,
         last_synced_at = NOW(),
         updated_at = NOW()
   WHERE user_id = p_user_id
   RETURNING total_xp, daily_xp INTO v_total_xp, v_daily_xp;

  RETURN jsonb_build_object(
    'ok', TRUE,
    'awarded', TRUE,
    'eventId', v_inserted_id,
    'xpAwarded', p_xp_amount,
    'totalXp', COALESCE(v_total_xp, p_xp_amount),
    'dailyXp', COALESCE(v_daily_xp, p_xp_amount)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.award_xp_atomic(UUID, TEXT, TEXT, INT, TEXT, JSONB) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.award_xp_atomic(UUID, TEXT, TEXT, INT, TEXT, JSONB) TO service_role;

-- =========================================================================
-- 6. HARDEN DIRECT CLIENT MUTATIONS ON LEARNING PROGRESS & MISSIONS
-- =========================================================================
-- Replace overly permissive learner FOR ALL policies with SELECT-only for progress/missions/streaks
-- so authoritative writes flow exclusively through authenticated server APIs (service_role).
DROP POLICY IF EXISTS "Users manage own progress" ON public.user_progress;
DROP POLICY IF EXISTS "Users read own progress" ON public.user_progress;
CREATE POLICY "Users read own progress" ON public.user_progress
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own missions" ON public.user_missions;
DROP POLICY IF EXISTS "Users read own missions" ON public.user_missions;
CREATE POLICY "Users read own missions" ON public.user_missions
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own streak" ON public.daily_streaks;
DROP POLICY IF EXISTS "Users read own streak" ON public.daily_streaks;
CREATE POLICY "Users read own streak" ON public.daily_streaks
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own answers" ON public.user_answers;
DROP POLICY IF EXISTS "Users read own answers" ON public.user_answers;
CREATE POLICY "Users read own answers" ON public.user_answers
  FOR SELECT USING (auth.uid() = user_id);

-- Keep users able to read own reviews; writes go through server /api/learning/vocab-review
DROP POLICY IF EXISTS "Users manage own reviews" ON public.review_schedule;
DROP POLICY IF EXISTS "Users read own reviews" ON public.review_schedule;
CREATE POLICY "Users read own reviews" ON public.review_schedule
  FOR SELECT USING (auth.uid() = user_id);

-- Note: existing SELECT policies for Super Admin and linked Parents (from Migration 002) remain intact.
