import { SignJWT, jwtVerify } from 'jose';
import type { NextResponse } from 'next/server';

export const OPERATOR_SESSION_COOKIE = 'pilkades_op_session';
export const OPERATOR_SESSION_TTL_SECONDS = 12 * 60 * 60;

export interface OperatorSessionPayload {
  sub: string;
  name: string;
  vid: string | null;
  tps: number | null;
  tv: number;
  sid?: string;
}

function getSecretKey(): Uint8Array {
  const secret = process.env.OPERATOR_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('OPERATOR_SESSION_SECRET belum dikonfigurasi dengan panjang minimal 32 karakter.');
  }
  return new TextEncoder().encode(secret);
}

export async function signOperatorSession(payload: OperatorSessionPayload): Promise<string> {
  return new SignJWT({
    name: payload.name,
    vid: payload.vid,
    tps: payload.tps,
    tv: payload.tv,
    ...(payload.sid ? { sid: payload.sid } : {}),
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${OPERATOR_SESSION_TTL_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifyOperatorSessionToken(
  token: string,
): Promise<OperatorSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ['HS256'],
    });
    if (
      typeof payload.sub !== 'string' ||
      typeof payload.name !== 'string' ||
      typeof payload.tv !== 'number'
    ) {
      return null;
    }
    const vid = typeof payload.vid === 'string' ? payload.vid : null;
    const tps = typeof payload.tps === 'number' ? payload.tps : null;
    const sid = typeof payload.sid === 'string' ? payload.sid : undefined;
    return {
      sub: payload.sub,
      name: payload.name,
      vid,
      tps,
      tv: payload.tv,
      sid,
    };
  } catch {
    return null;
  }
}

export function setOperatorSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set({
    name: OPERATOR_SESSION_COOKIE,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: OPERATOR_SESSION_TTL_SECONDS,
  });
}

export function clearOperatorSessionCookie(response: NextResponse): void {
  response.cookies.set({
    name: OPERATOR_SESSION_COOKIE,
    value: '',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}
