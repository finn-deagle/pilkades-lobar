import dns from 'node:dns';
import fs from 'node:fs';
import path from 'node:path';

dns.setDefaultResultOrder('ipv4first');

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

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

async function listAllBucketObjectPaths(
  supabase: SupabaseClient,
  bucket: string,
  prefix = '',
): Promise<string[]> {
  const paths: string[] = [];
  const { data, error } = await supabase.storage.from(bucket).list(prefix, {
    limit: 1000,
    sortBy: { column: 'name', order: 'asc' },
  });

  if (error || !data) return paths;

  for (const item of data) {
    const fullPath = prefix ? `${prefix}/${item.name}` : item.name;
    if (item.id === null) {
      const nested = await listAllBucketObjectPaths(supabase, bucket, fullPath);
      paths.push(...nested);
    } else {
      paths.push(fullPath);
    }
  }

  return paths;
}

async function countTable(supabase: SupabaseClient, table: string): Promise<number> {
  const { count, error } = await supabase
    .from(table)
    .select('id', { count: 'exact', head: true });
  if (error) throw new Error(`Gagal menghitung tabel ${table}: ${error.message}`);
  return count ?? 0;
}

async function main() {
  loadEnvLocal();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib tersedia di .env.local');
  }

  const confirmed = process.argv.includes('--confirm');
  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const [
    submissionsCount,
    voteEntriesCount,
    districtsCount,
    villagesCount,
    candidatesCount,
    operatorsCount,
    bucketFiles,
  ] = await Promise.all([
    countTable(supabase, 'tps_submissions'),
    countTable(supabase, 'tps_vote_entries'),
    countTable(supabase, 'districts'),
    countTable(supabase, 'villages'),
    countTable(supabase, 'candidates'),
    countTable(supabase, 'operators'),
    listAllBucketObjectPaths(supabase, 'c1-evidences'),
  ]);

  console.log('=== QA Pre-Election Transaction Reset ===');
  console.log(`Mode: ${confirmed ? 'EKSEKUSI PEMBERSIHAN (--confirm)' : 'DRY-RUN (Simulasi Aman)'}`);
  console.log(
    `Data Transaksi Uji : ${submissionsCount} tps_submissions | ${voteEntriesCount} tps_vote_entries | ${bucketFiles.length} file di bucket c1-evidences`,
  );
  console.log(
    `Master Data (AMAN) : ${districtsCount} kecamatan | ${villagesCount} desa | ${candidatesCount} calon | ${operatorsCount} akun operator`,
  );

  if (!confirmed) {
    console.log('\nTidak ada data yang dihapus karena mode DRY-RUN.');
    console.log('Untuk membersihkan seluruh data transaksi dummy sebelum hari-H, jalankan:');
    console.log('  pnpm qa:reset-transactions -- --confirm');
    return;
  }

  // 1. Hapus semua file di bucket privat c1-evidences
  if (bucketFiles.length > 0) {
    for (let i = 0; i < bucketFiles.length; i += 100) {
      const chunk = bucketFiles.slice(i, i + 100);
      const { error: rmErr } = await supabase.storage.from('c1-evidences').remove(chunk);
      if (rmErr) {
        throw new Error(`Gagal menghapus objek c1-evidences: ${rmErr.message}`);
      }
    }
  }

  // 2. Hapus vote entries & submissions (tanpa menyentuh master desa/calon/operator)
  const { error: delVotesErr } = await supabase
    .from('tps_vote_entries')
    .delete()
    .not('id', 'is', null);
  if (delVotesErr) throw new Error(`Gagal menghapus tps_vote_entries: ${delVotesErr.message}`);

  const { error: delSubsErr } = await supabase
    .from('tps_submissions')
    .delete()
    .not('id', 'is', null);
  if (delSubsErr) throw new Error(`Gagal menghapus tps_submissions: ${delSubsErr.message}`);

  // 3. Bersihkan log transaksi simulasi & catat audit pembersihan pra-pelaksanaan
  const { error: delAuditErr } = await supabase
    .from('audit_logs')
    .delete()
    .in('action', [
      'TPS_DRAFT_SAVED',
      'TPS_C1_UPLOADED',
      'TPS_SUBMITTED_FINAL',
      'TPS_VERIFIED_APPROVED',
      'TPS_CORRECTED_BY_ADMIN',
      'TPS_CORRECTED_AND_VERIFIED',
    ]);
  if (delAuditErr) throw new Error(`Gagal membersihkan audit_logs simulasi: ${delAuditErr.message}`);

  await supabase.from('audit_logs').insert({
    actor_type: 'SYSTEM',
    actor_name: 'Pre-Election Cleanup CLI',
    action: 'PRE_ELECTION_TRANSACTIONS_RESET',
    entity_type: 'tps_submissions',
    payload: {
      deleted_submissions: submissionsCount,
      deleted_vote_entries: voteEntriesCount,
      deleted_c1_files: bucketFiles.length,
    },
  });

  const [afterSubs, afterVotes, afterOperators] = await Promise.all([
    countTable(supabase, 'tps_submissions'),
    countTable(supabase, 'tps_vote_entries'),
    countTable(supabase, 'operators'),
  ]);

  console.log('\nPembersihan selesai!');
  console.log(`Sisa transaksi     : ${afterSubs} submissions | ${afterVotes} vote entries`);
  console.log(`Master tetap utuh  : ${districtsCount} kec | ${villagesCount} desa | ${candidatesCount} calon | ${afterOperators} operator`);
}

main().catch((err: unknown) => {
  console.error('Reset transaksi QA gagal:', err instanceof Error ? err.message : err);
  process.exit(1);
});
