-- ÖGRENGO Migration 002: RBAC, Admin Audit Logs, Parent-Child Links, Sync Slugs & Hardened RLS
-- Preserves all 25 tables from 001_initial_schema.sql without deleting or breaking existing schema.
-- Apply in Supabase SQL Editor or via `supabase db push`.

-- =========================================================================
-- 1. ADD SLUG & SYNC COLUMNS FOR RELIABLE CROSS-DEVICE PROGRESSION SYNC
-- =========================================================================

ALTER TABLE public.user_profiles
  ADD COLUMN IF NOT EXISTS support_turkish BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS placement_score INT CHECK (placement_score IS NULL OR (placement_score BETWEEN 0 AND 100)),
  ADD COLUMN IF NOT EXISTS weak_areas TEXT[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS saved_words TEXT[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS last_synced_at TIMESTAMPTZ;

ALTER TABLE public.units
  ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE;

ALTER TABLE public.lessons
  ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE;

ALTER TABLE public.vocabulary
  ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE;

CREATE INDEX IF NOT EXISTS idx_units_slug ON public.units(slug) WHERE slug IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_lessons_slug ON public.lessons(slug) WHERE slug IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_vocabulary_slug ON public.vocabulary(slug) WHERE slug IS NOT NULL;

-- Ensure initial super admin role cannot be claimed during signup.
-- public.handle_new_auth_user() remains strictly 'learner'.
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, email, role, account_status)
  VALUES (NEW.id, NEW.email, 'learner', 'active')
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        updated_at = NOW();

  INSERT INTO public.user_profiles (user_id, display_name)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'display_name'), ''), split_part(COALESCE(NEW.email, 'Explorer'), '@', 1))
  )
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.daily_streaks (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.subscriptions (user_id, tier, status)
  VALUES (NEW.id, 'free', 'active')
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.parental_controls (
    user_id, consent_verified, hide_public_leaderboards, disable_external_messaging, audio_storage_opt_in
  )
  VALUES (NEW.id, FALSE, TRUE, TRUE, FALSE)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- =========================================================================
-- 2. ADMIN AUDIT LOGS (IMMUTABLE)
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  actor_email TEXT,
  action TEXT NOT NULL CHECK (char_length(action) BETWEEN 2 AND 120),
  target_type TEXT NOT NULL CHECK (char_length(target_type) BETWEEN 2 AND 60),
  target_id TEXT,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_created ON public.admin_audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_actor ON public.admin_audit_logs(actor_user_id, created_at DESC);
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- Audit logs are read-only for active super admins; inserts happen via service_role or active content/super admin.
DROP POLICY IF EXISTS "Super admins read audit logs" ON public.admin_audit_logs;
CREATE POLICY "Super admins read audit logs" ON public.admin_audit_logs
  FOR SELECT USING (public.is_super_admin());

DROP POLICY IF EXISTS "Content admins insert own audit logs" ON public.admin_audit_logs;
CREATE POLICY "Content admins insert own audit logs" ON public.admin_audit_logs
  FOR INSERT WITH CHECK (public.is_content_admin() AND actor_user_id = auth.uid());

-- Explicitly NO UPDATE or DELETE policies on admin_audit_logs (immutable ledger).

-- =========================================================================
-- 3. PARENT-CHILD VERIFIED RELATIONSHIPS
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.parent_child_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  child_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  relationship TEXT NOT NULL DEFAULT 'parent' CHECK (relationship IN ('parent', 'guardian')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'revoked')),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (parent_user_id, child_user_id),
  CHECK (parent_user_id <> child_user_id)
);

CREATE INDEX IF NOT EXISTS idx_parent_child_parent ON public.parent_child_links(parent_user_id, status);
CREATE INDEX IF NOT EXISTS idx_parent_child_child ON public.parent_child_links(child_user_id, status);

DROP TRIGGER IF EXISTS trg_parent_child_links_updated_at ON public.parent_child_links;
CREATE TRIGGER trg_parent_child_links_updated_at
  BEFORE UPDATE ON public.parent_child_links
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.parent_child_links ENABLE ROW LEVEL SECURITY;

-- =========================================================================
-- 4. RBAC HELPER FUNCTIONS (NON-RECURSIVE, SECURITY DEFINER)
-- =========================================================================

CREATE OR REPLACE FUNCTION public.has_role(required_roles TEXT[])
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users u
    WHERE u.id = auth.uid()
      AND u.role = ANY(required_roles)
      AND u.account_status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_parent_of(target_child_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.parent_child_links pcl
    JOIN public.users u ON u.id = pcl.parent_user_id
    WHERE pcl.parent_user_id = auth.uid()
      AND pcl.child_user_id = target_child_id
      AND pcl.status = 'active'
      AND u.role IN ('parent', 'admin')
      AND u.account_status = 'active'
  );
$$;

