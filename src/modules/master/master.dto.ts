import { z } from 'zod';
import { uuidSchema } from '@/shared/utils/validators';

export const CreateVillageSchema = z
  .object({
    district_id: uuidSchema,
    name: z.string().trim().min(2, 'Nama desa minimal 2 karakter').max(120),
    tps_count: z
      .number()
      .int('Jumlah TPS harus bilangan bulat')
      .min(1, 'Jumlah TPS minimal 1')
      .max(20, 'Jumlah TPS maksimal 20'),
  })
  .strict();

export type CreateVillageDTO = z.infer<typeof CreateVillageSchema>;

export const UpdateVillageSchema = z
  .object({
    name: z.string().trim().min(2, 'Nama desa minimal 2 karakter').max(120).optional(),
    tps_count: z
      .number()
      .int('Jumlah TPS harus bilangan bulat')
      .min(1, 'Jumlah TPS minimal 1')
      .max(20, 'Jumlah TPS maksimal 20')
      .optional(),
  })
  .strict()
  .refine((v) => v.name !== undefined || v.tps_count !== undefined, {
    message: 'Minimal satu kolom desa wajib diisi untuk diperbarui.',
  });

export type UpdateVillageDTO = z.infer<typeof UpdateVillageSchema>;

export const CreateCandidateSchema = z
  .object({
    village_id: uuidSchema,
    ballot_number: z
      .number()
      .int('Nomor urut harus bilangan bulat')
      .min(1, 'Nomor urut minimal 1')
      .max(50, 'Nomor urut maksimal 50'),
    full_name: z.string().trim().min(2, 'Nama calon minimal 2 karakter').max(150),
    is_active: z.boolean().optional(),
  })
  .strict();

export type CreateCandidateDTO = z.infer<typeof CreateCandidateSchema>;

export const UpdateCandidateSchema = z
  .object({
    ballot_number: z
      .number()
      .int('Nomor urut harus bilangan bulat')
      .min(1, 'Nomor urut minimal 1')
      .max(50, 'Nomor urut maksimal 50')
      .optional(),
    full_name: z.string().trim().min(2, 'Nama calon minimal 2 karakter').max(150).optional(),
    is_active: z.boolean().optional(),
  })
  .strict()
  .refine(
    (v) =>
      v.ballot_number !== undefined ||
      v.full_name !== undefined ||
      v.is_active !== undefined,
    { message: 'Minimal satu kolom calon wajib diisi untuk diperbarui.' },
  );

export type UpdateCandidateDTO = z.infer<typeof UpdateCandidateSchema>;
