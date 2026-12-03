import { z } from 'zod';
import { pinSchema } from '@/shared/utils/validators';

export const AdminLoginSchema = z
  .object({
    email: z.string().trim().email('Format email tidak valid'),
    password: z.string().min(6, 'Password minimal 6 karakter').max(128),
  })
  .strict();

export type AdminLoginDTO = z.infer<typeof AdminLoginSchema>;

const OperatorPasswordLoginSchema = z
  .object({
    mode: z.literal('PASSWORD'),
    username: z.string().trim().min(3, 'Username minimal 3 karakter').max(60),
    password: z.string().min(6, 'Password minimal 6 karakter').max(128),
  })
  .strict();

const OperatorPinLoginSchema = z
  .object({
    mode: z.literal('PIN'),
    operator_code: z.string().trim().min(2, 'Kode operator wajib diisi').max(30),
    pin: pinSchema,
  })
  .strict();

const OperatorMagicLinkLoginSchema = z
  .object({
    mode: z.literal('MAGIC_LINK'),
    token: z.string().trim().min(16, 'Token akses tidak valid').max(256),
  })
  .strict();

export const OperatorLoginSchema = z.discriminatedUnion('mode', [
  OperatorPasswordLoginSchema,
  OperatorPinLoginSchema,
  OperatorMagicLinkLoginSchema,
]);

export type OperatorLoginDTO = z.infer<typeof OperatorLoginSchema>;
