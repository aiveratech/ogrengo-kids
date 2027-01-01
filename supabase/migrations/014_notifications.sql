-- ÖGRENGO Migration 014: Child-Safe Notification Center & Parent Preferences
-- Idempotent and safe to re-run without deleting existing records.

-- =========================================================================
-- 1. public.notifications (Per-user in-app & synced notifications)
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (
    category IN ('lesson', 'streak', 'achievement', 'review', 'parent', 'billing', 'system')
  ),
  title_tr TEXT NOT NULL CHECK (char_length(title_tr) BETWEEN 1 AND 140),
  title_en TEXT NOT NULL CHECK (char_length(title_en) BETWEEN 1 AND 140),
  body_tr TEXT NOT NULL CHECK (char_length(body_tr) BETWEEN 1 AND 400),
  body_en TEXT NOT NULL CHECK (char_length(body_en) BETWEEN 1 AND 400),
  action_tab TEXT CHECK (action_tab IS NULL OR action_tab IN ('home', 'learn', 'speak', 'words', 'profile')),
  action_sub TEXT,
  action_lesson_id TEXT,
  dedupe_key TEXT,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_notifications_user_dedupe
  ON public.notifications (user_id, dedupe_key)
  WHERE dedupe_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_notifications_user_created
  ON public.notifications (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notifications_user_unread
  ON public.notifications (user_id, is_read)
  WHERE is_read = FALSE;

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own notifications" ON public.notifications;
CREATE POLICY "Users read own notifications" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own notifications" ON public.notifications;
CREATE POLICY "Users update own notifications" ON public.notifications
  FOR UPDATE USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users delete own notifications" ON public.notifications;
CREATE POLICY "Users delete own notifications" ON public.notifications
  FOR DELETE USING (auth.uid() = user_id);

-- =========================================================================
-- 2. public.notification_preferences (Parent-controlled quiet hours & alerts)
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.notification_preferences (
  user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  in_app_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  browser_push_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  daily_reminder_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  daily_reminder_time TEXT NOT NULL DEFAULT '18:00' CHECK (daily_reminder_time ~ '^\d{2}:\d{2}$'),
  streak_reminders BOOLEAN NOT NULL DEFAULT TRUE,
  review_reminders BOOLEAN NOT NULL DEFAULT TRUE,
  achievement_alerts BOOLEAN NOT NULL DEFAULT TRUE,
  parent_weekly_summary BOOLEAN NOT NULL DEFAULT TRUE,
  billing_reminders BOOLEAN NOT NULL DEFAULT TRUE,
  quiet_hours_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  quiet_hours_start TEXT NOT NULL DEFAULT '21:00' CHECK (quiet_hours_start ~ '^\d{2}:\d{2}$'),
  quiet_hours_end TEXT NOT NULL DEFAULT '08:00' CHECK (quiet_hours_end ~ '^\d{2}:\d{2}$'),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own notification preferences" ON public.notification_preferences;
CREATE POLICY "Users read own notification preferences" ON public.notification_preferences
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users upsert own notification preferences" ON public.notification_preferences;
CREATE POLICY "Users upsert own notification preferences" ON public.notification_preferences
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own notification preferences" ON public.notification_preferences;
CREATE POLICY "Users update own notification preferences" ON public.notification_preferences
  FOR UPDATE USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
