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
import { cn, getInitials } from "@/lib/utils";
import type { Profile } from "@/types/database";

const CONTENT_LINKS = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Jadwal Kegiatan", href: "/admin/jadwal", icon: Calendar },
  { label: "Album & Foto", href: "/admin/album", icon: Images },
  { label: "Bagan Karyawan", href: "/admin/pegawai", icon: Users },
  { label: "Contact Person", href: "/admin/kontak", icon: Phone },
];

const SYSTEM_LINKS = [
  { label: "Pengaturan Situs", href: "/admin/pengaturan", icon: Settings },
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

  const renderLink = (item: (typeof CONTENT_LINKS)[number]) => {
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
          "group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all",
          active
            ? "bg-[#005AA9] text-white shadow-[0_4px_12px_rgba(0,90,169,0.22)]"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        )}
      >
        <Icon
          className={cn(
            "h-4 w-4 shrink-0 transition-colors",
            active ? "text-white" : "text-slate-400 group-hover:text-[#005AA9]"
          )}
        />
        <span>{item.label}</span>
      </Link>
    );
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        <div className="grid h-1 w-full grid-cols-3">
          <div className="bg-[#005AA9]" />
          <div className="bg-[#6DBE45]" />
          <div className="bg-[#F58220]" />
        </div>

        <div className="flex items-center gap-3 border-b border-slate-200/80 px-5 py-4">
          <Image
            src="/images/logo-bps.png"
            alt="BPS"
            width={38}
            height={38}
            className="h-9 w-9 shrink-0 rounded-lg object-contain"
          />
          <div>
            <p className="text-sm font-extrabold tracking-tight text-slate-900">
              Admin <span className="text-[#005AA9]">Biro SDM</span>
            </p>
            <p className="text-[11px] font-medium text-slate-500">
              Badan Pusat Statistik
            </p>
          </div>
        </div>

        <div className="space-y-5 p-3.5">
          <div>
            <p className="mb-2 px-3 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
              Manajemen Konten
            </p>
            <nav className="space-y-1" aria-label="Menu Konten Admin">
              {CONTENT_LINKS.map(renderLink)}
            </nav>
          </div>

          <div>
            <p className="mb-2 px-3 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
              Konfigurasi
            </p>
            <nav className="space-y-1" aria-label="Menu Sistem Admin">
              {SYSTEM_LINKS.map(renderLink)}
            </nav>
          </div>
        </div>
      </div>

      <div className="space-y-3 border-t border-slate-200/80 p-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-700 transition hover:border-[#005AA9]/40 hover:bg-white hover:text-[#005AA9]"
        >
          <span>Lihat Website Publik</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#005AA9]/10 text-xs font-extrabold text-[#005AA9]">
            {getInitials(profile?.full_name || "Admin")}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-extrabold text-slate-900">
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
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50/80 px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100"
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
      <aside className="hidden w-68 shrink-0 border-r border-slate-200/80 bg-white lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{navContent}</div>
      </aside>

      {/* Mobile Header + Drawer */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5">
          <Image
            src="/images/logo-bps.png"
            alt="BPS"
            width={32}
            height={32}
            className="h-8 w-8 rounded-lg object-contain"
          />
          <span className="text-sm font-extrabold text-slate-900">
            Admin <span className="text-[#005AA9]">Biro SDM</span>
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen((p) => !p)}
          className="rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
          aria-label="Toggle menu admin"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="h-full w-72 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
