import type { ScheduleStatus } from '@/shared/types/api';
import {
  formatShortDateID,
  getCurrentTimeWita,
  getTodayDateWita,
} from '@/shared/utils/formatters';

export const DEFAULT_ELECTION_START_TIME = '14:00';

/** Menormalisasi format waktu ke HH:MM (24-jam) dengan fallback 14:00 WITA. */
export function normalizeTimeHm(value: string | null | undefined): string {
  if (!value) return DEFAULT_ELECTION_START_TIME;
  const trimmed = value.trim();
  const match = /^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/.exec(trimmed);
  if (!match) return DEFAULT_ELECTION_START_TIME;
  return `${match[1]}:${match[2]}`;
}

/** Mengevaluasi apakah jendela penginputan Operator terbuka berdasarkan tanggal & jam WITA. */
export function evaluateScheduleStatus(params: {
  electionDate: string | null | undefined;
  electionStartTime?: string | null;
  isManuallyClosed: boolean;
  now?: Date;
}): ScheduleStatus {
  const now = params.now ?? new Date();
  const todayWita = getTodayDateWita(now);
  const currentTimeWita = getCurrentTimeWita(now);
  const electionDate = params.electionDate ?? null;
  const electionStartTime = normalizeTimeHm(params.electionStartTime);

  let isOpen = true;
  let reason: string | undefined;

  if (params.isManuallyClosed) {
    isOpen = false;
    reason = 'Masa penginputan telah ditutup oleh Admin.';
  } else if (!electionDate) {
    isOpen = false;
    reason = 'Tanggal & jam pelaksanaan Pilkades belum ditetapkan oleh Admin.';
  } else if (electionDate !== todayWita) {
    isOpen = false;
    reason = `Penginputan hanya dibuka pada ${formatShortDateID(electionDate)} mulai pukul ${electionStartTime} WITA.`;
  } else if (currentTimeWita < electionStartTime) {
    isOpen = false;
    reason = `Penghitungan suara dijadwalkan mulai pukul ${electionStartTime} WITA (saat ini ${currentTimeWita} WITA).`;
  }

  return {
    is_open: isOpen,
    election_date: electionDate,
    election_start_time: electionStartTime,
    is_manually_closed: params.isManuallyClosed,
    today_wita: todayWita,
    current_time_wita: currentTimeWita,
    reason,
  };
}
