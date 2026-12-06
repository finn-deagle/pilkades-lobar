-- =============================================================================
-- Migrasi Inkremental: Auto-Lock Spam Operator & Indeks Komposit Audit Logs
-- Aman dijalankan berulang kali (idempoten) pada database yang sudah terisi data
-- =============================================================================

ALTER TABLE public.operators
    ADD COLUMN IF NOT EXISTS spam_locked_at TIMESTAMPTZ NULL,
    ADD COLUMN IF NOT EXISTS spam_lock_reason TEXT NULL;

CREATE INDEX IF NOT EXISTS idx_audit_logs_operator_action_created
    ON public.audit_logs(actor_type, actor_id, action, created_at DESC);
