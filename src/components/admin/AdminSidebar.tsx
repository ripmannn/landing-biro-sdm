"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Calendar,
  Images,
  Users,
  Phone,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import type { Profile } from "@/types/database";

const ADMIN_LINKS = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Jadwal", href: "/admin/jadwal", icon: Calendar },
  { label: "Album", href: "/admin/album", icon: Images },
  { label: "Bagan Karyawan", href: "/admin/pegawai", icon: Users },
  { label: "Contact Person", href: "/admin/kontak", icon: Phone },
  { label: "Pengaturan", href: "/admin/pengaturan", icon: Settings },
];

export function AdminSidebar({
  profile,
  email,
  isDemoMode,
}: {
  profile: Profile | null;
  email: string | null;
  isDemoMode: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const handleLogout = async () => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/admin/login");
    router.refresh();
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
          <Image
            src="/images/bps-logo.svg"
            alt="BPS"
            width={36}
            height={36}
            className="h-9 w-9 rounded-lg"
          />
          <div>
            <p className="text-sm font-extrabold text-[#005AA9]">Admin Biro SDM</p>
            <p className="text-[11px] font-medium text-slate-500">
              Badan Pusat Statistik
            </p>
          </div>
        </div>

        <nav className="space-y-1 p-3" aria-label="Menu Admin">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition",
                  active
                    ? "bg-[#005AA9] text-white shadow-xs"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-slate-200 p-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          <span>Lihat Website Publik</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        <div className="rounded-xl bg-slate-50 p-3">
          <p className="truncate text-xs font-bold text-slate-900">
            {profile?.full_name || "Administrator"}
          </p>
          <p className="truncate text-[11px] text-slate-500">{email || "-"}</p>
          <span className="mt-1 inline-block rounded-full bg-[#005AA9]/10 px-2 py-0.5 text-[10px] font-bold text-[#005AA9]">
            {isDemoMode
              ? "Mode Pratinjau"
              : profile?.role === "super_admin"
              ? "Super Admin"
              : "Admin"}
          </span>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100"
        >
          <LogOut className="h-3.5 w-3.5" />
          Keluar
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{navContent}</div>
      </aside>

      {/* Mobile Header + Drawer */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5">
          <Image
            src="/images/bps-logo.svg"
            alt="BPS"
            width={32}
            height={32}
            className="h-8 w-8 rounded-lg"
          />
          <span className="text-sm font-extrabold text-[#005AA9]">
            Admin Biro SDM
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen((p) => !p)}
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100"
          aria-label="Toggle menu admin"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="h-full w-64 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
