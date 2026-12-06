export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'C1_PHOTO_REQUIRED'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'INVALID_AUTH_MODE'
  | 'SESSION_ALREADY_ACTIVE'
  | 'SCHEDULE_LOCKED'
  | 'TPS_ALREADY_SUBMITTED'
  | 'DUPLICATE_RESOURCE'
  | 'ACCOUNT_LOCKED'
  | 'RATE_LIMITED'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'INTERNAL_ERROR';

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  message: string;
}

export interface ApiErrorDetail {
  path?: (string | number)[];
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: ApiErrorCode;
    message: string;
    details: ApiErrorDetail[] | unknown[];
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export type TpsStatus =
  | 'BELUM_DIISI'
  | 'DRAFT'
  | 'MENUNGGU_VERIFIKASI'
  | 'TERVERIFIKASI';

export type OperatorAuthMode = 'PASSWORD' | 'PIN' | 'MAGIC_LINK' | 'ALL';

export interface ScheduleStatus {
  is_open: boolean;
  election_date: string | null;
  election_start_time: string;
  is_manually_closed: boolean;
  today_wita: string;
  current_time_wita: string;
  reason?: string;
}
