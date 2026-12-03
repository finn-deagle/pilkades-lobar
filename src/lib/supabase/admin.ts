import { createClient } from '@supabase/supabase-js';

/**
 * Server-only Supabase client dengan Service Role Key.
 * DILARANG KERAS mengimpor modul ini dari komponen bertanda 'use client'.
 */
export function createAdminClient() {
  if (typeof window !== 'undefined') {
    throw new Error('createAdminClient hanya boleh dipanggil di sisi server.');
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error('Variabel lingkungan Supabase server belum dikonfigurasi.');
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
