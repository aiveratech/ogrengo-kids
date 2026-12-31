-- ÖGRENGO Hardened Normalized PostgreSQL / Supabase Migration (v2 Security Audit)
-- All 25 tables, UUID PKs linked directly to auth.users(id), foreign keys,
-- triggers, validation constraints, indexes, safe public views, and strict RLS.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Automatic updated_at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 1. users — strictly linked 1:1 with Supabase auth.users(id)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE,
  role TEXT NOT NULL DEFAULT 'learner' CHECK (role IN ('learner', 'parent', 'content_editor', 'admin')),
  account_status TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'pending_consent', 'suspended', 'deleted')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Non-recursive RBAC helper for RLS policies
CREATE OR REPLACE FUNCTION public.is_content_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users u
    WHERE u.id = auth.uid()
      AND u.role IN ('admin', 'content_editor')
      AND u.account_status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users u
    WHERE u.id = auth.uid()
      AND u.role = 'admin'
      AND u.account_status = 'active'
  );
$$;

-- 2. user_profiles
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 80),
  age_group TEXT NOT NULL DEFAULT 'adult' CHECK (age_group IN ('child', 'teen', 'adult', 'senior')),
  ui_language TEXT NOT NULL DEFAULT 'tr' CHECK (ui_language IN ('tr', 'en')),
  target_language_code TEXT NOT NULL DEFAULT 'en',
  current_cefr_level TEXT NOT NULL DEFAULT 'A1' CHECK (current_cefr_level IN ('Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  learning_goal TEXT NOT NULL DEFAULT 'everyday',
  daily_goal_xp INT NOT NULL DEFAULT 30 CHECK (daily_goal_xp BETWEEN 10 AND 300),
  preferred_teacher TEXT NOT NULL DEFAULT 'emma' CHECK (preferred_teacher IN ('ogo', 'emma', 'alex')),
  total_xp INT NOT NULL DEFAULT 0 CHECK (total_xp >= 0),
  hearts INT NOT NULL DEFAULT 5 CHECK (hearts BETWEEN 0 AND 5),
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. languages
CREATE TABLE IF NOT EXISTS public.languages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL,
  name_tr TEXT NOT NULL,
  release_status TEXT NOT NULL DEFAULT 'planned' CHECK (release_status IN ('live', 'beta', 'planned')),
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. language_levels
CREATE TABLE IF NOT EXISTS public.language_levels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  language_id UUID NOT NULL REFERENCES public.languages(id) ON DELETE CASCADE,
  cefr_code TEXT NOT NULL CHECK (cefr_code IN ('Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  title_en TEXT NOT NULL,
  title_tr TEXT NOT NULL,
  content_status TEXT NOT NULL DEFAULT 'planned' CHECK (content_status IN ('published', 'in_progress', 'planned')),
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (language_id, cefr_code)
);

-- 5. courses
CREATE TABLE IF NOT EXISTS public.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  language_level_id UUID NOT NULL REFERENCES public.language_levels(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  title_en TEXT NOT NULL,
  title_tr TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_tr TEXT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. units
CREATE TABLE IF NOT EXISTS public.units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  unit_number INT NOT NULL CHECK (unit_number > 0),
  title_en TEXT NOT NULL,
  title_tr TEXT NOT NULL,
  objective_en TEXT NOT NULL,
  objective_tr TEXT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (course_id, unit_number)
);

-- 7. lessons
CREATE TABLE IF NOT EXISTS public.lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id UUID NOT NULL REFERENCES public.units(id) ON DELETE CASCADE,
  lesson_number INT NOT NULL CHECK (lesson_number > 0),
  lesson_type TEXT NOT NULL CHECK (lesson_type IN ('vocabulary', 'grammar', 'listening', 'reading', 'writing', 'speaking', 'mixed')),
  title_en TEXT NOT NULL,
  title_tr TEXT NOT NULL,
  xp_reward INT NOT NULL DEFAULT 20 CHECK (xp_reward >= 0),
  estimated_minutes INT NOT NULL DEFAULT 5,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (unit_id, lesson_number)
);

-- 8. learning_objectives
CREATE TABLE IF NOT EXISTS public.learning_objectives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  description_en TEXT NOT NULL,
  description_tr TEXT NOT NULL,
  cefr_descriptor TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. vocabulary
CREATE TABLE IF NOT EXISTS public.vocabulary (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  language_id UUID NOT NULL REFERENCES public.languages(id) ON DELETE CASCADE,
  unit_id UUID REFERENCES public.units(id) ON DELETE SET NULL,
  term TEXT NOT NULL,
  translation_tr TEXT NOT NULL,
  phonetic TEXT,
  part_of_speech TEXT,
  example_en TEXT,
  example_tr TEXT,
  audio_url TEXT,
  difficulty INT NOT NULL DEFAULT 1 CHECK (difficulty BETWEEN 1 AND 5),
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. grammar_topics
CREATE TABLE IF NOT EXISTS public.grammar_topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id UUID NOT NULL REFERENCES public.units(id) ON DELETE CASCADE,
  title_en TEXT NOT NULL,
  title_tr TEXT NOT NULL,
  explanation_en TEXT NOT NULL,
  explanation_tr TEXT NOT NULL,
  examples_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. exercises (answer_key restricted to server/admin; learners query public_exercises view)
CREATE TABLE IF NOT EXISTS public.exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  exercise_order INT NOT NULL DEFAULT 1,
  exercise_type TEXT NOT NULL CHECK (exercise_type IN (
    'multiple_choice', 'word_matching', 'sentence_ordering', 'fill_blank',
    'listening', 'image_vocab', 'translation', 'spelling', 'pronunciation',
    'sentence_construction', 'reading', 'writing', 'speaking'
  )),
  prompt_en TEXT NOT NULL,
  prompt_tr TEXT,
  answer_key TEXT,
  explanation_en TEXT,
  explanation_tr TEXT,
  assessment_criteria JSONB DEFAULT '{}'::jsonb,
  difficulty INT NOT NULL DEFAULT 1 CHECK (difficulty BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. exercise_options (is_correct restricted from direct client SELECT)
CREATE TABLE IF NOT EXISTS public.exercise_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exercise_id UUID NOT NULL REFERENCES public.exercises(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  match_value TEXT,
  is_correct BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. user_answers
CREATE TABLE IF NOT EXISTS public.user_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  exercise_id UUID NOT NULL REFERENCES public.exercises(id) ON DELETE CASCADE,
  submitted_answer TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  response_time_ms INT CHECK (response_time_ms >= 0),
  ai_feedback JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. user_progress
CREATE TABLE IF NOT EXISTS public.user_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed')),
  best_score INT NOT NULL DEFAULT 0 CHECK (best_score BETWEEN 0 AND 100),
  attempts INT NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, lesson_id)
);

-- 15. review_schedule
CREATE TABLE IF NOT EXISTS public.review_schedule (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  vocabulary_id UUID NOT NULL REFERENCES public.vocabulary(id) ON DELETE CASCADE,
  interval_days INT NOT NULL DEFAULT 0 CHECK (interval_days IN (0, 1, 3, 7, 14, 30)),
  ease_factor NUMERIC(4,2) NOT NULL DEFAULT 2.50,
  exposure_count INT NOT NULL DEFAULT 0,
  correct_count INT NOT NULL DEFAULT 0,
  incorrect_count INT NOT NULL DEFAULT 0,
  avg_response_ms INT NOT NULL DEFAULT 0,
  retention_score NUMERIC(5,2) NOT NULL DEFAULT 0.00 CHECK (retention_score BETWEEN 0 AND 100),
  last_reviewed_at TIMESTAMPTZ,
  next_review_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, vocabulary_id)
);

-- 16. speaking_sessions
CREATE TABLE IF NOT EXISTS public.speaking_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  teacher_id TEXT NOT NULL CHECK (teacher_id IN ('ogo', 'emma', 'alex')),
  mode TEXT NOT NULL CHECK (mode IN ('adventure', 'conversation')),
  scenario_slug TEXT,
  cefr_level TEXT NOT NULL,
  summary_en TEXT,
  summary_tr TEXT,
  duration_seconds INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 17. speaking_messages
CREATE TABLE IF NOT EXISTS public.speaking_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.speaking_sessions(id) ON DELETE CASCADE,
  sender TEXT NOT NULL CHECK (sender IN ('user', 'teacher')),
  content TEXT NOT NULL,
  turkish_translation TEXT,
  grammar_correction TEXT,
  better_expression TEXT,
  audio_retention_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 18. pronunciation_results (explicitly tracks word_match_transcript vs acoustic_provider)
CREATE TABLE IF NOT EXISTS public.pronunciation_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  target_text TEXT NOT NULL,
  recognized_text TEXT NOT NULL,
  clarity_score INT NOT NULL CHECK (clarity_score BETWEEN 0 AND 100),
  assessment_method TEXT NOT NULL DEFAULT 'word_match_transcript'
    CHECK (assessment_method IN ('word_match_transcript', 'acoustic_provider', 'ai_text_rubric')),
  acoustic_provider_name TEXT,
  feedback_en TEXT NOT NULL,
  feedback_tr TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 19. achievements
CREATE TABLE IF NOT EXISTS public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  title_en TEXT NOT NULL,
  title_tr TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_tr TEXT NOT NULL,
  xp_bonus INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 20. user_achievements
CREATE TABLE IF NOT EXISTS public.user_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  achievement_id UUID NOT NULL REFERENCES public.achievements(id) ON DELETE CASCADE,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, achievement_id)
);

