-- Abuse / illegal-content report intake (DSA Art. 16 notice-and-action).
-- Run once against an existing database created before this migration.
-- Fresh installs get the table from sql/schema.sql (MySQL) or
-- sql/schema.sqlite.sql (SQLite), which both include section 15.

CREATE TABLE IF NOT EXISTS abuse_reports (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  reference_id VARCHAR(32) NOT NULL,
  target_url VARCHAR(2048) NOT NULL,
  reason VARCHAR(40) NOT NULL,
  description TEXT NOT NULL,
  reporter_name VARCHAR(120) NULL,
  reporter_email VARCHAR(320) NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'received',
  urgency VARCHAR(16) NOT NULL DEFAULT 'normal',
  resolution TEXT NULL,
  handled_by_user_id BIGINT UNSIGNED NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
    ON UPDATE CURRENT_TIMESTAMP(3),

  PRIMARY KEY (id),
  UNIQUE KEY uq_abuse_reports_reference (reference_id),
  KEY idx_abuse_reports_status_time (status, created_at),

  CONSTRAINT fk_abuse_reports_handler
    FOREIGN KEY (handled_by_user_id) REFERENCES users(id)
    ON DELETE SET NULL,

  CONSTRAINT chk_abuse_reports_status
    CHECK (
      status IN (
        'received',
        'triage',
        'investigating',
        'action_taken',
        'no_action',
        'appealed',
        'closed'
      )
    ),

  CONSTRAINT chk_abuse_reports_urgency
    CHECK (urgency IN ('low', 'normal', 'high', 'urgent'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
