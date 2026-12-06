export const DRAFT_WINDOW_MS = 60 * 1000; // 1 menit
export const DRAFT_SOFT_LIMIT = 15; // >15x/menit -> 429 RATE_LIMITED
export const DRAFT_HARD_AUTOLOCK_LIMIT = 30; // >30x/menit -> Auto-Lock akun

export const C1_WINDOW_MS = 10 * 60 * 1000; // 10 menit
export const C1_SOFT_LIMIT = 5; // >=5 percobaan dalam 10 menit -> 429 RATE_LIMITED
export const C1_HARD_AUTOLOCK_LIMIT = 12; // >=12 percobaan dalam 10 menit -> Auto-Lock akun

export type SpamCheckOutcome = 'ALLOW' | 'RATE_LIMITED' | 'AUTO_LOCK';

/** Mengevaluasi apakah frekuensi aksi Operator normal, kena rate limit (429), atau wajib Auto-Lock. */
export function evaluateSpamThreshold(
  recentCount: number,
  softLimit: number,
  hardAutoLockLimit: number,
): SpamCheckOutcome {
  if (recentCount >= hardAutoLockLimit) return 'AUTO_LOCK';
  if (recentCount >= softLimit) return 'RATE_LIMITED';
  return 'ALLOW';
}
