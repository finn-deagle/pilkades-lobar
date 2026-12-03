import { requireOperatorSession } from '@/lib/auth/guards';
import { extractClientIp } from '@/modules/audit/audit.service';
import { UploadC1FieldsSchema } from '@/modules/tally/tally.dto';
import { TallyService } from '@/modules/tally/tally.service';
import { MAX_C1_FILE_SIZE_BYTES } from '@/shared/utils/magic-bytes';
import { jsonError, jsonSuccess } from '@/shared/utils/response';

export async function POST(request: Request) {
  try {
    const auth = await requireOperatorSession({ requireOpenSchedule: true });
    if (!auth.ok) return auth.response;

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return jsonError(
        'VALIDATION_ERROR',
        'Body request wajib menggunakan format multipart/form-data.',
        400,
      );
    }

    const rawFile = formData.get('file');
    if (!(rawFile instanceof File)) {
      return jsonError('VALIDATION_ERROR', 'File foto Form C1 wajib dilampirkan.', 400);
    }

    const parsedFields = UploadC1FieldsSchema.safeParse({
      village_id: formData.get('village_id'),
      tps_number: formData.get('tps_number'),
    });

    if (!parsedFields.success) {
      return jsonError(
        'VALIDATION_ERROR',
        parsedFields.error.issues[0]?.message ?? 'Parameter unggah Form C1 tidak valid.',
        400,
        parsedFields.error.issues,
      );
    }

    if (rawFile.size <= 0) {
      return jsonError('VALIDATION_ERROR', 'File foto Form C1 tidak boleh kosong.', 400);
    }

    if (rawFile.size > MAX_C1_FILE_SIZE_BYTES) {
      return jsonError('VALIDATION_ERROR', 'Ukuran file foto Form C1 maksimal 5 MB.', 400);
    }

    const bytes = new Uint8Array(await rawFile.arrayBuffer());
    const service = new TallyService();
    const result = await service.uploadC1Photo(
      {
        villageId: parsedFields.data.village_id,
        tpsNumber: parsedFields.data.tps_number,
        bytes,
      },
      auth.operator,
      extractClientIp(request),
    );

    if (!result.ok) {
      return jsonError(result.code, result.message, result.status);
    }

    return jsonSuccess(result.data, 'Foto bukti Form C1 berhasil diunggah.');
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal mengunggah foto bukti Form C1.', 500);
  }
}
