-- =============================================================================
-- Migrasi Awal: Sistem Informasi Rekapitulasi Pilkades Lombok Barat
-- Standar: PostgreSQL 16 (3NF), Supabase RLS, UU PDP & BSSN SPBE
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. TABEL MASTER & KONFIGURASI
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.districts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_districts_name UNIQUE (name)
);

CREATE TABLE IF NOT EXISTS public.villages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    district_id UUID NOT NULL REFERENCES public.districts(id) ON DELETE RESTRICT,
    name VARCHAR(120) NOT NULL,
    tps_count SMALLINT NOT NULL DEFAULT 1 CHECK (tps_count BETWEEN 1 AND 20),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_villages_district_name UNIQUE (district_id, name)
);

CREATE TABLE IF NOT EXISTS public.candidates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    village_id UUID NOT NULL REFERENCES public.villages(id) ON DELETE RESTRICT,
    ballot_number SMALLINT NOT NULL CHECK (ballot_number >= 1),
    full_name VARCHAR(150) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_candidates_village_ballot UNIQUE (village_id, ballot_number)
);

CREATE TABLE IF NOT EXISTS public.admin_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name VARCHAR(150) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'ADMIN' CHECK (role IN ('ADMIN')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.system_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    singleton_key BOOLEAN NOT NULL DEFAULT TRUE CHECK (singleton_key = TRUE),
    election_date DATE NULL,
    is_manually_closed BOOLEAN NOT NULL DEFAULT FALSE,
    closed_at TIMESTAMPTZ NULL,
    closed_by UUID NULL REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
    operator_auth_mode VARCHAR(20) NOT NULL DEFAULT 'PIN'
        CHECK (operator_auth_mode IN ('PASSWORD', 'PIN', 'MAGIC_LINK', 'ALL')),
    updated_by UUID NULL REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_system_settings_singleton UNIQUE (singleton_key)
);

INSERT INTO public.system_settings (singleton_key, election_date, is_manually_closed, operator_auth_mode)
VALUES (TRUE, CURRENT_DATE, FALSE, 'PIN')
ON CONFLICT (singleton_key) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.operators (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(150) NOT NULL,
    village_id UUID NULL REFERENCES public.villages(id) ON DELETE SET NULL,
    tps_number SMALLINT NULL CHECK (tps_number IS NULL OR (tps_number BETWEEN 1 AND 20)),
    username VARCHAR(60) NULL,
    password_hash TEXT NULL,
    operator_code VARCHAR(30) NULL,
    pin_hash TEXT NULL,
    magic_token_hash TEXT NULL,
    token_version INTEGER NOT NULL DEFAULT 1 CHECK (token_version >= 1),
    failed_attempts SMALLINT NOT NULL DEFAULT 0 CHECK (failed_attempts >= 0),
    locked_until TIMESTAMPTZ NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_operators_tps_requires_village CHECK (tps_number IS NULL OR village_id IS NOT NULL)
);

-- -----------------------------------------------------------------------------
-- 2. TABEL TRANSAKSI SUARA & AUDIT
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.tps_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    village_id UUID NOT NULL REFERENCES public.villages(id) ON DELETE RESTRICT,
    tps_number SMALLINT NOT NULL CHECK (tps_number BETWEEN 1 AND 20),
    status VARCHAR(30) NOT NULL DEFAULT 'DRAFT'
        CHECK (status IN ('DRAFT', 'MENUNGGU_VERIFIKASI', 'TERVERIFIKASI')),
    c1_photo_path TEXT NULL,
    c1_uploaded_at TIMESTAMPTZ NULL,
    operator_id UUID NULL REFERENCES public.operators(id) ON DELETE SET NULL,
    operator_name_snapshot VARCHAR(150) NOT NULL,
    submitted_at TIMESTAMPTZ NULL,
    verified_by UUID NULL REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
    verified_at TIMESTAMPTZ NULL,
    admin_notes TEXT NULL,
    is_corrected_by_admin BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tps_submissions_village_tps UNIQUE (village_id, tps_number)
);

