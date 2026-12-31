-- Prevent replaying the same queued Pre-A1 review event after a lost response.
ALTER TABLE public.pre_a1_review_schedule
  ADD COLUMN IF NOT EXISTS last_idempotency_key TEXT;
