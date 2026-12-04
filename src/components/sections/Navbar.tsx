"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Beranda", href: "/" },
  { label: "Jadwal", href: "/#jadwal" },
  { label: "Album", href: "/album" },
  { label: "Bagan Karyawan", href: "/bagan-karyawan" },
  { label: "Kontak", href: "/#kontak" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      {/* BPS Tricolor Signature Bar */}
      <div className="grid h-1 w-full grid-cols-3">
        <div className="bg-[#005AA9]" />
        <div className="bg-[#6DBE45]" />
        <div className="bg-[#F58220]" />
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 rounded-xl py-1 pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005AA9]"
        >
          <Image
            src="/images/logo-bps.png"
            alt="Logo Badan Pusat Statistik"
            width={40}
            height={40}
            className="h-10 w-10 shrink-0 rounded-lg object-contain transition-transform duration-200 group-hover:scale-105"
            priority
          />
          <div className="border-l border-slate-200 pl-3 leading-tight">
            <span className="block text-[15px] font-extrabold tracking-tight text-slate-900">
              Biro SDM <span className="text-[#005AA9]">BPS</span>
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              Badan Pusat Statistik RI
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : !item.href.includes("#") && pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-semibold transition-all duration-150",
                  isActive
                    ? "bg-[#005AA9] text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center md:flex">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-slate-700 transition hover:border-[#005AA9]/40 hover:bg-white hover:text-[#005AA9]"
          >
            <Lock className="h-3.5 w-3.5 text-slate-400" />
            Portal Admin
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-700 transition hover:bg-slate-50 md:hidden"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          className="border-t border-slate-200/80 bg-white px-4 pb-5 pt-3 shadow-lg md:hidden"
          aria-label="Navigasi mobile"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : !item.href.includes("#") && pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
                    isActive
                      ? "bg-[#005AA9] text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-700"
            >
              <Lock className="h-4 w-4 text-slate-500" />
              Portal Admin
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