CREATE TABLE IF NOT EXISTS public.tps_vote_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID NOT NULL REFERENCES public.tps_submissions(id) ON DELETE CASCADE,
    candidate_id UUID NOT NULL REFERENCES public.candidates(id) ON DELETE RESTRICT,
    votes INTEGER NOT NULL DEFAULT 0 CHECK (votes >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tps_vote_entries_sub_cand UNIQUE (submission_id, candidate_id)
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_type VARCHAR(20) NOT NULL CHECK (actor_type IN ('ADMIN', 'OPERATOR', 'SYSTEM')),
    actor_id UUID NULL,
    actor_name VARCHAR(150) NOT NULL,
    action VARCHAR(60) NOT NULL,
    entity_type VARCHAR(40) NOT NULL,
    entity_id UUID NULL,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    ip_address INET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------------------------------
-- 3. HELPER FUNCTIONS & TRIGGERS (Wajib SET search_path = '')
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
    NEW.updated_at := CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.admin_profiles ap
        WHERE ap.id = auth.uid()
          AND ap.is_active = TRUE
    );
$$;

CREATE OR REPLACE FUNCTION public.validate_tps_submission_bounds()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
    v_max_tps SMALLINT;
BEGIN
    SELECT v.tps_count INTO v_max_tps
    FROM public.villages v
    WHERE v.id = NEW.village_id;

    IF v_max_tps IS NULL THEN
        RAISE EXCEPTION 'Desa tidak ditemukan untuk submission TPS.';
    END IF;

    IF NEW.tps_number < 1 OR NEW.tps_number > v_max_tps THEN
        RAISE EXCEPTION 'Nomor TPS (%) melebihi jumlah TPS resmi desa (%).', NEW.tps_number, v_max_tps;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_districts_updated_at ON public.districts;
CREATE TRIGGER trg_districts_updated_at
    BEFORE UPDATE ON public.districts
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_villages_updated_at ON public.villages;
CREATE TRIGGER trg_villages_updated_at
    BEFORE UPDATE ON public.villages
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_candidates_updated_at ON public.candidates;
CREATE TRIGGER trg_candidates_updated_at
    BEFORE UPDATE ON public.candidates
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_admin_profiles_updated_at ON public.admin_profiles;
CREATE TRIGGER trg_admin_profiles_updated_at
    BEFORE UPDATE ON public.admin_profiles
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_system_settings_updated_at ON public.system_settings;
CREATE TRIGGER trg_system_settings_updated_at
    BEFORE UPDATE ON public.system_settings
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_operators_updated_at ON public.operators;
CREATE TRIGGER trg_operators_updated_at
    BEFORE UPDATE ON public.operators
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_tps_submissions_updated_at ON public.tps_submissions;
CREATE TRIGGER trg_tps_submissions_updated_at
    BEFORE UPDATE ON public.tps_submissions
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_tps_vote_entries_updated_at ON public.tps_vote_entries;
CREATE TRIGGER trg_tps_vote_entries_updated_at
    BEFORE UPDATE ON public.tps_vote_entries
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_validate_tps_bounds ON public.tps_submissions;
CREATE TRIGGER trg_validate_tps_bounds
    BEFORE INSERT OR UPDATE ON public.tps_submissions
    FOR EACH ROW EXECUTE FUNCTION public.validate_tps_submission_bounds();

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

-- -----------------------------------------------------------------------------
-- 4. INDEKS WAJIB FOREIGN KEY, UNIK PARSIAL, KOMPOSIT & GIN
-- -----------------------------------------------------------------------------

-- Indeks semua Foreign Key
CREATE INDEX IF NOT EXISTS idx_villages_district_id ON public.villages(district_id);
CREATE INDEX IF NOT EXISTS idx_candidates_village_id ON public.candidates(village_id);
CREATE INDEX IF NOT EXISTS idx_system_settings_closed_by ON public.system_settings(closed_by);
CREATE INDEX IF NOT EXISTS idx_system_settings_updated_by ON public.system_settings(updated_by);
CREATE INDEX IF NOT EXISTS idx_operators_village_id ON public.operators(village_id);
CREATE INDEX IF NOT EXISTS idx_tps_submissions_village_id ON public.tps_submissions(village_id);
CREATE INDEX IF NOT EXISTS idx_tps_submissions_operator_id ON public.tps_submissions(operator_id);
CREATE INDEX IF NOT EXISTS idx_tps_submissions_verified_by ON public.tps_submissions(verified_by);
CREATE INDEX IF NOT EXISTS idx_tps_vote_entries_submission_id ON public.tps_vote_entries(submission_id);
CREATE INDEX IF NOT EXISTS idx_tps_vote_entries_candidate_id ON public.tps_vote_entries(candidate_id);

