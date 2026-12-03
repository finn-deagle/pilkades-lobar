-- =============================================================================
-- Migrasi Inkremental: Penugasan Operator per TPS (village_id + tps_number)
-- Aman dijalankan berulang kali (idempoten) pada database yang sudah terisi data
-- =============================================================================

ALTER TABLE public.operators
    ADD COLUMN IF NOT EXISTS tps_number SMALLINT NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chk_operators_tps_number'
    ) THEN
        ALTER TABLE public.operators
            ADD CONSTRAINT chk_operators_tps_number
            CHECK (tps_number IS NULL OR (tps_number BETWEEN 1 AND 20));
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chk_operators_tps_requires_village'
    ) THEN
        ALTER TABLE public.operators
            ADD CONSTRAINT chk_operators_tps_requires_village
            CHECK (tps_number IS NULL OR village_id IS NOT NULL);
    END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS uq_operators_village_tps
    ON public.operators(village_id, tps_number)
    WHERE village_id IS NOT NULL AND tps_number IS NOT NULL;

CREATE OR REPLACE FUNCTION public.validate_operator_tps_bounds()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
    v_max_tps SMALLINT;
BEGIN
    IF NEW.tps_number IS NULL THEN
        RETURN NEW;
    END IF;

    SELECT v.tps_count INTO v_max_tps
    FROM public.villages v
    WHERE v.id = NEW.village_id;

    IF v_max_tps IS NULL THEN
        RAISE EXCEPTION 'Desa tidak ditemukan untuk penugasan operator TPS.';
    END IF;

    IF NEW.tps_number < 1 OR NEW.tps_number > v_max_tps THEN
        RAISE EXCEPTION 'Nomor TPS operator (%) melebihi jumlah TPS resmi desa (%).', NEW.tps_number, v_max_tps;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validate_operator_tps_bounds ON public.operators;
CREATE TRIGGER trg_validate_operator_tps_bounds
    BEFORE INSERT OR UPDATE ON public.operators
    FOR EACH ROW EXECUTE FUNCTION public.validate_operator_tps_bounds();
