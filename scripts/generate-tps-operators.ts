import dns from 'node:dns';
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import {
  buildTpsOperatorCredentials,
  type GeneratedTpsCredential,
} from '../src/modules/operators/operator-generator';

dns.setDefaultResultOrder('ipv4first');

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

function escapeCsv(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

async function main() {
  loadEnvLocal();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Variabel NEXT_PUBLIC_SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum diisi.');
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: villages, error: vErr } = await supabase
    .from('villages')
    .select('id, name, tps_count, districts!inner(name)')
    .order('name', { ascending: true });

  if (vErr || !villages) {
    throw new Error(`Gagal memuat data desa: ${vErr?.message ?? 'Data kosong'}`);
  }

  const { data: existingOps, error: oErr } = await supabase
    .from('operators')
    .select('village_id, tps_number, operator_code, username');

  if (oErr) {
    throw new Error(`Gagal memuat data operator eksisting: ${oErr.message}`);
  }

  const assignedKeys = new Set<string>();
  const existingCodes = new Set<string>();
  const existingUsernames = new Set<string>();

  for (const op of (existingOps as Array<{
    village_id: string | null;
    tps_number: number | null;
    operator_code: string | null;
    username: string | null;
  }>) ?? []) {
    if (op.village_id && op.tps_number) {
      assignedKeys.add(`${op.village_id}::${op.tps_number}`);
    }
    if (op.operator_code) existingCodes.add(op.operator_code.toUpperCase());
    if (op.username) existingUsernames.add(op.username.toLowerCase());
  }

  type RawVillage = {
    id: string;
    name: string;
    tps_count: number;
    districts: { name: string } | Array<{ name: string }>;
  };

  const rowsToInsert = [];
  const generatedCredentials: GeneratedTpsCredential[] = [];
  let totalTpsTarget = 0;
  let skippedCount = 0;

  for (const v of villages as unknown as RawVillage[]) {
    totalTpsTarget += v.tps_count;
    const districtName = Array.isArray(v.districts)
      ? (v.districts[0]?.name ?? '-')
      : v.districts.name;

    for (let tps = 1; tps <= v.tps_count; tps += 1) {
      if (assignedKeys.has(`${v.id}::${tps}`)) {
        skippedCount += 1;
        continue;
      }
      const prepared = await buildTpsOperatorCredentials({
        districtName,
        villageId: v.id,
        villageName: v.name,
        tpsNumber: tps,
        existingCodes,
        existingUsernames,
        bcryptCost: 10,
      });
      rowsToInsert.push(prepared.row);
      generatedCredentials.push(prepared.credential);
    }
  }

  const BATCH_SIZE = 50;
  for (let i = 0; i < rowsToInsert.length; i += BATCH_SIZE) {
    const batch = rowsToInsert.slice(i, i + BATCH_SIZE);
    const { error: insertErr } = await supabase.from('operators').insert(batch);
    if (insertErr) {
      throw new Error(`Gagal insert batch operator (${i + 1}): ${insertErr.message}`);
    }
  }

  console.log('=== Generate Akun Operator per TPS Selesai ===');
  console.log(`Total Desa       : ${villages.length}`);
  console.log(`Total TPS Target : ${totalTpsTarget}`);
  console.log(`Akun Baru Dibuat : ${generatedCredentials.length}`);
  console.log(`Sudah Ada (Skip) : ${skippedCount}`);

  if (generatedCredentials.length > 0) {
    const exportDir = path.resolve(process.cwd(), 'exports');
    fs.mkdirSync(exportDir, { recursive: true });
    const csvPath = path.join(exportDir, 'operator-tps-credentials.csv');

    const header = [
      'kecamatan',
      'desa',
      'tps_number',
      'nama_operator',
      'kode_operator',
      'pin',
      'username',
      'password',
      'magic_link_path',
    ].join(',');

    const lines = generatedCredentials.map((c) =>
      [
        escapeCsv(c.district_name),
        escapeCsv(c.village_name),
        escapeCsv(c.tps_number),
        escapeCsv(c.full_name),
        escapeCsv(c.operator_code),
        escapeCsv(c.pin),
        escapeCsv(c.username),
        escapeCsv(c.password),
        escapeCsv(`/operator/login?token=${c.magic_token}`),
      ].join(','),
    );

    fs.writeFileSync(csvPath, [header, ...lines].join('\n'), 'utf-8');
    console.log('File Kredensial  : exports/operator-tps-credentials.csv');
  }
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : 'Gagal men-generate akun operator TPS.';
  console.error(`[GENERATE ERROR] ${message}`);
  process.exit(1);
});