-- Indeks Unik Parsial untuk kredensial Operator (NULL tidak bentrok)
CREATE UNIQUE INDEX IF NOT EXISTS uq_operators_username
    ON public.operators(username) WHERE username IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_operators_code
    ON public.operators(operator_code) WHERE operator_code IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_operators_magic_token
    ON public.operators(magic_token_hash) WHERE magic_token_hash IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_operators_village_tps
    ON public.operators(village_id, tps_number)
    WHERE village_id IS NOT NULL AND tps_number IS NOT NULL;

-- Indeks Operasional, FIFO Verifikasi & Audit Log
CREATE INDEX IF NOT EXISTS idx_candidates_village_active ON public.candidates(village_id, is_active);
CREATE INDEX IF NOT EXISTS idx_operators_is_active ON public.operators(is_active);
CREATE INDEX IF NOT EXISTS idx_tps_submissions_village_status ON public.tps_submissions(village_id, status);
CREATE INDEX IF NOT EXISTS idx_tps_submissions_pending
    ON public.tps_submissions(submitted_at ASC)
    WHERE status = 'MENUNGGU_VERIFIKASI';
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON public.audit_logs(actor_type, actor_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_payload_gin ON public.audit_logs USING GIN (payload jsonb_path_ops);

-- -----------------------------------------------------------------------------
-- 5. VIEWS REKAPITULASI (READ MODELS)
-- -----------------------------------------------------------------------------

CREATE OR REPLACE VIEW public.v_village_candidate_recap
WITH (security_invoker = true) AS
SELECT
    c.id AS candidate_id,
    c.village_id,
    v.name AS village_name,
    d.id AS district_id,
    d.name AS district_name,
    c.ballot_number,
    c.full_name AS candidate_name,
    c.is_active,
    COALESCE(SUM(tve.votes) FILTER (WHERE ts.status = 'TERVERIFIKASI'), 0)::BIGINT AS verified_votes,
    COALESCE(SUM(tve.votes), 0)::BIGINT AS provisional_votes
FROM public.candidates c
JOIN public.villages v ON v.id = c.village_id
JOIN public.districts d ON d.id = v.district_id
LEFT JOIN public.tps_vote_entries tve ON tve.candidate_id = c.id
LEFT JOIN public.tps_submissions ts ON ts.id = tve.submission_id
GROUP BY c.id, c.village_id, v.name, d.id, d.name, c.ballot_number, c.full_name, c.is_active;

CREATE OR REPLACE VIEW public.v_village_progress_summary
WITH (security_invoker = true) AS
SELECT
    v.id AS village_id,
    v.name AS village_name,
    d.id AS district_id,
    d.name AS district_name,
    v.tps_count,
    COUNT(ts.id) FILTER (WHERE ts.status = 'DRAFT')::INT AS draft_tps_count,
    COUNT(ts.id) FILTER (WHERE ts.status = 'MENUNGGU_VERIFIKASI')::INT AS pending_tps_count,
    COUNT(ts.id) FILTER (WHERE ts.status = 'TERVERIFIKASI')::INT AS verified_tps_count,
    COUNT(ts.id)::INT AS entered_tps_count,
    (v.tps_count > 0 AND COUNT(ts.id) FILTER (WHERE ts.status = 'TERVERIFIKASI') = v.tps_count) AS is_final_valid
FROM public.villages v
JOIN public.districts d ON d.id = v.district_id
LEFT JOIN public.tps_submissions ts ON ts.village_id = v.id
GROUP BY v.id, v.name, d.id, d.name, v.tps_count;

-- -----------------------------------------------------------------------------
-- 6. ROW LEVEL SECURITY (WAJIB AKTIF DI SEMUA 9 TABEL)
-- -----------------------------------------------------------------------------

ALTER TABLE public.districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.villages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.operators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tps_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tps_vote_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Policy: districts
DROP POLICY IF EXISTS "Public can read districts" ON public.districts;
CREATE POLICY "Public can read districts" ON public.districts
    FOR SELECT TO anon, authenticated USING (TRUE);
DROP POLICY IF EXISTS "Admins can insert districts" ON public.districts;
CREATE POLICY "Admins can insert districts" ON public.districts
    FOR INSERT TO authenticated WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "Admins can update districts" ON public.districts;
CREATE POLICY "Admins can update districts" ON public.districts
    FOR UPDATE TO authenticated USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "Admins can delete districts" ON public.districts;
CREATE POLICY "Admins can delete districts" ON public.districts
    FOR DELETE TO authenticated USING (public.is_active_admin());

-- Policy: villages
DROP POLICY IF EXISTS "Public can read villages" ON public.villages;
CREATE POLICY "Public can read villages" ON public.villages
    FOR SELECT TO anon, authenticated USING (TRUE);
DROP POLICY IF EXISTS "Admins can insert villages" ON public.villages;
CREATE POLICY "Admins can insert villages" ON public.villages
    FOR INSERT TO authenticated WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "Admins can update villages" ON public.villages;
CREATE POLICY "Admins can update villages" ON public.villages
    FOR UPDATE TO authenticated USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "Admins can delete villages" ON public.villages;
CREATE POLICY "Admins can delete villages" ON public.villages
    FOR DELETE TO authenticated USING (public.is_active_admin());

-- Policy: candidates
DROP POLICY IF EXISTS "Public can read candidates" ON public.candidates;
CREATE POLICY "Public can read candidates" ON public.candidates
    FOR SELECT TO anon, authenticated USING (TRUE);
DROP POLICY IF EXISTS "Admins can insert candidates" ON public.candidates;
CREATE POLICY "Admins can insert candidates" ON public.candidates
    FOR INSERT TO authenticated WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "Admins can update candidates" ON public.candidates;
CREATE POLICY "Admins can update candidates" ON public.candidates
    FOR UPDATE TO authenticated USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "Admins can delete candidates" ON public.candidates;
CREATE POLICY "Admins can delete candidates" ON public.candidates
    FOR DELETE TO authenticated USING (public.is_active_admin());

-- Policy: admin_profiles
DROP POLICY IF EXISTS "Admins can read own or active profiles" ON public.admin_profiles;
CREATE POLICY "Admins can read own or active profiles" ON public.admin_profiles
    FOR SELECT TO authenticated USING (auth.uid() = id OR public.is_active_admin());
DROP POLICY IF EXISTS "Admins can insert admin_profiles" ON public.admin_profiles;
CREATE POLICY "Admins can insert admin_profiles" ON public.admin_profiles
    FOR INSERT TO authenticated WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "Admins can update own profile" ON public.admin_profiles;
CREATE POLICY "Admins can update own profile" ON public.admin_profiles
    FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "Admins can delete admin_profiles" ON public.admin_profiles;
CREATE POLICY "Admins can delete admin_profiles" ON public.admin_profiles
    FOR DELETE TO authenticated USING (public.is_active_admin());

-- Policy: system_settings (Admin only via PostgREST)
DROP POLICY IF EXISTS "Admins can read system_settings" ON public.system_settings;
CREATE POLICY "Admins can read system_settings" ON public.system_settings
    FOR SELECT TO authenticated USING (public.is_active_admin());
DROP POLICY IF EXISTS "Admins can insert system_settings" ON public.system_settings;
CREATE POLICY "Admins can insert system_settings" ON public.system_settings
    FOR INSERT TO authenticated WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "Admins can update system_settings" ON public.system_settings;
CREATE POLICY "Admins can update system_settings" ON public.system_settings
    FOR UPDATE TO authenticated USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "Admins can delete system_settings" ON public.system_settings;
CREATE POLICY "Admins can delete system_settings" ON public.system_settings
    FOR DELETE TO authenticated USING (public.is_active_admin());

-- Policy: operators (Admin only via PostgREST; Operator login diverifikasi server-side)
DROP POLICY IF EXISTS "Admins can read operators" ON public.operators;
CREATE POLICY "Admins can read operators" ON public.operators
    FOR SELECT TO authenticated USING (public.is_active_admin());
DROP POLICY IF EXISTS "Admins can insert operators" ON public.operators;
CREATE POLICY "Admins can insert operators" ON public.operators
    FOR INSERT TO authenticated WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "Admins can update operators" ON public.operators;
CREATE POLICY "Admins can update operators" ON public.operators
    FOR UPDATE TO authenticated USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "Admins can delete operators" ON public.operators;
CREATE POLICY "Admins can delete operators" ON public.operators
    FOR DELETE TO authenticated USING (public.is_active_admin());

-- Policy: tps_submissions (Admin only via PostgREST; Operator & Rekap Publik via API Server)
DROP POLICY IF EXISTS "Admins can read tps_submissions" ON public.tps_submissions;
CREATE POLICY "Admins can read tps_submissions" ON public.tps_submissions
    FOR SELECT TO authenticated USING (public.is_active_admin());
DROP POLICY IF EXISTS "Admins can insert tps_submissions" ON public.tps_submissions;
CREATE POLICY "Admins can insert tps_submissions" ON public.tps_submissions
    FOR INSERT TO authenticated WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "Admins can update tps_submissions" ON public.tps_submissions;
CREATE POLICY "Admins can update tps_submissions" ON public.tps_submissions
    FOR UPDATE TO authenticated USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "Admins can delete tps_submissions" ON public.tps_submissions;
CREATE POLICY "Admins can delete tps_submissions" ON public.tps_submissions
    FOR DELETE TO authenticated USING (public.is_active_admin());

-- Policy: tps_vote_entries
DROP POLICY IF EXISTS "Admins can read tps_vote_entries" ON public.tps_vote_entries;
CREATE POLICY "Admins can read tps_vote_entries" ON public.tps_vote_entries
    FOR SELECT TO authenticated USING (public.is_active_admin());
DROP POLICY IF EXISTS "Admins can insert tps_vote_entries" ON public.tps_vote_entries;
CREATE POLICY "Admins can insert tps_vote_entries" ON public.tps_vote_entries
    FOR INSERT TO authenticated WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "Admins can update tps_vote_entries" ON public.tps_vote_entries;
CREATE POLICY "Admins can update tps_vote_entries" ON public.tps_vote_entries
    FOR UPDATE TO authenticated USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "Admins can delete tps_vote_entries" ON public.tps_vote_entries;
CREATE POLICY "Admins can delete tps_vote_entries" ON public.tps_vote_entries
    FOR DELETE TO authenticated USING (public.is_active_admin());

-- Policy: audit_logs (Append-only: hanya SELECT dan INSERT untuk Admin; tanpa UPDATE/DELETE)
DROP POLICY IF EXISTS "Admins can read audit_logs" ON public.audit_logs;
CREATE POLICY "Admins can read audit_logs" ON public.audit_logs
    FOR SELECT TO authenticated USING (public.is_active_admin());
DROP POLICY IF EXISTS "Admins can insert audit_logs" ON public.audit_logs;
CREATE POLICY "Admins can insert audit_logs" ON public.audit_logs
    FOR INSERT TO authenticated WITH CHECK (public.is_active_admin());

-- -----------------------------------------------------------------------------
-- 7. SUPABASE REALTIME & PRIVATE STORAGE BUCKET (c1-evidences)
-- -----------------------------------------------------------------------------

DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.tps_submissions;
EXCEPTION
    WHEN duplicate_object THEN NULL;
    WHEN undefined_object THEN NULL;
END $$;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'c1-evidences',
    'c1-evidences',
    FALSE,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Admins can read c1-evidences" ON storage.objects;
CREATE POLICY "Admins can read c1-evidences" ON storage.objects
    FOR SELECT TO authenticated
    USING (bucket_id = 'c1-evidences' AND public.is_active_admin());

DROP POLICY IF EXISTS "Admins can insert c1-evidences" ON storage.objects;
CREATE POLICY "Admins can insert c1-evidences" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (bucket_id = 'c1-evidences' AND public.is_active_admin());

DROP POLICY IF EXISTS "Admins can update c1-evidences" ON storage.objects;
CREATE POLICY "Admins can update c1-evidences" ON storage.objects
    FOR UPDATE TO authenticated
    USING (bucket_id = 'c1-evidences' AND public.is_active_admin())
    WITH CHECK (bucket_id = 'c1-evidences' AND public.is_active_admin());

DROP POLICY IF EXISTS "Admins can delete c1-evidences" ON storage.objects;
CREATE POLICY "Admins can delete c1-evidences" ON storage.objects
    FOR DELETE TO authenticated
    USING (bucket_id = 'c1-evidences' AND public.is_active_admin());

-- -----------------------------------------------------------------------------
-- 8. HAK AKSES ROLE POSTGRESQL (EXPLICIT GRANTS DI BAWAH PROTEKSI RLS)
-- -----------------------------------------------------------------------------

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;

GRANT SELECT ON public.districts, public.villages, public.candidates,
    public.v_village_candidate_recap, public.v_village_progress_summary
    TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON
    public.districts, public.villages, public.candidates,
    public.admin_profiles, public.system_settings, public.operators,
    public.tps_submissions, public.tps_vote_entries
    TO authenticated;

GRANT SELECT, INSERT ON public.audit_logs TO authenticated;