-- 21. daily_streaks
CREATE TABLE IF NOT EXISTS public.daily_streaks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  current_streak INT NOT NULL DEFAULT 0 CHECK (current_streak >= 0),
  longest_streak INT NOT NULL DEFAULT 0 CHECK (longest_streak >= 0),
  last_active_date DATE,
  freeze_tokens INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 22. daily_missions
CREATE TABLE IF NOT EXISTS public.daily_missions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  title_en TEXT NOT NULL,
  title_tr TEXT NOT NULL,
  target_value INT NOT NULL CHECK (target_value > 0),
  xp_reward INT NOT NULL DEFAULT 15,
  mission_type TEXT NOT NULL CHECK (mission_type IN ('lesson', 'vocab', 'speaking', 'xp')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 23. user_missions
CREATE TABLE IF NOT EXISTS public.user_missions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  mission_id UUID NOT NULL REFERENCES public.daily_missions(id) ON DELETE CASCADE,
  mission_date DATE NOT NULL DEFAULT CURRENT_DATE,
  progress_value INT NOT NULL DEFAULT 0,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, mission_id, mission_date)
);

-- 24. subscriptions (server/service_role writes only)
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  tier TEXT NOT NULL DEFAULT 'free' CHECK (tier IN ('free', 'plus', 'pro')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'trialing', 'past_due', 'cancelled')),
  billing_provider TEXT,
  external_subscription_id TEXT,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 25. parental_controls
