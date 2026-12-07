import assert from 'node:assert/strict';
import dns from 'node:dns';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';

dns.setDefaultResultOrder('ipv4first');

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

loadEnvLocal();

import { hasActiveOperatorSession } from '@/lib/auth/guards';
import { signOperatorSession, verifyOperatorSessionToken } from '@/lib/auth/operator-session';
import { pickLeader, RecapService } from '@/modules/recap/recap.service';
import {
  C1_HARD_AUTOLOCK_LIMIT,
  C1_SOFT_LIMIT,
  DRAFT_HARD_AUTOLOCK_LIMIT,
  DRAFT_SOFT_LIMIT,
  evaluateSpamThreshold,
} from '@/modules/tally/spam-guard';
import {
  SubmitTpsSchema,
  UpsertDraftSchema,
} from '@/modules/tally/tally.dto';
import { UpdateSettingsSchema } from '@/modules/settings/settings.dto';
import {
  CorrectSubmissionSchema,
  ListVerificationsQuerySchema,
} from '@/modules/verification/verification.dto';
import { VerificationService } from '@/modules/verification/verification.service';
import {
  formatNumberID,
  formatPercent,
  getCurrentTimeWita,
  getTodayDateWita,
} from '@/shared/utils/formatters';
import { detectImageFromMagicBytes } from '@/shared/utils/magic-bytes';
import { evaluateScheduleStatus } from '@/shared/utils/schedule';
import { timeHmSchema, tpsNumberSchema, votesSchema } from '@/shared/utils/validators';

describe('TC-SEC: File Upload & Polyglot Hardening', () => {
  it('TC-SEC-001: memvalidasi magic bytes JPEG/PNG/WebP dan menolak PHP/SVG/HTML', () => {
    const validJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 16, 74, 70, 73, 70, 0, 1]);
    const validPng = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]);
    const validWebp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);

    assert.equal(detectImageFromMagicBytes(validJpeg)?.ext, 'jpg');
    assert.equal(detectImageFromMagicBytes(validPng)?.ext, 'png');
    assert.equal(detectImageFromMagicBytes(validWebp)?.ext, 'webp');

    const phpShell = new TextEncoder().encode('<?php system($_GET["cmd"]); ?>');
    const svgXss = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>');
    const emptyBytes = new Uint8Array([]);

    assert.equal(detectImageFromMagicBytes(phpShell), null);
    assert.equal(detectImageFromMagicBytes(svgXss), null);
    assert.equal(detectImageFromMagicBytes(emptyBytes), null);
  });

  it('TC-SEC-002: re-encoding sharp menghancurkan payload polyglot yang disisipkan setelah PNG', async () => {
    const cleanPng = await sharp({
      create: {
        width: 120,
        height: 120,
        channels: 3,
        background: { r: 15, g: 118, b: 110 },
      },
    })
      .png()
      .toBuffer();

    const phpTail = Buffer.from('<?php echo "POLYGLOT_TEST"; ?>', 'utf-8');
    const polyglot = Buffer.concat([cleanPng, phpTail]);

    const reencoded = await sharp(polyglot, { limitInputPixels: 36_000_000, failOn: 'error' })
      .rotate()
      .png({ compressionLevel: 9 })
      .toBuffer();

    assert.equal(reencoded.includes(Buffer.from('POLYGLOT_TEST')), false);
    assert.equal(detectImageFromMagicBytes(new Uint8Array(reencoded))?.ext, 'png');
  });
});

