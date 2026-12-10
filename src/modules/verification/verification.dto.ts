import { z } from 'zod';
import { uuidSchema, votesSchema } from '@/shared/utils/validators';

export const VerificationStatusFilterSchema = z
  .enum(['MENUNGGU_VERIFIKASI', 'TERVERIFIKASI', 'DRAFT', 'ALL'])
  .default('MENUNGGU_VERIFIKASI');

export const VerificationSortSchema = z
  .enum(['oldest_first', 'newest_first'])
  .default('oldest_first');

export const ListVerificationsQuerySchema = z
  .object({
    status: VerificationStatusFilterSchema,
    sort: VerificationSortSchema,
    district_id: uuidSchema.optional(),
    village_id: uuidSchema.optional(),
    page: z.coerce
      .number()
      .int('Halaman harus bilangan bulat')
      .min(1, 'Halaman minimal 1')
      .default(1),
    limit: z.coerce
      .number()
      .int('Limit harus bilangan bulat')
      .min(1, 'Limit minimal 1')
      .max(100, 'Limit maksimal 100')
      .default(25),
  })
  .strict();

export const ApproveSubmissionSchema = z
  .object({
    admin_notes: z
      .string()
      .trim()
      .max(500, 'Catatan Admin maksimal 500 karakter')
      .optional()
      .nullable(),
    district_id: uuidSchema.optional().nullable(),
  })
  .strict();

export const CorrectVoteEntrySchema = z
  .object({
    candidate_id: uuidSchema,
    votes: votesSchema,
  })
  .strict();

export const CorrectSubmissionSchema = z
  .object({
    entries: z
      .array(CorrectVoteEntrySchema)
      .min(1, 'Daftar koreksi suara tidak boleh kosong')
      .max(50, 'Jumlah entri calon melebihi batas')
      .optional(),
    admin_notes: z
      .string()
      .trim()
      .max(500, 'Catatan Admin maksimal 500 karakter')
      .optional()
      .nullable(),
    approve_immediately: z.boolean().default(false),
    district_id: uuidSchema.optional().nullable(),
  })
  .strict()
  .refine(
    (data) => {
      if (!data.entries) return true;
      const seen = new Set<string>();
      for (const entry of data.entries) {
        if (seen.has(entry.candidate_id)) return false;
        seen.add(entry.candidate_id);
      }
      return true;
    },
    {
      message: 'Terdapat duplikasi candidate_id dalam daftar koreksi suara.',
      path: ['entries'],
    },
  );

export const MonitoringCategorySchema = z
  .enum(['ALL', 'NEEDS_VERIFICATION', 'HAS_DRAFT', 'HAS_EMPTY_TPS', 'NOT_STARTED', 'ALL_VERIFIED'])
  .default('ALL');

export const MonitoringVillagesQuerySchema = z
  .object({
    category: MonitoringCategorySchema,
    district_id: uuidSchema.optional(),
    search: z.string().trim().max(100, 'Kata kunci pencarian maksimal 100 karakter').optional(),
  })
  .strict();

export const ReopenSubmissionSchema = z
  .object({
    admin_notes: z
      .string()
      .trim()
      .min(5, 'Alasan pengembalian ke draft minimal 5 karakter')
      .max(500, 'Catatan Admin maksimal 500 karakter'),
    district_id: uuidSchema.optional().nullable(),
  })
  .strict();

export type VerificationStatusFilter = z.infer<typeof VerificationStatusFilterSchema>;
export type VerificationSortOption = z.infer<typeof VerificationSortSchema>;
export type ListVerificationsQueryDTO = z.infer<typeof ListVerificationsQuerySchema>;
export type ApproveSubmissionDTO = z.infer<typeof ApproveSubmissionSchema>;
export type ReopenSubmissionDTO = z.infer<typeof ReopenSubmissionSchema>;
export type CorrectVoteEntryDTO = z.infer<typeof CorrectVoteEntrySchema>;
export type CorrectSubmissionDTO = z.infer<typeof CorrectSubmissionSchema>;
export type MonitoringCategory = z.infer<typeof MonitoringCategorySchema>;
export type MonitoringVillagesQueryDTO = z.infer<typeof MonitoringVillagesQuerySchema>;
