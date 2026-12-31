-- Migration 012: Multi-child Family Profiles Cloud Sync (up to 4 profiles per family account)
-- Supports cross-device synchronization for ÖğrenGo Kids sibling profiles, Ogo wardrobe,
-- completed stories, guided missions, and independent learning progress.

create table if not exists public.family_child_profiles (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  client_profile_id text not null,
  display_name text not null check (char_length(trim(display_name)) between 1 and 40),
  age_group text not null default 'child' check (age_group in ('child', 'teen', 'adult')),
  preferred_teacher text not null default 'ogo' check (preferred_teacher in ('ogo', 'emma', 'alex')),
  accent_color text not null default '#287CF5',
  total_xp integer not null default 0 check (total_xp >= 0),
  current_streak integer not null default 0 check (current_streak >= 0),
  completed_lessons integer not null default 0 check (completed_lessons >= 0),
  state_snapshot jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_user_id, client_profile_id)
);

create index if not exists idx_family_child_profiles_owner
  on public.family_child_profiles (owner_user_id, created_at asc);

alter table public.family_child_profiles enable row level security;

drop policy if exists "family_profiles_select_own" on public.family_child_profiles;
create policy "family_profiles_select_own"
  on public.family_child_profiles
  for select
  using (auth.uid() = owner_user_id);

drop policy if exists "family_profiles_insert_own" on public.family_child_profiles;
create policy "family_profiles_insert_own"
  on public.family_child_profiles
  for insert
  with check (auth.uid() = owner_user_id);

drop policy if exists "family_profiles_update_own" on public.family_child_profiles;
create policy "family_profiles_update_own"
  on public.family_child_profiles
  for update
  using (auth.uid() = owner_user_id)
  with check (auth.uid() = owner_user_id);

drop policy if exists "family_profiles_delete_own" on public.family_child_profiles;
create policy "family_profiles_delete_own"
  on public.family_child_profiles
  for delete
  using (auth.uid() = owner_user_id);
