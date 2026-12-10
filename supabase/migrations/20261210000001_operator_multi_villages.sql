-- Migration: Dukungan Operator Multi-Desa (Operator OPD)
-- Tanggal: 2026-12-10
-- Deskripsi: Menambahkan kolom assigned_village_ids UUID[] pada tabel public.operators
--            agar 1 akun Operator (misal perwakilan OPD) dapat menangani beberapa desa sekaligus.

ALTER TABLE public.operators
    ADD COLUMN IF NOT EXISTS assigned_village_ids UUID[] NOT NULL DEFAULT '{}';
