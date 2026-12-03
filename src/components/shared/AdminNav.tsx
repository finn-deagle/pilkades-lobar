'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  CheckSquare,
  Database,
  ExternalLink,
  LogOut,
  Settings,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { apiClient } from '@/shared/utils/api-client';

export interface AdminNavProps {
  pendingCount?: number;
  adminName?: string;
}

const navItems = [
  { href: '/admin', label: 'Verifikasi C1', icon: CheckSquare },
  { href: '/admin/master', label: 'Master Desa & Calon', icon: Database },
  { href: '/admin/operators', label: 'Operator', icon: Users },
  { href: '/admin/settings', label: 'Pengaturan', icon: Settings },
] as const;

export function AdminNav({ pendingCount, adminName }: AdminNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await apiClient.post('/api/v1/auth/admin/logout');
    } catch {
      // Tetap arahkan ke halaman login jika sesi sudah berakhir
    } finally {
      router.replace('/admin/login');
      router.refresh();
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex min-h-[56px] items-center justify-between gap-3 py-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F766E] text-xs font-bold text-white">
              PL
            </span>
            <div>
              <p className="text-sm font-bold leading-tight text-[#0F172A]">Admin Pilkades Lobar</p>
              {adminName && <p className="text-xs text-[#475569]">{adminName}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-[#475569] hover:bg-slate-50 hover:text-[#0F172A]"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Rekap Publik</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-semibold text-[#B91C1C] hover:bg-red-100 disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isLoggingOut ? 'Keluar...' : 'Keluar'}</span>
            </button>
          </div>
        </div>

        <nav
          aria-label="Navigasi Admin"
          className="-mx-4 flex gap-1 overflow-x-auto border-t border-slate-100 px-4 py-1.5"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:text-sm',
                  isActive
                    ? 'bg-[#0F766E] text-white'
                    : 'text-[#475569] hover:bg-slate-100 hover:text-[#0F172A]',
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
                {item.href === '/admin' && typeof pendingCount === 'number' && pendingCount > 0 && (
                  <span
                    className={cn(
                      'inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums',
                      isActive ? 'bg-white text-[#0F766E]' : 'bg-[#DBEAFE] text-[#1D4ED8]',
                    )}
                  >
                    {pendingCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
