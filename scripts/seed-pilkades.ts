import { createHash, randomBytes } from 'node:crypto';
import dns from 'node:dns';
import fs from 'node:fs';
import path from 'node:path';

dns.setDefaultResultOrder('ipv4first');
import bcrypt from 'bcryptjs';
import { createClient } from '@supabase/supabase-js';
import { readSheet } from 'read-excel-file/node';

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

function getTodayDateWita(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Makassar',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function toTrimmedString(val: unknown): string {
  if (val === null || val === undefined) return '';
  return String(val).trim();
}

async function main() {
  loadEnvLocal();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (
    !supabaseUrl ||
    !serviceRoleKey ||
    supabaseUrl.includes('[project-id]') ||
    serviceRoleKey === 'eyJhbGciOi...'
  ) {
    throw new Error(
      'NEXT_PUBLIC_SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY di .env.local belum diisi dengan nilai proyek Supabase yang valid.',
    );
  }

  const excelPath = path.resolve(process.cwd(), 'data/db_pilkades_2026.xlsx');
  if (!fs.existsSync(excelPath)) {
    throw new Error('File referensi data/db_pilkades_2026.xlsx tidak ditemukan.');
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // 1. Baca sheet daftar_desa & daftar_calon
  const desaSheet = await readSheet(excelPath, 'daftar_desa');
  const calonSheet = await readSheet(excelPath, 'daftar_calon');

  const desaEntries: Array<{ districtName: string; villageName: string }> = [];
  for (const row of desaSheet.slice(1)) {
    const districtName = toTrimmedString(row[0]);
    const villageName = toTrimmedString(row[1]);
    if (districtName && villageName) {
      desaEntries.push({ districtName, villageName });
    }
  }

  const candidateEntries: Array<{
    villageName: string;
    ballotNumber: number;
    fullName: string;
  }> = [];
  for (const row of calonSheet.slice(1)) {
    const villageName = toTrimmedString(row[0]);
    const ballotRaw = Number(row[1]);
    const fullName = toTrimmedString(row[2]);
    if (villageName && Number.isInteger(ballotRaw) && ballotRaw > 0 && fullName) {
      candidateEntries.push({
        villageName,
        ballotNumber: ballotRaw,
        fullName,
      });
    }
  }

  // 2. Seed Kecamatan (idempoten via onConflict: 'name')
  const uniqueDistrictNames = Array.from(new Set(desaEntries.map((d) => d.districtName)));
  const { error: districtUpsertErr } = await supabase
    .from('districts')
    .upsert(
      uniqueDistrictNames.map((name) => ({ name })),
      { onConflict: 'name' },
    );
  if (districtUpsertErr) {
    throw new Error(`Gagal seed kecamatan: ${districtUpsertErr.message}`);
  }

  const { data: districtRows, error: districtSelectErr } = await supabase
    .from('districts')
    .select('id, name');
  if (districtSelectErr || !districtRows) {
    throw new Error(`Gagal membaca kecamatan: ${districtSelectErr?.message ?? 'Data kosong'}`);
  }

  const districtMap = new Map<string, string>();
  for (const d of districtRows) {
    districtMap.set(d.name.toLowerCase(), d.id);
  }

  // 3. Seed Desa (hanya insert desa yang belum ada agar tps_count yang sudah diubah Admin tetap aman)
  const { data: existingVillages, error: existingVillagesErr } = await supabase
    .from('villages')
    .select('id, district_id, name');
  if (existingVillagesErr) {
    throw new Error(`Gagal membaca desa eksisting: ${existingVillagesErr.message}`);
  }

  const existingVillageKeys = new Set(
    (existingVillages ?? []).map((v) => `${v.district_id}::${v.name.toLowerCase()}`),
  );

  const villagesToInsert = desaEntries
    .map((entry) => {
      const districtId = districtMap.get(entry.districtName.toLowerCase());
      if (!districtId) {
        throw new Error(`ID kecamatan tidak ditemukan untuk: ${entry.districtName}`);
      }
      return {
        district_id: districtId,
        name: entry.villageName,
        tps_count: 5,
      };
    })
    .filter((v) => !existingVillageKeys.has(`${v.district_id}::${v.name.toLowerCase()}`));

  if (villagesToInsert.length > 0) {
    const { error: villageInsertErr } = await supabase.from('villages').insert(villagesToInsert);
    if (villageInsertErr) {
      throw new Error(`Gagal insert desa baru: ${villageInsertErr.message}`);
    }
  }

  const { data: allVillages, error: allVillagesErr } = await supabase
    .from('villages')
    .select('id, name');
  if (allVillagesErr || !allVillages) {
    throw new Error(`Gagal membaca daftar desa: ${allVillagesErr?.message ?? 'Data kosong'}`);
  }

  const villageMap = new Map<string, string>();
  for (const v of allVillages) {
    villageMap.set(v.name.toLowerCase(), v.id);
  }

  // 4. Seed Calon (idempoten via onConflict: 'village_id,ballot_number')
  const candidateRows = candidateEntries.map((c) => {
    const villageId = villageMap.get(c.villageName.toLowerCase());
    if (!villageId) {
      throw new Error(`ID desa tidak ditemukan untuk calon ${c.fullName} (${c.villageName})`);
    }
    return {
      village_id: villageId,
      ballot_number: c.ballotNumber,
      full_name: c.fullName,
      is_active: true,
    };
  });

  const { error: candidateUpsertErr } = await supabase
    .from('candidates')
    .upsert(candidateRows, { onConflict: 'village_id,ballot_number' });
  if (candidateUpsertErr) {
    throw new Error(`Gagal seed calon: ${candidateUpsertErr.message}`);
  }

  // 5. Pastikan baris singleton system_settings tersedia
  const { data: existingSettings, error: settingsSelectErr } = await supabase
    .from('system_settings')
    .select('id')
    .eq('singleton_key', true)
    .maybeSingle();
  if (settingsSelectErr) {
    throw new Error(`Gagal memeriksa system_settings: ${settingsSelectErr.message}`);
  }

  if (!existingSettings) {
    const { error: settingsInsertErr } = await supabase.from('system_settings').insert({
      singleton_key: true,
      election_date: getTodayDateWita(),
      is_manually_closed: false,
      operator_auth_mode: 'ALL',
    });
    if (settingsInsertErr) {
      throw new Error(`Gagal inisialisasi system_settings: ${settingsInsertErr.message}`);
    }
  }

  // 6. Seed 1 Operator Demo hanya jika tabel operators masih kosong
  const { count: operatorCount, error: opCountErr } = await supabase
    .from('operators')
    .select('id', { count: 'exact', head: true });
  if (opCountErr) {
    throw new Error(`Gagal memeriksa tabel operators: ${opCountErr.message}`);
  }

  let createdDemoOperator = false;
  let demoMagicToken = '';
  if ((operatorCount ?? 0) === 0) {
    const passwordHash = await bcrypt.hash('OperatorDemo2026!', 12);
    const pinHash = await bcrypt.hash('123456', 12);
    demoMagicToken = randomBytes(24).toString('hex');
    const magicTokenHash = createHash('sha256').update(demoMagicToken).digest('hex');

    const { error: opInsertErr } = await supabase.from('operators').insert({
      full_name: 'Firman (Operator Demo)',
      village_id: null,
      username: 'operator.demo',
      password_hash: passwordHash,
      operator_code: 'OP-DEMO-01',
      pin_hash: pinHash,
      magic_token_hash: magicTokenHash,
      is_active: true,
    });
    if (opInsertErr) {
      throw new Error(`Gagal seed operator demo: ${opInsertErr.message}`);
    }
    createdDemoOperator = true;
  }

  const { count: totalCandidates } = await supabase
    .from('candidates')
    .select('id', { count: 'exact', head: true });

  console.log('=== Seeding Pilkades Lombok Barat Selesai ===');
  console.log(`Kecamatan : ${districtRows.length}`);
  console.log(`Desa      : ${allVillages.length} (baru ditambahkan: ${villagesToInsert.length})`);
  console.log(`Calon     : ${totalCandidates ?? candidateRows.length}`);
  if (createdDemoOperator) {
    console.log('Operator Demo dibuat untuk pengujian:');
    console.log('  - Kode/PIN : OP-DEMO-01 / 123456');
    console.log('  - User/Pass: operator.demo / OperatorDemo2026!');
    console.log(`  - Magic Tok: ${demoMagicToken}`);
  } else {
    console.log('Operator  : sudah tersedia di database (tidak ditimpa).');
  }
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : 'Gagal menjalankan seeding';
  console.error(`[SEED ERROR] ${message}`);
  process.exit(1);
});
