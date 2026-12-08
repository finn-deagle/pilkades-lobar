import { z } from 'zod';
import { dateYmdSchema, timeHmSchema } from '@/shared/utils/validators';

export const OperatorAuthModeSchema = z.enum(['PASSWORD', 'PIN', 'MAGIC_LINK', 'ALL']);

export const UpdateSettingsSchema = z
  .object({
    election_date: dateYmdSchema.nullable().optional(),
    election_start_time: timeHmSchema.optional(),
    operator_auth_mode: OperatorAuthModeSchema.optional(),
    is_manually_closed: z.boolean().optional(),
    is_public_recap_enabled: z.boolean().optional(),
  })
  .strict()
  .refine(
    (val) =>
      val.election_date !== undefined ||
      val.election_start_time !== undefined ||
      val.operator_auth_mode !== undefined ||
      val.is_manually_closed !== undefined ||
      val.is_public_recap_enabled !== undefined,
    { message: 'Minimal satu pengaturan wajib dikirim untuk diperbarui.' },
  );

export type UpdateSettingsDTO = z.infer<typeof UpdateSettingsSchema>;

export const CloseElectionSchema = z
  .object({
    confirm: z.literal(true),
    reason: z.string().trim().max(250, 'Alasan penutupan maksimal 250 karakter').optional(),
  })
  .strict();

export type CloseElectionDTO = z.infer<typeof CloseElectionSchema>;