-- =========================================================================
-- 5. PREVENT SELF-ROLE ESCALATION & LAST-ADMIN REMOVAL
-- =========================================================================

CREATE OR REPLACE FUNCTION public.protect_user_role_and_status()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  jwt_role TEXT := COALESCE(current_setting('request.jwt.claim.role', TRUE), '');
  active_admins INT;
BEGIN
  -- Allow trusted server-side service_role or direct postgres migrations.
  IF jwt_role IN ('', 'service_role') AND auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;

  -- Block non-super-admins from changing role or account_status.
  IF (NEW.role IS DISTINCT FROM OLD.role OR NEW.account_status IS DISTINCT FROM OLD.account_status) THEN
    IF NOT public.is_super_admin() THEN
      RAISE EXCEPTION 'Only an active super admin or server service role may change user role or status.';
    END IF;
    -- Prevent a super admin from removing their own admin access or leaving zero active admins.
    IF OLD.role = 'admin' AND OLD.account_status = 'active'
       AND (NEW.role <> 'admin' OR NEW.account_status <> 'active') THEN
      IF OLD.id = auth.uid() THEN
        RAISE EXCEPTION 'Super admins cannot demote or suspend their own account.';
      END IF;
      SELECT COUNT(*) INTO active_admins
      FROM public.users
      WHERE role = 'admin' AND account_status = 'active' AND id <> OLD.id;
      IF active_admins = 0 THEN
        RAISE EXCEPTION 'At least one active super admin must remain in the system.';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_user_role_and_status ON public.users;
CREATE TRIGGER trg_protect_user_role_and_status
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.protect_user_role_and_status();

-- Prevent learners from directly flipping parental_controls.consent_verified
CREATE OR REPLACE FUNCTION public.protect_parental_consent_flag()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  jwt_role TEXT := COALESCE(current_setting('request.jwt.claim.role', TRUE), '');
BEGIN
  IF jwt_role IN ('', 'service_role') AND auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;
  IF NEW.consent_verified IS DISTINCT FROM OLD.consent_verified AND NOT public.is_super_admin() THEN
    RAISE EXCEPTION 'Parental consent verification must be completed through a verified server workflow.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_parental_consent_flag ON public.parental_controls;
CREATE TRIGGER trg_protect_parental_consent_flag
  BEFORE UPDATE ON public.parental_controls
  FOR EACH ROW EXECUTE FUNCTION public.protect_parental_consent_flag();

-- =========================================================================
-- 6. SAFE ONE-TIME INITIAL SUPER ADMIN BOOTSTRAP FUNCTION (SERVICE_ROLE ONLY)
-- =========================================================================

