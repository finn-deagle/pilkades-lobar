'use client';

import { useRef, useState } from 'react';
import {
  ExternalLink,
  ImageOff,
  RefreshCw,
  RotateCw,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { formatDateWita } from '@/shared/utils/formatters';
import { compressC1Image } from '@/shared/utils/image-compress';
import { ALLOWED_IMAGE_MIMES, MAX_C1_FILE_SIZE_BYTES } from '@/shared/utils/magic-bytes';

export interface C1ViewerProps {
  imageUrl: string | null;
  uploadedAt?: string | null;
  title?: string;
  onRefreshUrl?: () => void;
  onReplaceFile?: (file: File) => Promise<void>;
  isReplacing?: boolean;
}

export function C1Viewer({
  imageUrl,
  uploadedAt,
  title = 'Foto Bukti Form C1',
  onRefreshUrl,
  onReplaceFile,
  isReplacing = false,
}: C1ViewerProps) {
  const [zoomPercent, setZoomPercent] = useState(100);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [erroredUrl, setErroredUrl] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const hasImageError = Boolean(imageUrl && erroredUrl === imageUrl);

  async function handleFileSelect(rawFile: File | undefined) {
    if (!rawFile || !onReplaceFile) return;
    setLocalError(null);

    try {
      const allowed = new Set<string>(ALLOWED_IMAGE_MIMES);
      if (!allowed.has(rawFile.type)) {
        setLocalError('Hanya file gambar JPEG, PNG, atau WebP asli yang diperbolehkan.');
        return;
      }

      const compressed = await compressC1Image(rawFile, 1600, 0.82);
      if (compressed.size > MAX_C1_FILE_SIZE_BYTES) {
        setLocalError('Ukuran file gambar melebihi batas maksimal 5 MB.');
        return;
      }

      await onReplaceFile(compressed);
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
      {/* Toolbar Viewer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!imageUrl || zoomPercent <= 50}
            onClick={() => setZoomPercent((z) => Math.max(50, z - 25))}
            aria-label="Perkecil gambar C1"
          >
            <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <span className="min-w-[46px] text-center text-xs font-bold text-[#0F172A] tabular-nums">
            {zoomPercent}%
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!imageUrl || zoomPercent >= 300}
            onClick={() => setZoomPercent((z) => Math.min(300, z + 25))}
            aria-label="Perbesar gambar C1"
          >
            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!imageUrl}
            onClick={() => setRotationDeg((r) => (r + 90) % 360)}
            aria-label="Putar 90 derajat"
          >
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Putar 90°</span>
          </Button>
          {(zoomPercent !== 100 || rotationDeg !== 0) && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setZoomPercent(100);
                setRotationDeg(0);
              }}
            >
              Reset
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {imageUrl && (
            <a
              href={imageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-100"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Buka Penuh</span>
            </a>
          )}
          {onReplaceFile && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => void handleFileSelect(e.target.files?.[0])}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                isLoading={isReplacing}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ganti Foto C1</span>
              </Button>
            </>
          )}
        </div>
      </div>

      {localError && (
        <div className="border-b border-red-200 bg-[#FEE2E2] px-3 py-2 text-xs font-medium text-[#B91C1C]">
          {localError}
        </div>
      )}

      {/* Frame Gambar */}
      <div className="relative flex h-[380px] items-center justify-center overflow-auto bg-slate-900/95 p-3 sm:h-[460px]">
        {!imageUrl ? (
          <div className="flex flex-col items-center text-center text-slate-300">
            <ImageOff className="h-8 w-8 opacity-75" aria-hidden="true" />
            <p className="mt-2 text-xs font-semibold">Belum ada foto bukti Form C1.</p>
          </div>
        ) : hasImageError ? (
          <div className="flex flex-col items-center text-center text-slate-200">
            <ImageOff className="h-8 w-8 text-amber-400" aria-hidden="true" />
            <p className="mt-2 text-xs font-semibold">
              Gagal memuat gambar atau Signed URL telah kedaluwarsa.
            </p>
            {onRefreshUrl && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="mt-3"
                onClick={onRefreshUrl}
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Muat Ulang Signed URL</span>
              </Button>
            )}
          </div>
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={imageUrl}
            alt={title}
            onError={() => setErroredUrl(imageUrl)}
            style={{
              transform: `scale(${zoomPercent / 100}) rotate(${rotationDeg}deg)`,
              transformOrigin: 'center center',
            }}
            className="max-h-full max-w-full rounded object-contain transition-transform duration-150"
          />
        )}
      </div>

      {/* Footer Info Waktu Upload */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-3 py-2 text-xs text-[#475569]">
        <span>Diunggah: {formatDateWita(uploadedAt)}</span>
        <span>Signed URL Privat (berlaku 300 detik)</span>
      </div>
    </div>
  );
}
