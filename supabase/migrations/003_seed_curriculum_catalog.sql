-- ÖGRENGO Migration 003: Idempotent Seed Data for English Catalog, Achievements & Daily Missions
-- Run after 001_initial_schema.sql and 002_rbac_admin_and_sync.sql.

INSERT INTO public.languages (code, name_en, name_tr, release_status, sort_order)
VALUES
  ('en', 'English', 'İngilizce', 'live', 1),
  ('de', 'German', 'Almanca', 'planned', 2),
  ('fr', 'French', 'Fransızca', 'planned', 3),
  ('es', 'Spanish', 'İspanyolca', 'planned', 4),
  ('it', 'Italian', 'İtalyanca', 'planned', 5),
  ('ru', 'Russian', 'Rusça', 'planned', 6),
  ('ar', 'Arabic', 'Arapça', 'planned', 7),
  ('tr', 'Turkish (for learners)', 'Türkçe (Yabancılar için)', 'planned', 8)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.language_levels (language_id, cefr_code, title_en, title_tr, content_status, sort_order)
SELECT l.id, v.cefr_code, v.title_en, v.title_tr, v.content_status, v.sort_order
FROM public.languages l
CROSS JOIN (
  VALUES
    ('Pre-A1', 'Starter Foundations', 'Başlangıç Temelleri', 'published', 1),
    ('A1', 'Elementary English', 'Temel İngilizce', 'published', 2),
    ('A2', 'Pre-Intermediate', 'Temel Üstü', 'in_progress', 3),
    ('B1', 'Intermediate', 'Bağımsız', 'planned', 4),
    ('B2', 'Upper Intermediate', 'İleri', 'planned', 5),
    ('C1', 'Advanced', 'Yetkin', 'planned', 6),
    ('C2', 'Proficiency', 'Ustalık', 'planned', 7)
) AS v(cefr_code, title_en, title_tr, content_status, sort_order)
WHERE l.code = 'en'
ON CONFLICT (language_id, cefr_code) DO NOTHING;

INSERT INTO public.courses (language_level_id, slug, title_en, title_tr, description_en, description_tr, is_published)
SELECT ll.id, 'english-a1-core', 'English A1 Core Track', 'İngilizce A1 Temel Program',
       'Structured everyday English with listening, reading, writing, and AI speaking.',
       'Dinleme, okuma, yazma ve AI konuşma ile yapılandırılmış temel İngilizce.', TRUE
FROM public.language_levels ll
JOIN public.languages l ON l.id = ll.language_id
WHERE l.code = 'en' AND ll.cefr_code = 'A1'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.courses (language_level_id, slug, title_en, title_tr, description_en, description_tr, is_published)
SELECT ll.id, 'english-a2-preview', 'English A2 Growth Track', 'İngilizce A2 Gelişim Programı',
       'Everyday plans, experiences, shopping, and preferences.',
       'Günlük planlar, deneyimler, alışveriş ve tercihler.', TRUE
FROM public.language_levels ll
JOIN public.languages l ON l.id = ll.language_id
WHERE l.code = 'en' AND ll.cefr_code = 'A2'
ON CONFLICT (slug) DO NOTHING;

-- Seed initial achievements matching src/data/gamification.ts
INSERT INTO public.achievements (code, title_en, title_tr, description_en, description_tr, xp_bonus)
VALUES
  ('ach_first_lesson', 'First Step', 'İlk Adım', 'Complete your first lesson.', 'İlk dersini tamamla.', 20),
  ('ach_unit_master', 'Steady Explorer', 'Kararlı Kaşif', 'Complete 3 lessons.', '3 ders tamamla.', 50),
  ('ach_word_collector', 'Word Collector', 'Kelime Avcısı', 'Review 10 flashcards.', '10 kelime kartını tekrar et.', 30),
  ('ach_first_speak', 'Voice Unlocked', 'Sesin Duyulsun', 'Practice speaking with an AI teacher.', 'AI öğretmen ile konuşma pratiği yap.', 40),
  ('ach_streak_3', '3-Day Rhythm', '3 Günlük Ritim', 'Maintain a 3-day learning streak.', '3 günlük öğrenme serisi yakala.', 50),
  ('ach_xp_250', 'Momentum Builder', 'Hız Kazanan', 'Reach 250 total XP.', 'Toplam 250 XP puana ulaş.', 60)
ON CONFLICT (code) DO NOTHING;

-- Seed daily missions matching src/data/gamification.ts
INSERT INTO public.daily_missions (code, title_en, title_tr, target_value, xp_reward, mission_type)
VALUES
  ('m_lesson_1', 'Complete 1 lesson', '1 dersi tamamla', 1, 20, 'lesson'),
  ('m_vocab_5', 'Review 5 vocabulary cards', '5 kelime kartı tekrar et', 5, 15, 'vocab'),
  ('m_speak_2', 'Practice 2 speaking turns', '2 konuşma pratiği yap', 2, 25, 'speaking'),
  ('m_xp_30', 'Earn 30 XP today', 'Bugün 30 XP kazan', 30, 15, 'xp')
ON CONFLICT (code) DO NOTHING;
