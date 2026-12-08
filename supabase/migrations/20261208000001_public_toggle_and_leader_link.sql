-- =============================================================================
-- Migrasi Inkremental: Saklar Rekap Publik & 1 Magic Link Khusus Pimpinan
-- Aman dijalankan berulang kali (idempoten) pada database yang sudah terisi data
-- =============================================================================

ALTER TABLE public.system_settings
    ADD COLUMN IF NOT EXISTS is_public_recap_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS leader_magic_token_hash TEXT NULL,
    ADD COLUMN IF NOT EXISTS leader_token_version INTEGER NOT NULL DEFAULT 1;
