import { requireAdminSession } from '@/lib/auth/guards';
import { extractClientIp } from '@/modules/audit/audit.service';
import { CorrectSubmissionSchema } from '@/modules/verification/verification.dto';
import { VerificationService } from '@/modules/verification/verification.service';
import { MAX_C1_FILE_SIZE_BYTES } from '@/shared/utils/magic-bytes';
import { jsonError, jsonSuccess } from '@/shared/utils/response';
import { uuidSchema } from '@/shared/utils/validators';

export async function PATCH(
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

    const contentType = request.headers.get('content-type')?.toLowerCase() ?? '';
    let rawPayload: Record<string, unknown> = {};
    let fileBytes: Uint8Array | null = null;

    if (contentType.includes('multipart/form-data')) {
      let formData: FormData;
      try {
        formData = await request.formData();
      } catch {
        return jsonError(
          'VALIDATION_ERROR',
          'Body request multipart/form-data tidak valid.',
          400,
        );
      }

      const rawEntries = formData.get('entries');
      if (typeof rawEntries === 'string' && rawEntries.trim().length > 0) {
        try {
          rawPayload.entries = JSON.parse(rawEntries);
        } catch {
          return jsonError(
            'VALIDATION_ERROR',
            'Format JSON daftar suara (entries) tidak valid.',
            400,
          );
        }
      }

      const rawNotes = formData.get('admin_notes');
      if (typeof rawNotes === 'string') {
        rawPayload.admin_notes = rawNotes;
      }

      const rawApprove = formData.get('approve_immediately');
      if (typeof rawApprove === 'string') {
        rawPayload.approve_immediately = rawApprove === 'true';
      }

      const rawDistrictId = formData.get('district_id');
      if (typeof rawDistrictId === 'string' && rawDistrictId.trim().length > 0) {
        rawPayload.district_id = rawDistrictId.trim();
      }

      const rawFile = formData.get('file');
      if (rawFile !== null) {
        if (!(rawFile instanceof File)) {
          return jsonError('VALIDATION_ERROR', 'Field file foto C1 tidak valid.', 400);
        }
        if (rawFile.size <= 0) {
          return jsonError('VALIDATION_ERROR', 'File foto Form C1 tidak boleh kosong.', 400);
        }
        if (rawFile.size > MAX_C1_FILE_SIZE_BYTES) {
          return jsonError('VALIDATION_ERROR', 'Ukuran file foto Form C1 maksimal 5 MB.', 400);
        }
        fileBytes = new Uint8Array(await rawFile.arrayBuffer());
      }
    } else {
      const jsonBody: unknown = await request.json().catch(() => null);
      if (!jsonBody || typeof jsonBody !== 'object' || Array.isArray(jsonBody)) {
        return jsonError('VALIDATION_ERROR', 'Body request JSON tidak valid.', 400);
      }
      rawPayload = jsonBody as Record<string, unknown>;
    }

    const parsed = CorrectSubmissionSchema.safeParse(rawPayload);
    if (!parsed.success) {
      return jsonError(
        'VALIDATION_ERROR',
        parsed.error.issues[0]?.message ?? 'Input koreksi verifikasi tidak valid.',
        400,
        parsed.error.issues,
      );
    }

    const service = new VerificationService();
    const result = await service.correctSubmission(
      id,
      parsed.data,
      fileBytes,
      auth.admin,
      extractClientIp(request),
    );
    if (!result.ok) {
      return jsonError(result.code, result.message, result.status);
    }

    return jsonSuccess(
      result.data,
      parsed.data.approve_immediately
        ? 'Koreksi data TPS berhasil disimpan dan langsung diverifikasi.'
        : 'Koreksi data TPS berhasil disimpan.',
    );
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal menyimpan koreksi verifikasi TPS.', 500);
  }
}
