import { z } from 'zod';
import { tpsNumberSchema, uuidSchema, votesSchema } from '@/shared/utils/validators';

const coercedTpsNumberSchema = z.coerce
  .number()
  .int('Nomor TPS harus berupa bilangan bulat')
  .min(1, 'Nomor TPS minimal 1')
  .max(20, 'Nomor TPS maksimal 20');

export const GetTpsQuerySchema = z
  .object({
    village_id: uuidSchema,
    tps_number: coercedTpsNumberSchema,
  })
  .strict();

export const VoteEntryInputSchema = z
  .object({
    candidate_id: uuidSchema,
    votes: votesSchema,
  })
  .strict();

export const UpsertDraftSchema = z
  .object({
    village_id: uuidSchema,
    tps_number: tpsNumberSchema,
    entries: z
      .array(VoteEntryInputSchema)
      .min(1, 'Daftar suara calon tidak boleh kosong')
      .max(50, 'Jumlah entri calon melebihi batas'),
  })
  .strict()
  .refine(
    (data) => {
      const seen = new Set<string>();
      for (const entry of data.entries) {
        if (seen.has(entry.candidate_id)) return false;
        seen.add(entry.candidate_id);
      }
      return true;
    },
    {
      message: 'Terdapat duplikasi candidate_id dalam daftar suara.',
      path: ['entries'],
    },
  );

export const UploadC1FieldsSchema = z
  .object({
    village_id: uuidSchema,
    tps_number: coercedTpsNumberSchema,
  })
  .strict();

export const SubmitTpsSchema = z
  .object({
    village_id: uuidSchema,
    tps_number: tpsNumberSchema,
    confirm_final: z
      .boolean()
      .refine((v) => v === true, 'Konfirmasi final wajib disetujui sebelum submit.'),
  })
  .strict();

export type GetTpsQueryDTO = z.infer<typeof GetTpsQuerySchema>;
export type VoteEntryInputDTO = z.infer<typeof VoteEntryInputSchema>;
export type UpsertDraftDTO = z.infer<typeof UpsertDraftSchema>;
export type UploadC1FieldsDTO = z.infer<typeof UploadC1FieldsSchema>;
export type SubmitTpsDTO = z.infer<typeof SubmitTpsSchema>;