CREATE OR REPLACE FUNCTION public.bootstrap_initial_super_admin(target_email TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  allowed_email CONSTANT TEXT := 'nurullahyasarny@gmail.com';
  normalized_email TEXT := lower(trim(COALESCE(target_email, '')));
  existing_admin_count INT;
  target_user_id UUID;
BEGIN
  IF normalized_email <> allowed_email THEN
    RETURN jsonb_build_object('ok', FALSE, 'error', 'EMAIL_NOT_AUTHORIZED');
  END IF;

  SELECT COUNT(*) INTO existing_admin_count
  FROM public.users
  WHERE role = 'admin' AND account_status = 'active';

  IF existing_admin_count > 0 THEN
    RETURN jsonb_build_object('ok', FALSE, 'error', 'SUPER_ADMIN_ALREADY_EXISTS');
  END IF;

  SELECT au.id INTO target_user_id
  FROM auth.users au
  WHERE lower(au.email) = allowed_email
    AND au.email_confirmed_at IS NOT NULL
  LIMIT 1;

  IF target_user_id IS NULL THEN
    RETURN jsonb_build_object('ok', FALSE, 'error', 'VERIFIED_AUTH_USER_NOT_FOUND');
  END IF;

  INSERT INTO public.users (id, email, role, account_status)
  VALUES (target_user_id, allowed_email, 'admin', 'active')
  ON CONFLICT (id) DO UPDATE
    SET role = 'admin',
        account_status = 'active',
        updated_at = NOW();

  INSERT INTO public.admin_audit_logs (actor_user_id, actor_email, action, target_type, target_id, details)
  VALUES (
    target_user_id,
    allowed_email,
    'bootstrap.initial_super_admin',
    'user',
    target_user_id::text,
    jsonb_build_object('method', 'bootstrap_initial_super_admin_rpc')
  );

  RETURN jsonb_build_object('ok', TRUE, 'userId', target_user_id, 'email', allowed_email, 'role', 'admin');
END;
$$;

REVOKE ALL ON FUNCTION public.bootstrap_initial_super_admin(TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bootstrap_initial_super_admin(TEXT) TO service_role;

-- =========================================================================
-- 7. UPDATED RLS POLICIES FOR ADMIN, CONTENT_EDITOR, PARENT, LEARNER
-- =========================================================================

-- parent_child_links policies
DROP POLICY IF EXISTS "Parents read own child links" ON public.parent_child_links;
CREATE POLICY "Parents read own child links" ON public.parent_child_links
  FOR SELECT USING (auth.uid() = parent_user_id OR auth.uid() = child_user_id OR public.is_super_admin());

DROP POLICY IF EXISTS "Super admins manage child links" ON public.parent_child_links;
CREATE POLICY "Super admins manage child links" ON public.parent_child_links
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

-- Super admins can view all user profiles, progress, streaks, missions, speaking sessions, parental controls, subscriptions
DROP POLICY IF EXISTS "Super admins read all profiles" ON public.user_profiles;
CREATE POLICY "Super admins read all profiles" ON public.user_profiles
  FOR SELECT USING (public.is_super_admin());

DROP POLICY IF EXISTS "Parents read linked child profiles" ON public.user_profiles;
CREATE POLICY "Parents read linked child profiles" ON public.user_profiles
  FOR SELECT USING (public.is_parent_of(user_id));

DROP POLICY IF EXISTS "Super admins read all progress" ON public.user_progress;
CREATE POLICY "Super admins read all progress" ON public.user_progress
  FOR SELECT USING (public.is_super_admin());

DROP POLICY IF EXISTS "Parents read linked child progress" ON public.user_progress;
CREATE POLICY "Parents read linked child progress" ON public.user_progress
  FOR SELECT USING (public.is_parent_of(user_id));

DROP POLICY IF EXISTS "Super admins read all streaks" ON public.daily_streaks;
CREATE POLICY "Super admins read all streaks" ON public.daily_streaks
  FOR SELECT USING (public.is_super_admin());

DROP POLICY IF EXISTS "Parents read linked child streaks" ON public.daily_streaks;
CREATE POLICY "Parents read linked child streaks" ON public.daily_streaks
  FOR SELECT USING (public.is_parent_of(user_id));

DROP POLICY IF EXISTS "Super admins read all missions" ON public.user_missions;
CREATE POLICY "Super admins read all missions" ON public.user_missions
  FOR SELECT USING (public.is_super_admin());

DROP POLICY IF EXISTS "Parents read linked child missions" ON public.user_missions;
CREATE POLICY "Parents read linked child missions" ON public.user_missions
  FOR SELECT USING (public.is_parent_of(user_id));

DROP POLICY IF EXISTS "Super admins read all speaking sessions" ON public.speaking_sessions;
CREATE POLICY "Super admins read all speaking sessions" ON public.speaking_sessions
  FOR SELECT USING (public.is_super_admin());

DROP POLICY IF EXISTS "Parents read linked child speaking sessions" ON public.speaking_sessions;
CREATE POLICY "Parents read linked child speaking sessions" ON public.speaking_sessions
  FOR SELECT USING (public.is_parent_of(user_id));

DROP POLICY IF EXISTS "Super admins read all pronunciation results" ON public.pronunciation_results;
CREATE POLICY "Super admins read all pronunciation results" ON public.pronunciation_results
  FOR SELECT USING (public.is_super_admin());

DROP POLICY IF EXISTS "Parents read linked child pronunciation" ON public.pronunciation_results;
CREATE POLICY "Parents read linked child pronunciation" ON public.pronunciation_results
  FOR SELECT USING (public.is_parent_of(user_id));

DROP POLICY IF EXISTS "Super admins manage parental controls" ON public.parental_controls;
CREATE POLICY "Super admins manage parental controls" ON public.parental_controls
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "Parents read linked child parental controls" ON public.parental_controls;
CREATE POLICY "Parents read linked child parental controls" ON public.parental_controls
  FOR SELECT USING (public.is_parent_of(user_id));

DROP POLICY IF EXISTS "Super admins manage subscriptions" ON public.subscriptions;
CREATE POLICY "Super admins manage subscriptions" ON public.subscriptions
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "Super admins read all user achievements" ON public.user_achievements;
CREATE POLICY "Super admins read all user achievements" ON public.user_achievements
  FOR SELECT USING (public.is_super_admin());

DROP POLICY IF EXISTS "Super admins read all review schedules" ON public.review_schedule;
CREATE POLICY "Super admins read all review schedules" ON public.review_schedule
  FOR SELECT USING (public.is_super_admin());

-- Ensure content_editor & admin can read unpublished catalog rows (already covered by FOR ALL USING is_content_admin())
-- Ensure learner cannot insert into users directly with elevated role
DROP POLICY IF EXISTS "Users cannot self-insert elevated role" ON public.users;
CREATE POLICY "Users cannot self-insert elevated role" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id AND role = 'learner' AND account_status = 'active');

-- Refresh safe views with SECURITY INVOKER so RLS always applies strictly
ALTER VIEW public.public_exercises SET (security_invoker = true);
ALTER VIEW public.public_exercise_options SET (security_invoker = true);
