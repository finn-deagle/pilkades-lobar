import dns from 'node:dns';
import fs from 'node:fs';
import path from 'node:path';

dns.setDefaultResultOrder('ipv4first');

import { createClient } from '@supabase/supabase-js';
import sharp from 'sharp';

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;

  const content = fs.readFileSync(envPath, 'utf-8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) continue;

    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

interface VillageInfo {
  id: string;
  name: string;
  tps_count: number;
  district_id: string;
  district_name: string;
}

interface CandidateInfo {
  id: string;
  village_id: string;
  ballot_number: number;
  full_name: string;
}

interface OperatorInfo {
  id: string;
  full_name: string;
  village_id: string | null;
  tps_number: number | null;
}

function escapeXml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function generateSampleC1Png(params: {
  villageName: string;
  districtName: string;
  tpsNumber: number;
  statusLabel: string;
  entries: Array<{ ballotNumber: number; fullName: string; votes: number }>;
}): Promise<Buffer> {
  const totalVotes = params.entries.reduce((sum, e) => sum + e.votes, 0);
  const rowsSvg = params.entries
    .slice(0, 8)
    .map((entry, idx) => {
      const y = 370 + idx * 62;
      return `
        <rect x="64" y="${y - 36}" width="672" height="50" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
        <text x="84" y="${y - 5}" font-family="Arial, sans-serif" font-size="20" font-weight="700" fill="#0F172A">No. ${entry.ballotNumber} — ${escapeXml(entry.fullName)}</text>
        <text x="712" y="${y - 5}" text-anchor="end" font-family="Arial, sans-serif" font-size="22" font-weight="800" fill="#0F766E">${entry.votes}</text>
      `;
    })
    .join('');

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="1050" viewBox="0 0 800 1050">
      <rect width="800" height="1050" fill="#FFFFFF"/>
      <rect x="24" y="24" width="752" height="1002" rx="16" fill="#FFFFFF" stroke="#0F766E" stroke-width="4"/>
      <rect x="24" y="24" width="752" height="124" rx="16" fill="#0F766E"/>
      <text x="400" y="72" text-anchor="middle" font-family="Arial, sans-serif" font-size="26" font-weight="800" fill="#FFFFFF">BERITA ACARA MODEL C1 — PILKADES LOBAR</text>
      <text x="400" y="108" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#FEF3C7">SIMULASI FORM C1 — DATA UJI PRESENTASI</text>

      <text x="64" y="198" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="#0F172A">Desa: ${escapeXml(params.villageName)}</text>
      <text x="64" y="232" font-family="Arial, sans-serif" font-size="19" fill="#475569">Kecamatan: ${escapeXml(params.districtName)} • TPS ${params.tpsNumber}</text>
      <text x="64" y="266" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#15803D">Status Simulasi: ${escapeXml(params.statusLabel)}</text>

      <line x1="64" y1="296" x2="736" y2="296" stroke="#CBD5E1" stroke-width="2"/>
      <text x="64" y="324" font-family="Arial, sans-serif" font-size="16" font-weight="700" fill="#475569">PEROLEHAN SUARA SAH CALON</text>
      ${rowsSvg}

      <rect x="64" y="900" width="672" height="58" rx="10" fill="#DCFCE7" stroke="#15803D" stroke-width="2"/>
      <text x="84" y="936" font-family="Arial, sans-serif" font-size="22" font-weight="800" fill="#15803D">TOTAL SUARA SAH TPS ${params.tpsNumber}</text>
      <text x="712" y="936" text-anchor="end" font-family="Arial, sans-serif" font-size="24" font-weight="800" fill="#15803D">${totalVotes}</text>

      <text x="400" y="998" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="#64748B">Dokumen simulasi otomatis untuk QA &amp; presentasi sistem Pilkades Lobar 2026</text>
    </svg>
  `;

  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}

async function main() {
  loadEnvLocal();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib tersedia di .env.local');
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  console.log('=== QA Seed Data Simulasi Presentasi Pilkades Lobar ===');

  const [villagesRes, candidatesRes, adminsRes, operatorsRes] = await Promise.all([
    supabase
      .from('villages')
      .select('id, name, tps_count, district_id, districts(id, name)')
      .order('name', { ascending: true })
      .range(0, 499),
    supabase
      .from('candidates')
      .select('id, village_id, ballot_number, full_name')
      .eq('is_active', true)
      .order('ballot_number', { ascending: true })
      .range(0, 999),
    supabase.from('admin_profiles').select('id, full_name').eq('is_active', true).limit(1),
    supabase
      .from('operators')
      .select('id, full_name, village_id, tps_number')
      .eq('is_active', true)
      .range(0, 1999),
  ]);

  if (villagesRes.error) throw new Error(villagesRes.error.message);
  if (candidatesRes.error) throw new Error(candidatesRes.error.message);
  if (adminsRes.error) throw new Error(adminsRes.error.message);
  if (operatorsRes.error) throw new Error(operatorsRes.error.message);

  const admin = adminsRes.data?.[0] ?? null;
  if (!admin) {
    throw new Error('Tidak ada admin_profiles aktif untuk mengisi verified_by.');
  }

  const rawVillages = (villagesRes.data ?? []) as Array<{
    id: string;
    name: string;
    tps_count: number;
    district_id: string;
    districts: { id: string; name: string } | { id: string; name: string }[] | null;
  }>;

  const villages: VillageInfo[] = rawVillages.map((v) => {
    const dist = Array.isArray(v.districts) ? v.districts[0] : v.districts;
    return {
      id: v.id,
      name: v.name,
      tps_count: v.tps_count,
      district_id: v.district_id,
      district_name: dist?.name ?? '-',
    };
  });

  const candidatesByVillage = new Map<string, CandidateInfo[]>();
  for (const c of (candidatesRes.data ?? []) as CandidateInfo[]) {
    const list = candidatesByVillage.get(c.village_id) ?? [];
    list.push(c);
    candidatesByVillage.set(c.village_id, list);
  }

  const operatorByKey = new Map<string, OperatorInfo>();
  let fallbackOperator: OperatorInfo | null = null;
  for (const op of (operatorsRes.data ?? []) as OperatorInfo[]) {
    if (!fallbackOperator) fallbackOperator = op;
    if (op.village_id && op.tps_number !== null) {
      operatorByKey.set(`${op.village_id}:${op.tps_number}`, op);
    }
  }

  const eligible = villages.filter((v) => (candidatesByVillage.get(v.id)?.length ?? 0) >= 2 && v.tps_count >= 3);
  if (eligible.length < 8) {
    throw new Error('Jumlah desa memenuhi syarat minimal 8 desa tidak mencukupi.');
  }

  // Pilih desa lintas kecamatan untuk skenario presentasi yang kaya
  const picked: VillageInfo[] = [];
  const usedIds = new Set<string>();
  const usedDistricts = new Set<string>();

  for (const v of eligible) {
    if (picked.length >= 8) break;
    if (!usedDistricts.has(v.district_id)) {
      picked.push(v);
      usedIds.add(v.id);
      usedDistricts.add(v.district_id);
    }
  }
  for (const v of eligible) {
    if (picked.length >= 8) break;
    if (!usedIds.has(v.id)) {
      picked.push(v);
      usedIds.add(v.id);
    }
  }

  type ScenarioType = 'VALID_FULL' | 'MIXED' | 'TIE_SEMENTARA' | 'PENDING_QUEUE';
  const scenarioPlan: Array<{ village: VillageInfo; type: ScenarioType }> = [
    { village: picked[0], type: 'VALID_FULL' },
    { village: picked[1], type: 'VALID_FULL' },
    { village: picked[2], type: 'VALID_FULL' },
    { village: picked[3], type: 'MIXED' },
    { village: picked[4], type: 'MIXED' },
    { village: picked[5], type: 'MIXED' },
    { village: picked[6], type: 'TIE_SEMENTARA' },
    { village: picked[7], type: 'PENDING_QUEUE' },
  ];

  const baseNowMs = Date.now();
  const reportRows: Array<{
    desa: string;
    kecamatan: string;
    skenario: string;
    tpsSummary: string;
    urlPath: string;
  }> = [];

  for (let sIdx = 0; sIdx < scenarioPlan.length; sIdx += 1) {
    const { village, type } = scenarioPlan[sIdx];
    const cands = candidatesByVillage.get(village.id) ?? [];
    const tpsTotal = village.tps_count;

    // Bersihkan data TPS desa ini terlebih dahulu agar idempoten
    await supabase.from('tps_submissions').delete().eq('village_id', village.id);

    let countVerified = 0;
    let countPending = 0;
    let countDraft = 0;

    for (let tps = 1; tps <= tpsTotal; tps += 1) {
      let targetStatus: 'TERVERIFIKASI' | 'MENUNGGU_VERIFIKASI' | 'DRAFT' | null = null;

      if (type === 'VALID_FULL') {
        targetStatus = 'TERVERIFIKASI';
      } else if (type === 'MIXED') {
        const halfVerified = Math.max(1, Math.floor(tpsTotal * 0.4));
        const nextPending = Math.min(tpsTotal - 1, halfVerified + Math.max(1, Math.floor(tpsTotal * 0.3)));
        if (tps <= halfVerified) targetStatus = 'TERVERIFIKASI';
        else if (tps <= nextPending) targetStatus = 'MENUNGGU_VERIFIKASI';
        else if (tps === nextPending + 1) targetStatus = 'DRAFT';
        else targetStatus = null;
      } else if (type === 'TIE_SEMENTARA') {
        if (tps === 1) targetStatus = 'TERVERIFIKASI';
        else if (tps === 2) targetStatus = 'MENUNGGU_VERIFIKASI';
        else if (tps === 3) targetStatus = 'DRAFT';
        else targetStatus = null;
      } else if (type === 'PENDING_QUEUE') {
        if (tps <= Math.min(3, tpsTotal)) targetStatus = 'MENUNGGU_VERIFIKASI';
        else targetStatus = null;
      }

      if (!targetStatus) continue;

      if (targetStatus === 'TERVERIFIKASI') countVerified += 1;
      else if (targetStatus === 'MENUNGGU_VERIFIKASI') countPending += 1;
      else countDraft += 1;

      const entries = cands.map((cand, cIdx) => {
        let votes: number;
        if (type === 'TIE_SEMENTARA') {
          if (cIdx === 0 || cIdx === 1) votes = 250;
          else votes = 90 + cIdx * 15;
        } else {
          const winnerBonus = cIdx === (sIdx % cands.length) ? 160 : 0;
          votes = 110 + ((tps * 17 + cIdx * 29 + sIdx * 13) % 95) + winnerBonus;
        }
        return {
          candidate_id: cand.id,
          ballotNumber: cand.ballot_number,
          fullName: cand.full_name,
          votes,
        };
      });

      const op = operatorByKey.get(`${village.id}:${tps}`) ?? fallbackOperator;
      const submittedAt =
        targetStatus === 'DRAFT'
          ? null
          : new Date(baseNowMs - (60 - tps * 3 - sIdx) * 60_000).toISOString();
      const verifiedAt =
        targetStatus === 'TERVERIFIKASI'
          ? new Date(baseNowMs - (30 - tps * 2) * 60_000).toISOString()
          : null;

      let c1Path: string | null = null;
      let c1UploadedAt: string | null = null;

      if (targetStatus === 'TERVERIFIKASI' || targetStatus === 'MENUNGGU_VERIFIKASI') {
        const pngBuffer = await generateSampleC1Png({
          villageName: village.name,
          districtName: village.district_name,
          tpsNumber: tps,
          statusLabel: targetStatus,
          entries,
        });
        c1Path = `${village.id}/tps-${tps}/qa-demo-c1.png`;
        const { error: uploadErr } = await supabase.storage
          .from('c1-evidences')
          .upload(c1Path, pngBuffer, { contentType: 'image/png', upsert: true });
        if (uploadErr) {
          throw new Error(`Gagal upload dummy C1 ${village.name} TPS ${tps}: ${uploadErr.message}`);
        }
        c1UploadedAt = submittedAt ?? new Date().toISOString();
      }

      const { data: sub, error: subErr } = await supabase
        .from('tps_submissions')
        .insert({
          village_id: village.id,
          tps_number: tps,
          status: targetStatus,
          c1_photo_path: c1Path,
          c1_uploaded_at: c1UploadedAt,
          operator_id: op?.id ?? null,
          operator_name_snapshot: op?.full_name ?? `Operator ${village.name} TPS ${tps}`,
          submitted_at: submittedAt,
          verified_by: targetStatus === 'TERVERIFIKASI' ? admin.id : null,
          verified_at: verifiedAt,
          admin_notes:
            targetStatus === 'TERVERIFIKASI' ? 'Data simulasi terverifikasi QA' : null,
        })
        .select('id')
        .single<{ id: string }>();

      if (subErr || !sub) {
        throw new Error(`Gagal insert tps_submissions ${village.name} TPS ${tps}: ${subErr?.message}`);
      }

      const voteRows = entries.map((e) => ({
        submission_id: sub.id,
        candidate_id: e.candidate_id,
        votes: e.votes,
      }));
      const { error: voteErr } = await supabase.from('tps_vote_entries').insert(voteRows);
      if (voteErr) {
        throw new Error(`Gagal insert tps_vote_entries: ${voteErr.message}`);
      }
    }

    reportRows.push({
      desa: village.name,
      kecamatan: village.district_name,
      skenario: type,
      tpsSummary: `${countVerified} Valid / ${countPending} Antre / ${countDraft} Draft / ${tpsTotal} TPS`,
      urlPath: `/desa/${village.id}`,
    });
  }

  console.log('\nDesa simulasi berhasil disiapkan:');
  console.table(reportRows);
  console.log('Selesai! Buka /, /desa/[id], dan /admin untuk melihat data simulasi.');
}

main().catch((err: unknown) => {
  console.error('QA seed demo gagal:', err instanceof Error ? err.message : err);
  process.exit(1);
});
