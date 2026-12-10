import { z } from 'zod';
import { pinSchema, uuidSchema } from '@/shared/utils/validators';

export const CreateOperatorSchema = z
  .object({
    full_name: z.string().trim().min(2, 'Nama operator minimal 2 karakter').max(150),
    village_id: uuidSchema.nullable().optional(),
    assigned_village_ids: z.array(uuidSchema).max(77).optional(),
    tps_number: z
      .number()
      .int('Nomor TPS harus bilangan bulat')
      .min(1, 'Nomor TPS minimal 1')
      .max(20, 'Nomor TPS maksimal 20')
      .nullable()
      .optional(),
    username: z
      .string()
      .trim()
      .min(3, 'Username minimal 3 karakter')
      .max(60)
      .regex(/^[a-zA-Z0-9._-]+$/, 'Username hanya boleh huruf, angka, titik, garis bawah, atau hubung')
      .nullable()
      .optional(),
    password: z.string().min(6, 'Password minimal 6 karakter').max(128).nullable().optional(),
    operator_code: z
      .string()
      .trim()
      .min(2, 'Kode operator minimal 2 karakter')
      .max(30)
      .regex(/^[a-zA-Z0-9_-]+$/, 'Kode operator hanya boleh huruf, angka, _ atau -')
      .nullable()
      .optional(),
    pin: pinSchema.nullable().optional(),
    generate_magic_link: z.boolean().optional(),
    is_active: z.boolean().optional(),
  })
  .strict()
  .refine(
    (v) =>
      !(v.assigned_village_ids && v.assigned_village_ids.length > 0 && v.tps_number !== null && v.tps_number !== undefined),
    { message: 'Operator multi-desa tidak dapat dikunci ke satu nomor TPS.' },
  )
  .refine(
    (v) => v.tps_number === null || v.tps_number === undefined || Boolean(v.village_id),
    { message: 'Jika Nomor TPS dipilih, Desa wajib dipilih terlebih dahulu.' },
  )
  .refine(
    (v) => Boolean(v.username) === Boolean(v.password),
    { message: 'Username dan Password harus diisi berpasangan jika mode Password digunakan.' },
  )
  .refine(
    (v) => Boolean(v.operator_code) === Boolean(v.pin),
    { message: 'Kode Operator dan PIN 6 digit harus diisi berpasangan jika mode PIN digunakan.' },
  );

export type CreateOperatorDTO = z.infer<typeof CreateOperatorSchema>;

export const UpdateOperatorSchema = z
  .object({
    full_name: z.string().trim().min(2, 'Nama operator minimal 2 karakter').max(150).optional(),
    village_id: uuidSchema.nullable().optional(),
    assigned_village_ids: z.array(uuidSchema).max(77).optional(),
    tps_number: z
      .number()
      .int('Nomor TPS harus bilangan bulat')
      .min(1, 'Nomor TPS minimal 1')
      .max(20, 'Nomor TPS maksimal 20')
      .nullable()
      .optional(),
    username: z
      .string()
      .trim()
      .min(3, 'Username minimal 3 karakter')
      .max(60)
      .regex(/^[a-zA-Z0-9._-]+$/, 'Username hanya boleh huruf, angka, titik, garis bawah, atau hubung')
      .nullable()
      .optional(),
    operator_code: z
      .string()
      .trim()
      .min(2, 'Kode operator minimal 2 karakter')
      .max(30)
      .regex(/^[a-zA-Z0-9_-]+$/, 'Kode operator hanya boleh huruf, angka, _ atau -')
      .nullable()
      .optional(),
    is_active: z.boolean().optional(),
    unlock_account: z.boolean().optional(),
  })
  .strict()
  .refine(
    (v) =>
      v.full_name !== undefined ||
      v.village_id !== undefined ||
      v.assigned_village_ids !== undefined ||
      v.tps_number !== undefined ||
      v.username !== undefined ||
      v.operator_code !== undefined ||
      v.is_active !== undefined ||
      v.unlock_account !== undefined,
    { message: 'Minimal satu kolom operator wajib diisi untuk diperbarui.' },
  );

export type UpdateOperatorDTO = z.infer<typeof UpdateOperatorSchema>;

export const RotateCredentialsSchema = z
  .object({
    new_password: z.string().min(6, 'Password baru minimal 6 karakter').max(128).optional(),
    new_pin: pinSchema.optional(),
    rotate_magic_link: z.boolean().optional(),
    revoke_sessions: z.boolean().optional(),
  })
  .strict()
  .refine(
    (v) =>
      v.new_password !== undefined ||
      v.new_pin !== undefined ||
      v.rotate_magic_link === true ||
      v.revoke_sessions === true,
    { message: 'Pilih minimal satu kredensial untuk dirotasi atau cabut sesi.' },
  );

export type RotateCredentialsDTO = z.infer<typeof RotateCredentialsSchema>;

export const GenerateVillageOperatorsSchema = z
  .object({
    village_id: uuidSchema,
  })
  .strict();

export type GenerateVillageOperatorsDTO = z.infer<typeof GenerateVillageOperatorsSchema>;