CREATE TABLE IF NOT EXISTS public.parental_controls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  parent_email TEXT,
  consent_verified BOOLEAN NOT NULL DEFAULT FALSE,
  consent_verified_at TIMESTAMPTZ,
  daily_screen_limit_minutes INT NOT NULL DEFAULT 30 CHECK (daily_screen_limit_minutes BETWEEN 10 AND 180),
  hide_public_leaderboards BOOLEAN NOT NULL DEFAULT TRUE,
  disable_external_messaging BOOLEAN NOT NULL DEFAULT TRUE,
  audio_storage_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Automatically provision least-privilege learner records when a Supabase Auth user signs up.
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, email, role, account_status)
  VALUES (NEW.id, NEW.email, 'learner', 'active')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_profiles (user_id, display_name)
  VALUES (NEW.id, COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'display_name'), ''), 'Explorer'))
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.daily_streaks (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.subscriptions (user_id, tier, status)
  VALUES (NEW.id, 'free', 'active')
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.parental_controls (user_id, consent_verified, hide_public_leaderboards, disable_external_messaging, audio_storage_opt_in)
  VALUES (NEW.id, FALSE, TRUE, TRUE, FALSE)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- Safe public views omitting answer_key and is_correct from direct learner queries.
CREATE OR REPLACE VIEW public.public_exercises AS
SELECT
  e.id, e.lesson_id, e.exercise_order, e.exercise_type,
  e.prompt_en, e.prompt_tr, e.difficulty
FROM public.exercises e
JOIN public.lessons l ON l.id = e.lesson_id
JOIN public.units u ON u.id = l.unit_id
JOIN public.courses c ON c.id = u.course_id
WHERE l.is_published = TRUE AND u.is_published = TRUE AND c.is_published = TRUE;

CREATE OR REPLACE VIEW public.public_exercise_options AS
SELECT
  eo.id, eo.exercise_id, eo.label, eo.match_value, eo.sort_order
FROM public.exercise_options eo
JOIN public.exercises e ON e.id = eo.exercise_id
JOIN public.lessons l ON l.id = e.lesson_id
JOIN public.units u ON u.id = l.unit_id
JOIN public.courses c ON c.id = u.course_id
WHERE l.is_published = TRUE AND u.is_published = TRUE AND c.is_published = TRUE;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_user_progress_user ON public.user_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_review_schedule_due ON public.review_schedule(user_id, next_review_at);
CREATE INDEX IF NOT EXISTS idx_speaking_sessions_user ON public.speaking_sessions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_exercises_lesson ON public.exercises(lesson_id, exercise_order);
CREATE INDEX IF NOT EXISTS idx_lessons_unit ON public.lessons(unit_id, lesson_number);
CREATE INDEX IF NOT EXISTS idx_vocab_unit ON public.vocabulary(unit_id);
CREATE INDEX IF NOT EXISTS idx_pronunciation_user ON public.pronunciation_results(user_id, created_at DESC);

-- Attach updated_at triggers to all 25 tables
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'users','user_profiles','languages','language_levels','courses','units','lessons',
    'learning_objectives','vocabulary','grammar_topics','exercises','exercise_options',
    'user_answers','user_progress','review_schedule','speaking_sessions','speaking_messages',
    'pronunciation_results','achievements','user_achievements','daily_streaks',
    'daily_missions','user_missions','subscriptions','parental_controls'
  ] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%s_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE TRIGGER trg_%s_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();', tbl, tbl);
  END LOOP;
