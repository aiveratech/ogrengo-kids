-- Record an explicit parent declaration separately from mailbox ownership.
-- Existing consent_verified values without this declaration remain ineffective at the AI gate.
ALTER TABLE public.parental_controls
  ADD COLUMN IF NOT EXISTS consent_token_hash TEXT,
  ADD COLUMN IF NOT EXISTS consent_code_expires_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS consent_requested_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS parent_consent_declaration_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS parent_consent_declaration_version TEXT;

CREATE INDEX IF NOT EXISTS idx_parental_controls_consent_expiry
  ON public.parental_controls(consent_code_expires_at)
  WHERE consent_code_expires_at IS NOT NULL;
