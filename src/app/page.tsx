export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-4 py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <span className="inline-flex items-center rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#15803D]">
          Baseline Proyek Siap
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#0F172A]">
          Sistem Rekapitulasi Pilkades Lombok Barat
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#475569]">
          Fondasi aplikasi web <em>mobile-first</em> berbasis Next.js App Router, Supabase, dan Vercel
          (region <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">sin1</code>) telah
          siap. Modul rekapitulasi publik, portal operator TPS, dan verifikasi admin akan dibangun
          secara bertahap pada task berikutnya.
        </p>
      </div>
    </main>
  );
}
