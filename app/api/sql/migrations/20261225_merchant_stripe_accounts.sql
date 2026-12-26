-- Merchant Stripe Connect accounts + webhook idempotency ledger.
-- Run once against an existing database created before this migration.
-- Fresh installs get the tables from sql/schema.sql (MySQL) or
-- sql/schema.sqlite.sql (SQLite), which both include section 16.
-- See docs/adr/ADR-001-stripe-connect.md (DRAFT) for context.
-- IMPORTANT: no KYC documents, tax IDs or bank data are ever stored here.

CREATE TABLE IF NOT EXISTS merchant_stripe_accounts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  stripe_account_id VARCHAR(64) NOT NULL,
  charges_enabled TINYINT(1) NOT NULL DEFAULT 0,
  payouts_enabled TINYINT(1) NOT NULL DEFAULT 0,
  details_submitted TINYINT(1) NOT NULL DEFAULT 0,
  requirements_currently_due TEXT NULL,
  requirements_eventually_due TEXT NULL,
  requirements_disabled_reason VARCHAR(120) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
    ON UPDATE CURRENT_TIMESTAMP(3),

  PRIMARY KEY (id),
  UNIQUE KEY uq_merchant_stripe_accounts_account (stripe_account_id),
  KEY idx_merchant_stripe_accounts_user (user_id),

  CONSTRAINT fk_merchant_stripe_accounts_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS stripe_webhook_events (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  stripe_event_id VARCHAR(64) NOT NULL,
  event_type VARCHAR(80) NOT NULL,
  api_version VARCHAR(40) NULL,
  processing_status VARCHAR(16) NOT NULL DEFAULT 'pending',
  retry_count INT NOT NULL DEFAULT 0,
  received_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  processed_at DATETIME(3) NULL,

  PRIMARY KEY (id),
  UNIQUE KEY uq_stripe_webhook_events_event (stripe_event_id),
  KEY idx_stripe_webhook_events_status (processing_status, received_at),

  CONSTRAINT chk_stripe_webhook_events_status
    CHECK (processing_status IN ('pending', 'processed', 'failed', 'skipped'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
