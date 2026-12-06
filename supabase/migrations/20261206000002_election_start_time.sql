-- =============================================================================
-- Migrasi Inkremental: Jam Mulai Pelaksanaan Penghitungan Suara (WITA)
-- Aman dijalankan berulang kali (idempoten) pada database yang sudah terisi data
-- Default jadwal penghitungan suara adalah pukul 14:00 WITA (jam 2 siang)
-- =============================================================================

ALTER TABLE public.system_settings
    ADD COLUMN IF NOT EXISTS election_start_time VARCHAR(5) NOT NULL DEFAULT '14:00';

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chk_system_settings_election_start_time'
    ) THEN
        ALTER TABLE public.system_settings
            ADD CONSTRAINT chk_system_settings_election_start_time
            CHECK (election_start_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$');
    END IF;
END $$;

UPDATE public.system_settings
SET election_start_time = '14:00'
WHERE election_start_time IS NULL
   OR election_start_time !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$';
