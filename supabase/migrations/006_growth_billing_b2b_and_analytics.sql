-- ÖGRENGO Migration 006: Monetization (Stripe), Persistent TTS Cache, Acoustic Sub-scores,
-- Referrals, Live Leagues, B2B2C Classrooms, Real Parental Consent & Product Funnel Telemetry
-- Idempotent and safe to re-run without deleting existing data.

-- =========================================================================
-- 1. EXTEND XP EVENTS SOURCE TYPES & PRONUNCIATION ACOUSTIC SUB-SCORES
-- =========================================================================

ALTER TABLE public.xp_events
  DROP CONSTRAINT IF EXISTS xp_events_source_type_check;

ALTER TABLE public.xp_events
  ADD CONSTRAINT xp_events_source_type_check CHECK (source_type IN (
    'lesson_complete', 'exercise_correct', 'vocab_review',
    'speaking_turn', 'mission_complete', 'achievement_bonus', 'referral_bonus'
  ));

ALTER TABLE public.pronunciation_results
  ADD COLUMN IF NOT EXISTS phoneme_score INT CHECK (phoneme_score IS NULL OR (phoneme_score BETWEEN 0 AND 100)),
  ADD COLUMN IF NOT EXISTS fluency_score INT CHECK (fluency_score IS NULL OR (fluency_score BETWEEN 0 AND 100)),
  ADD COLUMN IF NOT EXISTS stress_score INT CHECK (stress_score IS NULL OR (stress_score BETWEEN 0 AND 100)),
  ADD COLUMN IF NOT EXISTS wpm INT CHECK (wpm IS NULL OR wpm >= 0);

-- =========================================================================
-- 2. REAL PARENTAL CONSENT VERIFICATION TOKENS (COPPA / KVKK / GDPR)
-- =========================================================================

ALTER TABLE public.parental_controls
  ADD COLUMN IF NOT EXISTS consent_token_hash TEXT,
  ADD COLUMN IF NOT EXISTS consent_code_expires_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS consent_requested_at TIMESTAMPTZ;

-- =========================================================================
-- 3. MONETIZATION & BILLING LEDGER (STRIPE / PLAY BILLING READY)
-- =========================================================================

ALTER TABLE public.subscriptions
  ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT,
  ADD COLUMN IF NOT EXISTS trial_ends_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS cancel_at_period_end BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS public.billing_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  provider TEXT NOT NULL CHECK (provider IN ('stripe', 'google_play', 'apple_iap', 'admin_grant', 'trial')),
  external_event_id TEXT NOT NULL UNIQUE,
  event_type TEXT NOT NULL,
  tier TEXT CHECK (tier IS NULL OR tier IN ('free', 'plus', 'pro')),
  amount_cents INT NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'USD',
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_billing_events_user ON public.billing_events(user_id, created_at DESC);
ALTER TABLE public.billing_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own billing events" ON public.billing_events;
CREATE POLICY "Users read own billing events" ON public.billing_events
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Super admins read all billing events" ON public.billing_events;
CREATE POLICY "Super admins read all billing events" ON public.billing_events
  FOR SELECT USING (public.is_super_admin());