END $$;

-- Enable Row Level Security on ALL 25 tables
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'users','user_profiles','languages','language_levels','courses','units','lessons',
    'learning_objectives','vocabulary','grammar_topics','exercises','exercise_options',
    'user_answers','user_progress','review_schedule','speaking_sessions','speaking_messages',
    'pronunciation_results','achievements','user_achievements','daily_streaks',
    'daily_missions','user_missions','subscriptions','parental_controls'
  ] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
  END LOOP;
END $$;

-- =========================================================================
-- STRICT PUBLISHED-ONLY CATALOG POLICIES (NO unpublished drafts exposed)
-- =========================================================================

CREATE POLICY "Public read live languages only" ON public.languages
  FOR SELECT USING (release_status IN ('live', 'beta'));

CREATE POLICY "Public read published language levels" ON public.language_levels
  FOR SELECT USING (content_status = 'published');

CREATE POLICY "Public read published courses" ON public.courses
  FOR SELECT USING (is_published = TRUE);

CREATE POLICY "Public read published units" ON public.units
  FOR SELECT USING (
    is_published = TRUE AND EXISTS (
      SELECT 1 FROM public.courses c WHERE c.id = course_id AND c.is_published = TRUE
    )
  );

CREATE POLICY "Public read published lessons" ON public.lessons
  FOR SELECT USING (
    is_published = TRUE AND EXISTS (
      SELECT 1 FROM public.units u
      JOIN public.courses c ON c.id = u.course_id
      WHERE u.id = unit_id AND u.is_published = TRUE AND c.is_published = TRUE
    )
  );

