import { SignJWT, jwtVerify } from 'jose';
import type { NextResponse } from 'next/server';

export const LEADER_SESSION_COOKIE = 'pilkades_leader_session';
export const LEADER_SESSION_TTL_SECONDS = 24 * 60 * 60;

export interface LeaderSessionPayload {
  role: 'LEADER';
  tv: number;
}

function getSecretKey(): Uint8Array {
  const secret = process.env.LEADER_SESSION_SECRET ?? process.env.OPERATOR_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('OPERATOR_SESSION_SECRET belum dikonfigurasi dengan panjang minimal 32 karakter.');
  }
  return new TextEncoder().encode(secret);
}

export async function signLeaderSession(payload: LeaderSessionPayload): Promise<string> {
  return new SignJWT({
    role: payload.role,
    tv: payload.tv,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject('leader-portal')
    .setIssuedAt()
    .setExpirationTime(`${LEADER_SESSION_TTL_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifyLeaderSessionToken(
  token: string,
): Promise<LeaderSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ['HS256'],
    });
    if (payload.role !== 'LEADER' || typeof payload.tv !== 'number') {
      return null;
    }
    return {
      role: 'LEADER',
      tv: payload.tv,
    };
  } catch {
    return null;
  }
}

export function setLeaderSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set({
    name: LEADER_SESSION_COOKIE,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: LEADER_SESSION_TTL_SECONDS,
  });
}

export function clearLeaderSessionCookie(response: NextResponse): void {
  response.cookies.set({
    name: LEADER_SESSION_COOKIE,
    value: '',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}