-- =========================================================================
-- 4. PERSISTENT SERVER TTS AUDIO CACHE (REDUCES AI VOICE UNIT COST)
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.tts_audio_cache (
  cache_key TEXT PRIMARY KEY,
  teacher_id TEXT NOT NULL,
  audio_base64 TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  voice TEXT,
  language TEXT,
  hit_count INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_used_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.tts_audio_cache ENABLE ROW LEVEL SECURITY;
-- Strictly server/service_role managed (no public policies).

-- =========================================================================
-- 5. VIRAL GROWTH: REFERRAL CODES & REDEMPTIONS
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.referral_codes (
  user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  redeemed_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.referral_redemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  referred_user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  reward_granted BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (referrer_user_id <> referred_user_id)
);

CREATE INDEX IF NOT EXISTS idx_referral_redemptions_referrer ON public.referral_redemptions(referrer_user_id, created_at DESC);

ALTER TABLE public.referral_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_redemptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own referral code" ON public.referral_codes;
CREATE POLICY "Users read own referral code" ON public.referral_codes
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users read own referral redemptions" ON public.referral_redemptions;
CREATE POLICY "Users read own referral redemptions" ON public.referral_redemptions
  FOR SELECT USING (auth.uid() = referrer_user_id OR auth.uid() = referred_user_id);

-- =========================================================================
-- 6. B2B2C SCHOOL & CLASSROOM MANAGEMENT
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.classrooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  school_name TEXT NOT NULL CHECK (char_length(school_name) BETWEEN 2 AND 120),
  class_name TEXT NOT NULL CHECK (char_length(class_name) BETWEEN 2 AND 120),
  join_code TEXT NOT NULL UNIQUE,
  cefr_level TEXT NOT NULL DEFAULT 'A1' CHECK (cefr_level IN ('Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  seat_limit INT NOT NULL DEFAULT 40 CHECK (seat_limit BETWEEN 1 AND 500),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.classroom_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  classroom_id UUID NOT NULL REFERENCES public.classrooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  member_role TEXT NOT NULL DEFAULT 'student' CHECK (member_role IN ('student', 'teacher')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (classroom_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.classroom_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  classroom_id UUID NOT NULL REFERENCES public.classrooms(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 2 AND 140),
  unit_slug TEXT,
  target_xp INT NOT NULL DEFAULT 50 CHECK (target_xp BETWEEN 10 AND 1000),
  due_date DATE,
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_classroom_members_user ON public.classroom_members(user_id);
CREATE INDEX IF NOT EXISTS idx_classroom_assignments_room ON public.classroom_assignments(classroom_id, created_at DESC);

ALTER TABLE public.classrooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classroom_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classroom_assignments ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_classroom_owner(p_classroom_id UUID, p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.classrooms c
    WHERE c.id = p_classroom_id AND c.owner_user_id = p_user_id
  );
$$;

CREATE OR REPLACE FUNCTION public.is_classroom_member(p_classroom_id UUID, p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.classroom_members m
    WHERE m.classroom_id = p_classroom_id AND m.user_id = p_user_id
  );
$$;

DROP POLICY IF EXISTS "Members and admins read classrooms" ON public.classrooms;
CREATE POLICY "Members and admins read classrooms" ON public.classrooms
  FOR SELECT USING (
    public.is_super_admin()
    OR owner_user_id = auth.uid()
    OR public.is_classroom_member(id, auth.uid())
  );

DROP POLICY IF EXISTS "Members and admins read classroom members" ON public.classroom_members;
CREATE POLICY "Members and admins read classroom members" ON public.classroom_members
  FOR SELECT USING (
    public.is_super_admin()
    OR user_id = auth.uid()
    OR public.is_classroom_owner(classroom_id, auth.uid())
  );

DROP POLICY IF EXISTS "Members and admins read classroom assignments" ON public.classroom_assignments;
CREATE POLICY "Members and admins read classroom assignments" ON public.classroom_assignments
  FOR SELECT USING (
    public.is_super_admin()
    OR public.is_classroom_member(classroom_id, auth.uid())
    OR public.is_classroom_owner(classroom_id, auth.uid())
  );

-- =========================================================================
-- 7. PRODUCT FUNNEL TELEMETRY (INVESTOR DATA ROOM KPI EVENTS)
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.product_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  anonymous_id TEXT,
  event_name TEXT NOT NULL CHECK (char_length(event_name) BETWEEN 2 AND 80),
  properties JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_product_events_name_created ON public.product_events(event_name, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_product_events_user_created ON public.product_events(user_id, created_at DESC);

ALTER TABLE public.product_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Super admins read product events" ON public.product_events;
CREATE POLICY "Super admins read product events" ON public.product_events
  FOR SELECT USING (public.is_super_admin());
