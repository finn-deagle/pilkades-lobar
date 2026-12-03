import type { ApiErrorCode, ApiResponse } from '@/shared/types/api';

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly details: unknown[];

  constructor(
    message: string,
    status: number,
    code: ApiErrorCode = 'INTERNAL_ERROR',
    details: unknown[] = [],
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function parseEnvelope<T>(res: Response): Promise<T> {
  let payload: ApiResponse<T> | null = null;
  try {
    payload = (await res.json()) as ApiResponse<T>;
  } catch {
    throw new ApiClientError('Respon server tidak valid', res.status, 'INTERNAL_ERROR');
  }

  if (!res.ok || !payload.success) {
    const err = !payload.success ? payload.error : null;
    throw new ApiClientError(
      err?.message ?? 'Permintaan gagal diproses',
      res.status,
      err?.code ?? 'INTERNAL_ERROR',
      err?.details ?? [],
    );
  }

  return payload.data;
}

export async function requestJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  return parseEnvelope<T>(res);
}

export async function uploadFormData<T>(
  url: string,
  formData: FormData,
  method: 'POST' | 'PATCH' = 'POST',
): Promise<T> {
  const res = await fetch(url, {
    method,
    body: formData,
    credentials: 'include',
  });

  return parseEnvelope<T>(res);
}

export const apiClient = {
  get: <T>(url: string, init?: RequestInit) => requestJson<T>(url, { ...init, method: 'GET' }),
  post: <T>(url: string, body?: unknown, init?: RequestInit) =>
    requestJson<T>(url, {
      ...init,
      method: 'POST',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  put: <T>(url: string, body?: unknown, init?: RequestInit) =>
    requestJson<T>(url, {
      ...init,
      method: 'PUT',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  patch: <T>(url: string, body?: unknown, init?: RequestInit) =>
    requestJson<T>(url, {
      ...init,
      method: 'PATCH',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  delete: <T>(url: string, init?: RequestInit) =>
    requestJson<T>(url, { ...init, method: 'DELETE' }),
  upload: uploadFormData,
};
