-- =============================================================================
-- Migrasi: 20261206000001_provisional_votes_unverified_only.sql
-- Tujuan : Menyesuaikan perhitungan provisional_votes pada view rekapitulasi
--          publik agar hanya menghitung TPS berstatus DRAFT + MENUNGGU_VERIFIKASI
--          (otomatis bernilai 0 jika seluruh TPS sudah TERVERIFIKASI).
-- =============================================================================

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
    COALESCE(SUM(tve.votes) FILTER (WHERE ts.status IN ('DRAFT', 'MENUNGGU_VERIFIKASI')), 0)::BIGINT AS provisional_votes
FROM public.candidates c
JOIN public.villages v ON v.id = c.village_id
JOIN public.districts d ON d.id = v.district_id
LEFT JOIN public.tps_vote_entries tve ON tve.candidate_id = c.id
LEFT JOIN public.tps_submissions ts ON ts.id = tve.submission_id
GROUP BY c.id, c.village_id, v.name, d.id, d.name, c.ballot_number, c.full_name, c.is_active;
