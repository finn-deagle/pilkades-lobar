-- =============================================================================
-- Migrasi Inkremental: Menaikkan Batas Maksimal TPS per Desa dari 15 ke 20
-- Aman dijalankan berulang kali (idempoten) pada database yang sudah terisi data
-- =============================================================================

DO $$
DECLARE
    v_constraint RECORD;
BEGIN
    -- 1. Hapus constraint CHECK lama pada public.villages (tps_count)
    FOR v_constraint IN
        SELECT conname
        FROM pg_constraint
        WHERE conrelid = 'public.villages'::regclass
          AND contype = 'c'
          AND pg_get_constraintdef(oid) ILIKE '%tps_count%'
    LOOP
        EXECUTE format('ALTER TABLE public.villages DROP CONSTRAINT IF EXISTS %I', v_constraint.conname);
    END LOOP;

    -- 2. Hapus constraint CHECK lama pada public.tps_submissions (tps_number)
    FOR v_constraint IN
        SELECT conname
        FROM pg_constraint
        WHERE conrelid = 'public.tps_submissions'::regclass
          AND contype = 'c'
          AND pg_get_constraintdef(oid) ILIKE '%tps_number%'
    LOOP
        EXECUTE format('ALTER TABLE public.tps_submissions DROP CONSTRAINT IF EXISTS %I', v_constraint.conname);
    END LOOP;
END $$;

ALTER TABLE public.villages
    ADD CONSTRAINT chk_villages_tps_count CHECK (tps_count BETWEEN 1 AND 20);

ALTER TABLE public.tps_submissions
    ADD CONSTRAINT chk_tps_submissions_tps_number CHECK (tps_number BETWEEN 1 AND 20);
