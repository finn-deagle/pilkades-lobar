import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Pilkades Lobar 2026 — Sistem Rekapitulasi Suara',
  description:
    'Aplikasi rekapitulasi perolehan suara Pilkades per TPS Kabupaten Lombok Barat dengan bukti Form C1 dan verifikasi berjenjang.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0f766e',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[#F8FAFC] font-sans text-[#0F172A] antialiased">
        {children}
      </body>
    </html>
  );
}
