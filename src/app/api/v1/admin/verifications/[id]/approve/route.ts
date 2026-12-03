import { requireAdminSession } from '@/lib/auth/guards';
import { extractClientIp } from '@/modules/audit/audit.service';
import { ApproveSubmissionSchema } from '@/modules/verification/verification.dto';
import { VerificationService } from '@/modules/verification/verification.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';
import { uuidSchema } from '@/shared/utils/validators';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    if (!uuidSchema.safeParse(id).success) {
      return jsonError('VALIDATION_ERROR', 'ID pengajuan TPS tidak valid.', 400);
    }

    const rawText = await request.text();
    let body: unknown = {};
    if (rawText.trim().length > 0) {
      try {
        body = JSON.parse(rawText);
      } catch {
        return jsonError('VALIDATION_ERROR', 'Format JSON tidak valid.', 400);
      }
    }

    const parsed = ApproveSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        'VALIDATION_ERROR',
        parsed.error.issues[0]?.message ?? 'Input persetujuan verifikasi tidak valid.',
        400,
        parsed.error.issues,
      );
    }

    const service = new VerificationService();
    const result = await service.approveSubmission(
      id,
      parsed.data,
      auth.admin,
      extractClientIp(request),
    );
    if (!result.ok) {
      return jsonError(result.code, result.message, result.status);
    }

    return jsonSuccess(result.data, 'Data TPS berhasil diverifikasi dan disetujui.');
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal menyetujui verifikasi TPS.', 500);
  }
}
