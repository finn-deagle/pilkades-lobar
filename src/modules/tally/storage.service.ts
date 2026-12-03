import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { createAdminClient } from '@/lib/supabase/admin';
import type { ApiErrorCode } from '@/shared/types/api';
import {
  detectImageFromMagicBytes,
  MAX_C1_FILE_SIZE_BYTES,
  type DetectedImageType,
} from '@/shared/utils/magic-bytes';

export const C1_BUCKET = 'c1-evidences';
export const C1_SIGNED_URL_TTL_SECONDS = 300;
export const MAX_C1_DIMENSION_PX = 6000;
export const MAX_C1_INPUT_PIXELS = MAX_C1_DIMENSION_PX * MAX_C1_DIMENSION_PX;
export const SANITIZED_MAX_EDGE_PX = 2048;

export type UploadC1ImageResult =
  | {
      ok: true;
      path: string;
      mime: DetectedImageType['mime'];
      ext: DetectedImageType['ext'];
      sizeBytes: number;
      width: number | null;
      height: number | null;
    }
  | {
      ok: false;
      code: ApiErrorCode;
      message: string;
      status: number;
    };

async function sanitizeAndReencodeImage(
  bytes: Uint8Array,
  detected: DetectedImageType,
): Promise<
  | { ok: true; buffer: Buffer; width: number | null; height: number | null }
  | { ok: false; message: string }
> {
  try {
    const pipeline = sharp(Buffer.from(bytes), {
      limitInputPixels: MAX_C1_INPUT_PIXELS,
      failOn: 'error',
    });

    const meta = await pipeline.metadata();
    const expectedFormat = detected.ext === 'jpg' ? 'jpeg' : detected.ext;
    if (!meta.format || meta.format !== expectedFormat) {
      return { ok: false, message: 'Struktur internal gambar tidak sesuai dengan header file.' };
    }

    if (
      !meta.width ||
      !meta.height ||
      meta.width < 1 ||
      meta.height < 1 ||
      meta.width > MAX_C1_DIMENSION_PX ||
      meta.height > MAX_C1_DIMENSION_PX
    ) {
      return {
        ok: false,
        message: `Dimensi gambar tidak valid atau melebihi batas maksimal ${MAX_C1_DIMENSION_PX}×${MAX_C1_DIMENSION_PX} piksel.`,
      };
    }

    // Re-encode bersih: auto-orient sesuai EXIF lalu membuang seluruh metadata EXIF/GPS & payload polyglot
    let sanitized = sharp(Buffer.from(bytes), {
      limitInputPixels: MAX_C1_INPUT_PIXELS,
      failOn: 'error',
    })
      .rotate()
      .resize({
        width: SANITIZED_MAX_EDGE_PX,
        height: SANITIZED_MAX_EDGE_PX,
        fit: 'inside',
        withoutEnlargement: true,
      });

    if (detected.ext === 'jpg') {
      sanitized = sanitized.jpeg({ quality: 85, mozjpeg: true });
    } else if (detected.ext === 'png') {
      sanitized = sanitized.png({ compressionLevel: 9 });
    } else {
      sanitized = sanitized.webp({ quality: 85 });
    }

    const { data, info } = await sanitized.toBuffer({ resolveWithObject: true });

    if (data.byteLength === 0 || data.byteLength > MAX_C1_FILE_SIZE_BYTES) {
      return {
        ok: false,
        message: 'Ukuran gambar hasil sanitasi melebihi batas maksimal 5 MB.',
      };
    }

    return {
      ok: true,
      buffer: data,
      width: info.width ?? null,
      height: info.height ?? null,
    };
  } catch {
    return {
      ok: false,
      message: 'File gambar rusak, melebihi batas resolusi aman, atau gagal diverifikasi.',
    };
  }
}

export class C1StorageService {
  async uploadC1Image(params: {
    villageId: string;
    tpsNumber: number;
    bytes: Uint8Array;
  }): Promise<UploadC1ImageResult> {
    const { villageId, tpsNumber, bytes } = params;

    if (bytes.byteLength === 0) {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'File foto Form C1 tidak boleh kosong.',
        status: 400,
      };
    }

    if (bytes.byteLength > MAX_C1_FILE_SIZE_BYTES) {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'Ukuran file foto Form C1 maksimal 5 MB.',
        status: 400,
      };
    }

    const detected = detectImageFromMagicBytes(bytes);
    if (!detected) {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'Format file tidak valid. Hanya gambar JPEG, PNG, atau WebP asli yang diperbolehkan.',
        status: 400,
      };
    }

    const sanitized = await sanitizeAndReencodeImage(bytes, detected);
    if (!sanitized.ok) {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: sanitized.message,
        status: 400,
      };
    }

    const path = `${villageId}/tps-${tpsNumber}/${randomUUID()}.${detected.ext}`;
    const supabase = createAdminClient();
    const { error } = await supabase.storage.from(C1_BUCKET).upload(path, sanitized.buffer, {
      contentType: detected.mime,
      upsert: false,
    });

    if (error) {
      throw new Error(`Gagal mengunggah foto C1 ke penyimpanan privat: ${error.message}`);
    }

    return {
      ok: true,
      path,
      mime: detected.mime,
      ext: detected.ext,
      sizeBytes: sanitized.buffer.byteLength,
      width: sanitized.width,
      height: sanitized.height,
    };
  }

  async createSignedC1Url(
    path: string,
    expiresInSeconds = C1_SIGNED_URL_TTL_SECONDS,
  ): Promise<string | null> {
    try {
      const supabase = createAdminClient();
      const { data, error } = await supabase.storage
        .from(C1_BUCKET)
        .createSignedUrl(path, expiresInSeconds);

      if (error) return null;
      return data?.signedUrl ?? null;
    } catch {
      return null;
    }
  }

  async createSignedC1Urls(
    paths: string[],
    expiresInSeconds = C1_SIGNED_URL_TTL_SECONDS,
  ): Promise<Map<string, string>> {
    const uniquePaths = Array.from(new Set(paths.filter((p) => p.length > 0)));
    const result = new Map<string, string>();
    if (uniquePaths.length === 0) return result;

    try {
      const supabase = createAdminClient();
      const { data, error } = await supabase.storage
        .from(C1_BUCKET)
        .createSignedUrls(uniquePaths, expiresInSeconds);

      if (error || !data) return result;
      for (const item of data) {
        if (item.path && item.signedUrl) {
          result.set(item.path, item.signedUrl);
        }
      }
      return result;
    } catch {
      return result;
    }
  }

  async removeC1Image(path: string): Promise<void> {
    try {
      const supabase = createAdminClient();
      await supabase.storage.from(C1_BUCKET).remove([path]);
    } catch {
      // Abaikan error penghapusan objek lama/orphan agar tidak menggagalkan flow utama
    }
  }
}
