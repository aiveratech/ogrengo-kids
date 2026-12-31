# ÖğrenGo Kids — Technical Architecture & Execution Status

## Platform Honesty Note
This AI Studio environment builds and runs a **full-stack React + TypeScript + Tailwind CSS + Express web application** on port 3000. It cannot compile native Android APKs (Kotlin / Jetpack Compose) or provision an external Supabase project automatically.

To fulfill the ÖğrenGo Kids master architecture faithfully without misrepresenting capabilities:
- **Working in this live app**: Full responsive mobile-first web experience (expanding cleanly to desktop sidebar layout), brand identity & vector logo, bespoke generated Ogo/Emma/Alex assets, Splash/Welcome/Onboarding/Auth flows, Pre-A1 + 12-unit A1 English curriculum + A2 starter preview + B1–C2 roadmap, reusable multi-type Lesson Engine, Smart Memory spaced repetition (immediate / 1d / 3d / 7d / 14d / 30d), live server-side Gemini AI teachers (Ogo, Emma, Alex) with grammar correction and conversation summaries, Speech-to-Text / Text-to-Speech fallback architecture, Gamification (XP, streaks, missions, achievements, league), Analytics, Settings (TR/EN), Subscriptions (no invented prices), Parental Controls, and role-gated Admin Content Architecture viewer.
- **Prepared blueprints (unconfigured externally)**:
  - `supabase/migrations/001_initial_schema.sql`: Complete 25-table normalized PostgreSQL schema with UUID PKs, foreign keys, CHECK constraints, indexes, and Row Level Security policies.
  - `supabase/functions/ai-teacher/index.ts`: Replaceable `AITeacherProvider` Edge Function interface.
  - Data Repository Pattern (`src/lib/storage.ts`): Persists locally via `localStorage` until `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured. Supabase is **not** replaced with Firebase.

## Native Android (Kotlin + Jetpack Compose) Mapping
When porting to the target native Android repository (`aiveratech/ogrengo`):
- `ui/theme/` → Mirrors `src/index.css` tokens (`#0D2B6B`, `#287CF5`, `#19C6C5`, `#FFAB45`, `#FFFFFF`, Poppins + Inter).
- `ui/navigation/` → 5-tab bottom navigation (`Home`, `Learn`, `Speak`, `Words`, `Profile`).
- `domain/srs/` → Direct port of `src/lib/srs.ts`.
- `data/repository/` → Replace `LocalStorageRepository` with Supabase Kotlin SDK (`postgrest-kt`, `gotrue-kt`, `storage-kt`).
- `data/ai/` → Call Supabase Edge Function or Express proxy so API keys never ship in Android APKs.

## Security, GDPR & Child Safety
- API keys (`GEMINI_API_KEY`) live strictly server-side in `server.ts`.
- Child accounts default to parental consent workflow, hidden public leaderboards, disabled external messaging, and child-safe AI teacher system prompts.
- Learners can export or permanently delete their local data from Settings.
- Payment processing is intentionally inactive until billing provider credentials are configured and approved.
- Pronunciation evaluation clearly discloses when it uses browser Web Speech word-matching clarity rather than phoneme-level acoustic scoring.

## Required Environment Variables (see `.env.example`)
- `GEMINI_API_KEY` — Automatically injected server-side in AI Studio Secrets.
- `APP_URL` — Public service URL.
- `VITE_SUPABASE_URL` — Optional external Supabase project URL.
- `VITE_SUPABASE_ANON_KEY` — Optional Supabase anon key for future client auth.
- `SUPABASE_SERVICE_ROLE_KEY` — Server-side only (never expose to browser/Android).
