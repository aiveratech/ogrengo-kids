-- ÖğrenGo is a child-first learning product.
-- Change defaults for newly created learner profiles without rewriting legacy
-- accounts or blocking updates to existing rows during the controlled migration.
ALTER TABLE public.user_profiles
  ALTER COLUMN age_group SET DEFAULT 'child';

ALTER TABLE public.user_profiles
  ALTER COLUMN preferred_teacher SET DEFAULT 'ogo';

COMMENT ON COLUMN public.user_profiles.age_group
  IS 'New ÖğrenGo learner profiles default to child mode. Legacy rows require a separately reviewed migration.';
