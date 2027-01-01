-- ÖGRENGO Migration 013: Multi-Provider Billing Architecture
-- Adds provider-agnostic columns for Google Play Billing, iyzico, PayTR, Stripe, and Trials
-- Preserves existing tier CHECK (tier IN ('free', 'plus', 'pro')) where 'pro' represents the "Aile" plan.
-- Idempotent and safe to re-run without deleting existing subscription data.

-- =========================================================================
-- 1. EXTEND public.subscriptions WITH MULTI-PROVIDER COLUMNS (RLS PRESERVED)
-- =========================================================================

ALTER TABLE public.subscriptions
  ADD COLUMN IF NOT EXISTS provider TEXT CHECK (
    provider IS NULL OR provider IN ('stripe', 'google_play', 'iyzico', 'paytr', 'trial')
  ),
  ADD COLUMN IF NOT EXISTS external_customer_id TEXT,
  ADD COLUMN IF NOT EXISTS external_subscription_id TEXT,
  ADD COLUMN IF NOT EXISTS billing_interval TEXT CHECK (
    billing_interval IS NULL OR billing_interval IN ('monthly', 'yearly')
  ),
  ADD COLUMN IF NOT EXISTS currency TEXT NOT NULL DEFAULT 'TRY' CHECK (
    currency IN ('TRY', 'EUR', 'USD')
  ),
  ADD COLUMN IF NOT EXISTS auto_renew BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS last_verified_at TIMESTAMPTZ;

-- Backfill provider from legacy billing_provider column when still null
UPDATE public.subscriptions
SET provider = billing_provider
WHERE provider IS NULL
  AND billing_provider IN ('stripe', 'google_play', 'iyzico', 'paytr', 'trial');

CREATE INDEX IF NOT EXISTS idx_subscriptions_provider_ext_sub
  ON public.subscriptions (provider, external_subscription_id)
  WHERE external_subscription_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_subscriptions_ext_customer
  ON public.subscriptions (external_customer_id)
  WHERE external_customer_id IS NOT NULL;

-- Ensure RLS stays enabled (learners read own subscription only; writes strictly via service_role)
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own subscription" ON public.subscriptions;
CREATE POLICY "Users read own subscription" ON public.subscriptions
  FOR SELECT USING (auth.uid() = user_id);

-- =========================================================================
-- 2. EXTEND public.billing_events PROVIDER CHECK TO INCLUDE iyzico & paytr
-- =========================================================================

ALTER TABLE public.billing_events
  DROP CONSTRAINT IF EXISTS billing_events_provider_check;

ALTER TABLE public.billing_events
  ADD CONSTRAINT billing_events_provider_check CHECK (
    provider IN ('stripe', 'google_play', 'apple_iap', 'iyzico', 'paytr', 'admin_grant', 'trial')
  );

-- =========================================================================
-- 3. SERVER-AUTHORITATIVE CHECKOUT ORDERS FOR ASYNC TR CALLBACKS (iyzico / PayTR)
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.billing_checkout_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_ref TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL CHECK (provider IN ('iyzico', 'paytr', 'stripe', 'google_play')),
  tier TEXT NOT NULL CHECK (tier IN ('plus', 'pro')),
  billing_interval TEXT NOT NULL CHECK (billing_interval IN ('monthly', 'yearly')),
  currency TEXT NOT NULL DEFAULT 'TRY' CHECK (currency IN ('TRY', 'EUR', 'USD')),
  amount_minor INT NOT NULL CHECK (amount_minor > 0),
  provider_token TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_billing_checkout_orders_user
  ON public.billing_checkout_orders (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_billing_checkout_orders_token
  ON public.billing_checkout_orders (provider, provider_token)
  WHERE provider_token IS NOT NULL;

-- Strictly server/service_role managed (learners can read only their own order records)
ALTER TABLE public.billing_checkout_orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own billing checkout orders" ON public.billing_checkout_orders;
CREATE POLICY "Users read own billing checkout orders" ON public.billing_checkout_orders
  FOR SELECT USING (auth.uid() = user_id);
