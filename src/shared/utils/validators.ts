import { z } from 'zod';

export const uuidSchema = z.string().uuid('Format ID tidak valid');

export const tpsNumberSchema = z
  .number()
  .int('Nomor TPS harus berupa bilangan bulat')
  .min(1, 'Nomor TPS minimal 1')
  .max(20, 'Nomor TPS maksimal 20');

export const votesSchema = z
  .number()
  .int('Jumlah suara harus bilangan bulat')
  .min(0, 'Jumlah suara tidak boleh negatif')
  .max(100000, 'Jumlah suara melebihi batas wajar');

export const dateYmdSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal wajib YYYY-MM-DD');

export const timeHmSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Format jam wajib HH:MM (00:00 - 23:59)');

export const pinSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, 'PIN wajib terdiri dari 6 digit angka');