describe('TC-VAL & TC-AUTH: Zod Strict Validators, Formatters & JWT Tamper Check', () => {
  it('TC-VAL-001: memvalidasi batas 1-20 TPS, suara non-negatif, tolak field asing & duplikasi calon', () => {
    assert.equal(tpsNumberSchema.safeParse(1).success, true);
    assert.equal(tpsNumberSchema.safeParse(20).success, true);
    assert.equal(tpsNumberSchema.safeParse(0).success, false);
    assert.equal(tpsNumberSchema.safeParse(21).success, false);

    assert.equal(votesSchema.safeParse(0).success, true);
    assert.equal(votesSchema.safeParse(-1).success, false);
    assert.equal(votesSchema.safeParse(12.5).success, false);

    const candA = '11111111-1111-4111-8111-111111111111';
    const villA = '22222222-2222-4222-8222-222222222222';

    const dupDraft = UpsertDraftSchema.safeParse({
      village_id: villA,
      tps_number: 2,
      entries: [
        { candidate_id: candA, votes: 10 },
        { candidate_id: candA, votes: 20 },
      ],
    });
    assert.equal(dupDraft.success, false);

    const extraFieldSubmit = SubmitTpsSchema.safeParse({
      village_id: villA,
      tps_number: 2,
      confirm_final: true,
      injected_admin: true,
    });
    assert.equal(extraFieldSubmit.success, false);

    const validCorrect = CorrectSubmissionSchema.safeParse({
      entries: [{ candidate_id: candA, votes: 150 }],
      approve_immediately: true,
    });
    assert.equal(validCorrect.success, true);

    const verifQuery = ListVerificationsQuerySchema.safeParse({});
    assert.equal(verifQuery.success, true);
    if (verifQuery.success) {
      assert.equal(verifQuery.data.status, 'MENUNGGU_VERIFIKASI');
      assert.equal(verifQuery.data.sort, 'oldest_first');
    }

    assert.equal(timeHmSchema.safeParse('14:00').success, true);
    assert.equal(timeHmSchema.safeParse('00:00').success, true);
    assert.equal(timeHmSchema.safeParse('23:59').success, true);
    assert.equal(timeHmSchema.safeParse('24:00').success, false);
    assert.equal(timeHmSchema.safeParse('14:60').success, false);
    assert.equal(
      UpdateSettingsSchema.safeParse({ election_date: '2026-12-06', election_start_time: '14:00' })
        .success,
      true,
    );

    assert.equal(evaluateSpamThreshold(0, DRAFT_SOFT_LIMIT, DRAFT_HARD_AUTOLOCK_LIMIT), 'ALLOW');
    assert.equal(evaluateSpamThreshold(14, DRAFT_SOFT_LIMIT, DRAFT_HARD_AUTOLOCK_LIMIT), 'ALLOW');
    assert.equal(
      evaluateSpamThreshold(15, DRAFT_SOFT_LIMIT, DRAFT_HARD_AUTOLOCK_LIMIT),
      'RATE_LIMITED',
    );
    assert.equal(
      evaluateSpamThreshold(30, DRAFT_SOFT_LIMIT, DRAFT_HARD_AUTOLOCK_LIMIT),
      'AUTO_LOCK',
    );
    assert.equal(evaluateSpamThreshold(4, C1_SOFT_LIMIT, C1_HARD_AUTOLOCK_LIMIT), 'ALLOW');
    assert.equal(evaluateSpamThreshold(5, C1_SOFT_LIMIT, C1_HARD_AUTOLOCK_LIMIT), 'RATE_LIMITED');
    assert.equal(evaluateSpamThreshold(12, C1_SOFT_LIMIT, C1_HARD_AUTOLOCK_LIMIT), 'AUTO_LOCK');
  });

  it('TC-AUTH-001: JWT Operator menyimpan village_id + tps_number + sid, cek sesi aktif tunggal & tolak token termodifikasi', async () => {
    const token = await signOperatorSession({
      sub: '11111111-1111-4111-8111-111111111111',
      name: 'Operator Uji TPS 5',
      vid: '22222222-2222-4222-8222-222222222222',
      tps: 5,
      tv: 3,
      sid: 'session-abc-123',
    });

    const verified = await verifyOperatorSessionToken(token);
    assert.ok(verified);
    assert.equal(verified.sub, '11111111-1111-4111-8111-111111111111');
    assert.equal(verified.name, 'Operator Uji TPS 5');
    assert.equal(verified.vid, '22222222-2222-4222-8222-222222222222');
    assert.equal(verified.tps, 5);
    assert.equal(verified.tv, 3);
    assert.equal(verified.sid, 'session-abc-123');

    const nowMs = Date.parse('2026-12-06T06:00:00Z');
    assert.equal(
      hasActiveOperatorSession({ active_session_id: null, active_session_expires_at: null }, nowMs),
      false,
    );
    assert.equal(
      hasActiveOperatorSession(
        { active_session_id: 'sid-1', active_session_expires_at: '2026-12-06T07:00:00Z' },
        nowMs,
      ),
      true,
    );
    assert.equal(
      hasActiveOperatorSession(
        { active_session_id: 'sid-1', active_session_expires_at: '2026-12-06T05:59:59Z' },
        nowMs,
      ),
      false,
    );

    const tampered = `${token.slice(0, -4)}zzzz`;
    const rejected = await verifyOperatorSessionToken(tampered);
    assert.equal(rejected, null);
  });

  it('TC-UTIL-001: formatters angka Indonesia, kalender WITA & jendela jam mulai konsisten', () => {
    assert.match(getTodayDateWita(), /^\d{4}-\d{2}-\d{2}$/);
    assert.match(getCurrentTimeWita(), /^([01]\d|2[0-3]):[0-5]\d$/);
    assert.equal(formatNumberID(12500), '12.500');
    assert.equal(formatPercent(25, 100), '25,0%');
    assert.equal(formatPercent(10, 0), '0,0%');

    const beforeStart = evaluateScheduleStatus({
      electionDate: '2026-12-06',
      electionStartTime: '14:00',
      isManuallyClosed: false,
      now: new Date('2026-12-06T05:59:00Z'), // 13:59 WITA
    });
    assert.equal(beforeStart.is_open, false);
    assert.equal(beforeStart.current_time_wita, '13:59');

    const atStart = evaluateScheduleStatus({
      electionDate: '2026-12-06',
      electionStartTime: '14:00',
      isManuallyClosed: false,
      now: new Date('2026-12-06T06:00:00Z'), // 14:00 WITA
    });
    assert.equal(atStart.is_open, true);
    assert.equal(atStart.current_time_wita, '14:00');

    const manualClosed = evaluateScheduleStatus({
      electionDate: '2026-12-06',
      electionStartTime: '14:00',
      isManuallyClosed: true,
      now: new Date('2026-12-06T07:00:00Z'), // 15:00 WITA
    });
    assert.equal(manualClosed.is_open, false);
  });

  it('TC-UTIL-002: pickLeader menghitung runner-up, vote_margin (<=10 potensi gugatan) & pengecualian 0 suara', () => {
    const makeRow = (ballot: number, verified: number, provisional: number) => ({
      village_id: 'v-1',
      district_id: 'd-1',
      district_name: 'Lingsar',
      village_name: 'Lingsar',
      candidate_id: `c-${ballot}`,
      ballot_number: ballot,
      candidate_name: `Calon ${ballot}`,
      is_active: true,
      verified_votes: verified,
      provisional_votes: provisional,
    });

    const empty = pickLeader([makeRow(1, 0, 0), makeRow(2, 0, 0)], 'total');
    assert.equal(empty.leading_candidate, null);
    assert.equal(empty.runner_up_candidate, null);
    assert.equal(empty.vote_margin, null);

    const tied = pickLeader([makeRow(1, 120, 0), makeRow(2, 120, 0)], 'verified');
    assert.equal(tied.vote_margin, 0);
    assert.equal(tied.is_tie, true);

    const tight = pickLeader([makeRow(1, 100, 25), makeRow(2, 95, 20)], 'total');
    assert.equal(tight.vote_margin, 10);
    assert.equal(tight.is_tie, false);
    assert.equal(tight.runner_up_candidate?.ballot_number, 2);

    const wide = pickLeader([makeRow(1, 200, 0), makeRow(2, 150, 0)], 'verified');
    assert.equal(wide.vote_margin, 50);
  });
});

