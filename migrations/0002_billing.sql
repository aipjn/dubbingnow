-- Billing tables for Subotiz checkout sessions, idempotent webhook processing, and subscriptions.
CREATE TABLE IF NOT EXISTS checkouts(
  id TEXT PRIMARY KEY,
  owner TEXT NOT NULL REFERENCES accounts(id),
  plan_id TEXT NOT NULL,
  provider TEXT NOT NULL,
  provider_session_id TEXT,
  status TEXT NOT NULL,
  credits_granted INTEGER NOT NULL DEFAULT 0,
  amount_minor INTEGER NOT NULL,
  currency TEXT NOT NULL,
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS checkouts_owner ON checkouts(owner, created);

CREATE TABLE IF NOT EXISTS billing_events(
  id TEXT PRIMARY KEY,
  provider TEXT NOT NULL,
  type TEXT NOT NULL,
  owner TEXT,
  checkout_id TEXT,
  subscription_id TEXT,
  processed INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS subscriptions(
  id TEXT PRIMARY KEY,
  owner TEXT NOT NULL REFERENCES accounts(id),
  plan_id TEXT NOT NULL,
  provider TEXT NOT NULL,
  provider_customer_id TEXT,
  status TEXT NOT NULL,
  cycle_start TEXT,
  cycle_end TEXT,
  updated INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS subscriptions_owner ON subscriptions(owner, updated);
