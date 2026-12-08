import { z } from 'zod';
import { setLeaderSessionCookie } from '@/lib/auth/leader-session';
import { extractClientIp } from '@/modules/audit/audit.service';
import { loginLeader } from '@/modules/auth/auth.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';

const LeaderLoginSchema = z
  .object({
    token: z.string().trim().min(16, 'Token tautan Pimpinan tidak valid.'),
  })
  .strict();

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json().catch(() => null);
    const parsed = LeaderLoginSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        'VALIDATION_ERROR',
        parsed.error.issues[0]?.message ?? 'Token Pimpinan tidak valid.',
        400,
      );
    }

    const result = await loginLeader(parsed.data.token, extractClientIp(request));
    if (!result.ok) {
      return jsonError(result.code, result.message, result.status);
    }

    const response = jsonSuccess({ role: 'LEADER' }, 'Login portal Pimpinan berhasil.');
    setLeaderSessionCookie(response, result.data.token);
    return response;
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal memproses login portal Pimpinan.', 500);
  }
}
