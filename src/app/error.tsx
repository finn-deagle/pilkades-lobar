'use client';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 text-center">
      <div className="w-full rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-[#0F172A]">Terjadi Gangguan Sistem</h2>
        <p className="mt-2 text-sm text-[#475569]">
          Halaman gagal dimuat. Silakan coba muat ulang beberapa saat lagi.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-4 min-h-[44px] w-full rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0D625B]"
        >
          Muat Ulang Halaman
        </button>
      </div>
    </main>
  );
}