CREATE POLICY "Public read published learning objectives" ON public.learning_objectives
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.lessons l
      JOIN public.units u ON u.id = l.unit_id
      JOIN public.courses c ON c.id = u.course_id
      WHERE l.id = lesson_id AND l.is_published = TRUE AND u.is_published = TRUE AND c.is_published = TRUE
    )
  );

CREATE POLICY "Public read published vocabulary" ON public.vocabulary
  FOR SELECT USING (
    is_published = TRUE AND (
      unit_id IS NULL OR EXISTS (
        SELECT 1 FROM public.units u
        JOIN public.courses c ON c.id = u.course_id
        WHERE u.id = unit_id AND u.is_published = TRUE AND c.is_published = TRUE
      )
    )
  );

CREATE POLICY "Public read published grammar topics" ON public.grammar_topics
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.units u
      JOIN public.courses c ON c.id = u.course_id
      WHERE u.id = unit_id AND u.is_published = TRUE AND c.is_published = TRUE
    )
  );

-- Raw exercises & options with answer_key/is_correct are ADMIN/SERVER ONLY.
-- Learners read safe projections via public_exercises / public_exercise_options views
-- and submit answers through server/Edge Function evaluation.
CREATE POLICY "Admins only read raw exercises" ON public.exercises
  FOR SELECT USING (public.is_content_admin());
CREATE POLICY "Admins only read raw exercise options" ON public.exercise_options
  FOR SELECT USING (public.is_content_admin());

CREATE POLICY "Public read achievements" ON public.achievements FOR SELECT USING (TRUE);
CREATE POLICY "Public read daily missions" ON public.daily_missions FOR SELECT USING (TRUE);

-- =========================================================================
-- STRICT LEARNER OWNERSHIP POLICIES (no cross-user reads or privilege escalation)
-- =========================================================================

CREATE POLICY "Users read own record only" ON public.users
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Super admins manage users" ON public.users
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "Users manage own profile" ON public.user_profiles
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users update own profile" ON public.user_profiles
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users insert own profile" ON public.user_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own answers" ON public.user_answers
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own progress" ON public.user_progress
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own reviews" ON public.review_schedule
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own speaking sessions" ON public.speaking_sessions
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own speaking messages" ON public.speaking_messages
  FOR ALL
  USING (EXISTS (SELECT 1 FROM public.speaking_sessions s WHERE s.id = session_id AND s.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.speaking_sessions s WHERE s.id = session_id AND s.user_id = auth.uid()));

CREATE POLICY "Users manage own pronunciation" ON public.pronunciation_results
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Achievements & subscriptions are read-only for learners (mutated only by server/service_role).
CREATE POLICY "Users read own achievements" ON public.user_achievements
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users manage own streak" ON public.daily_streaks
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own missions" ON public.user_missions
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users read own subscription" ON public.subscriptions
  FOR SELECT USING (auth.uid() = user_id);

-- Parental controls: learners can read & request email, while consent_verified should be toggled server-side.
CREATE POLICY "Users read own parental controls" ON public.parental_controls
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own parental controls" ON public.parental_controls
  FOR INSERT WITH CHECK (auth.uid() = user_id AND consent_verified = FALSE);
CREATE POLICY "Users update non-consent parental controls" ON public.parental_controls
  FOR UPDATE USING (auth.uid() = user_id)
  WITH CHECK (
    auth.uid() = user_id AND (
      consent_verified = (SELECT pc.consent_verified FROM public.parental_controls pc WHERE pc.user_id = auth.uid())
    )
  );

-- =========================================================================
-- CMS / ADMIN WRITE POLICIES (restricted to active admin / content_editor roles)
-- =========================================================================

DO $$
DECLARE
  cms_tbl TEXT;
BEGIN
  FOREACH cms_tbl IN ARRAY ARRAY[
    'languages','language_levels','courses','units','lessons',
    'learning_objectives','vocabulary','grammar_topics','exercises',
    'exercise_options','achievements','daily_missions'
  ] LOOP
    EXECUTE format(
      'CREATE POLICY "Admins manage %I" ON public.%I FOR ALL USING (public.is_content_admin()) WITH CHECK (public.is_content_admin());',
      cms_tbl, cms_tbl
    );
  END LOOP;
END $$;
