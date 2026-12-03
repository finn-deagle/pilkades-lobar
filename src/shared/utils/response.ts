import { NextResponse } from 'next/server';
import type { ApiErrorCode, ApiErrorResponse, ApiSuccessResponse } from '@/shared/types/api';

export function jsonSuccess<T>(data: T, message = 'Operasi berhasil', status = 200) {
  const body: ApiSuccessResponse<T> = {
    success: true,
    data,
    message,
  };
  return NextResponse.json(body, { status });
}

export function jsonError(
  code: ApiErrorCode,
  message: string,
  status: number,
  details: unknown[] = [],
) {
  const body: ApiErrorResponse = {
    success: false,
    error: {
      code,
      message,
      details,
    },
  };
  return NextResponse.json(body, { status });
}
