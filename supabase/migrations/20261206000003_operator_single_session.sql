-- =============================================================================
-- Migrasi Inkremental: Pembatasan 1 Sesi Aktif per Akun Operator + Alert Login Ganda
-- Aman dijalankan berulang kali (idempoten) pada database yang sudah terisi data
-- =============================================================================

ALTER TABLE public.operators
    ADD COLUMN IF NOT EXISTS active_session_id VARCHAR(64) NULL,
    ADD COLUMN IF NOT EXISTS active_session_expires_at TIMESTAMPTZ NULL,
    ADD COLUMN IF NOT EXISTS duplicate_login_attempts INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS last_duplicate_login_at TIMESTAMPTZ NULL,
    ADD COLUMN IF NOT EXISTS last_duplicate_login_ip VARCHAR(64) NULL;

CREATE INDEX IF NOT EXISTS idx_operators_duplicate_alert
    ON public.operators(duplicate_login_attempts)
    WHERE duplicate_login_attempts > 0;