describe('TC-INT: Live Integration Recap & Verification Services (77 Desa / 706 TPS)', () => {
  it('TC-INT-001: getPublicSummary mengembalikan skala penuh 10 kec, 77 desa, 706 TPS & data simulasi', async () => {
    const recap = new RecapService();
    const summary = await recap.getPublicSummary();

    assert.equal(summary.total_districts, 10);
    assert.equal(summary.total_villages, 77);
    assert.equal(summary.total_tps, 706);
    assert.equal(summary.total_candidates, 300);
    assert.ok(summary.final_valid_villages >= 3, 'Minimal 3 desa VALID terverifikasi dari simulasi');
    assert.ok(summary.provisional_villages >= 3, 'Minimal 3 desa SEMENTARA dari simulasi');
    assert.ok(summary.total_verified_votes > 0);
    assert.ok(summary.total_provisional_votes >= 0);
    assert.equal(summary.total_votes, summary.total_verified_votes + summary.total_provisional_votes);
  });

  it('TC-INT-002: getPublicWinners memisahkan VALID vs SEMENTARA dan mendeteksi seri/imbang', async () => {
    const recap = new RecapService();
    const [validRes, provRes, allRes] = await Promise.all([
      recap.getPublicWinners({ status: 'VALID' }),
      recap.getPublicWinners({ status: 'SEMENTARA' }),
      recap.getPublicWinners({ status: 'ALL' }),
    ]);

    assert.ok(validRes.winners.length >= 3);
    for (const w of validRes.winners) {
      assert.equal(w.data_status, 'VALID');
      assert.equal(w.verified_tps_count, w.tps_count);
      assert.equal(w.total_provisional_votes, 0);
      assert.equal(w.total_votes, w.total_verified_votes);
      assert.ok(w.leading_candidate !== null);
    }

    assert.ok(provRes.winners.length >= 3);
    for (const w of provRes.winners) {
      assert.equal(w.data_status, 'SEMENTARA');
      assert.equal(w.total_votes, w.total_verified_votes + w.total_provisional_votes);
    }

    const tiedVillage = allRes.winners.find((w) => w.is_tie);
    assert.ok(tiedVillage, 'Skenario desa imbang/seri terdeteksi');
  });

  it('TC-INT-003: getVillageRecap memisahkan status TPS dan nol kebocoran C1/path/operator ke publik', async () => {
    const recap = new RecapService();
    const allRes = await recap.getPublicWinners({ status: 'ALL' });

    const validVillage = allRes.winners.find((w) => w.data_status === 'VALID');
    const mixedVillage = allRes.winners.find(
      (w) => w.data_status === 'SEMENTARA' && w.pending_tps_count > 0 && w.draft_tps_count > 0,
    );

    assert.ok(validVillage);
    assert.ok(mixedVillage);

    const validDetail = await recap.getVillageRecap(validVillage.village_id);
    assert.equal(validDetail.ok, true);
    if (validDetail.ok) {
      assert.equal(validDetail.data.totals.total_provisional_votes, 0);
      assert.equal(
        validDetail.data.totals.total_votes,
        validDetail.data.totals.total_verified_votes,
      );
      const serialized = JSON.stringify(validDetail.data);
      assert.equal(serialized.includes('c1_photo_path'), false);
      assert.equal(serialized.includes('c1_signed_url'), false);
      assert.equal(serialized.includes('operator_name_snapshot'), false);
    }

    const mixedDetail = await recap.getVillageRecap(mixedVillage.village_id);
    assert.equal(mixedDetail.ok, true);
    if (mixedDetail.ok) {
      assert.ok(mixedDetail.data.totals.total_provisional_votes > 0);
      assert.equal(
        mixedDetail.data.totals.total_votes,
        mixedDetail.data.totals.total_verified_votes + mixedDetail.data.totals.total_provisional_votes,
      );
      const serialized = JSON.stringify(mixedDetail.data);
      assert.equal(serialized.includes('c1_photo_path'), false);
      assert.equal(serialized.includes('c1_signed_url'), false);
    }
  });

  it('TC-INT-004: VerificationService antrean FIFO terfilter kecamatan, detail C1 Signed URL, & matriks 77 desa', async () => {
    const verification = new VerificationService();
    const globalQueue = await verification.listVerifications({
      status: 'MENUNGGU_VERIFIKASI',
      sort: 'oldest_first',
      page: 1,
      limit: 50,
    });

    assert.ok(globalQueue.items.length >= 2, 'Minimal 2 antrean pending dari data simulasi');
    assert.equal(globalQueue.districts.length, 10);
    assert.equal(globalQueue.meta.pending_count, globalQueue.global_meta.pending_count);

    const firstItem = globalQueue.items[0];
    const filteredQueue = await verification.listVerifications({
      status: 'MENUNGGU_VERIFIKASI',
      sort: 'oldest_first',
      district_id: firstItem.district_id,
      page: 1,
      limit: 50,
    });

    assert.ok(filteredQueue.items.length >= 1);
    for (const item of filteredQueue.items) {
      assert.equal(item.district_id, firstItem.district_id);
    }
    assert.equal(filteredQueue.global_meta.pending_count, globalQueue.global_meta.pending_count);

    const detail = await verification.getSubmissionDetail(
      firstItem.submission_id,
      firstItem.district_id,
    );
    assert.equal(detail.ok, true);
    if (detail.ok) {
      const payload = detail.data as {
        submission: { c1_signed_url: string | null };
        next_submission_id: string | null;
      };
      assert.ok(payload.submission.c1_signed_url?.startsWith('https://'));
      if (filteredQueue.items.length > 1) {
        assert.ok(payload.next_submission_id !== null);
      }
    }

    const matrix = await verification.getMonitoringVillages({ category: 'ALL' });
    assert.equal(matrix.counts.all, 77);
    assert.equal(matrix.totals.total_tps, 706);
    assert.ok(matrix.counts.all_verified >= 3);
    assert.ok(matrix.counts.needs_verification >= 1);
  });
});
