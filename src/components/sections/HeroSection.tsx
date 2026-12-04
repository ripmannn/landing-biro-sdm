import Link from "next/link";
import Image from "next/image";
import { Calendar, Users, ArrowRight, Images, CalendarDays, ShieldCheck } from "lucide-react";
import type { HeroSettings } from "@/types/database";

export function HeroSection({
  settings,
  stats,
}: {
  settings: HeroSettings;
  stats: { eventsCount: number; albumsCount: number; employeesCount: number };
}) {
  const heroImg = settings.image_url || "/images/hero-biro-sdm.svg";

  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-white">
      {/* Subtle architectural grid & ambient radial washes */}
      <div className="bg-grid-slate pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#005AA9]/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-[#6DBE45]/12 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8 lg:py-20">
        <div className="space-y-7 lg:col-span-6">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#005AA9]/20 bg-[#005AA9]/[0.06] px-4 py-1.5 text-xs font-bold text-[#005AA9] shadow-2xs">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#005AA9]" />
              <span className="h-2 w-2 rounded-full bg-[#6DBE45]" />
              <span className="h-2 w-2 rounded-full bg-[#F58220]" />
            </span>
            {settings.badge}
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[46px] lg:leading-[1.12]">
            {settings.title}
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-[17px]">
            {settings.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <Link
              href={settings.primary_cta_href || "#jadwal"}
              className="inline-flex items-center gap-2 rounded-xl bg-[#005AA9] px-6 py-3.5 text-sm font-bold text-white shadow-[0_6px_18px_rgba(0,90,169,0.25)] transition hover:-translate-y-0.5 hover:bg-[#004380]"
            >
              <Calendar className="h-4 w-4" />
              {settings.primary_cta_label || "Lihat Jadwal"}
            </Link>
            <Link
              href={settings.secondary_cta_href || "/bagan-karyawan"}
              className="group inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-bold text-slate-800 shadow-xs transition hover:-translate-y-0.5 hover:border-[#005AA9]/40 hover:bg-slate-50"
            >
              <Users className="h-4 w-4 text-[#F58220]" />
              {settings.secondary_cta_label || "Bagan Karyawan"}
              <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* KPI Metric Strip */}
          <div className="grid grid-cols-3 gap-3 pt-2 sm:gap-4">
            <Link
              href="#jadwal"
              className="group rounded-2xl border border-slate-200/80 bg-white/80 p-3.5 shadow-2xs backdrop-blur-xs transition hover:border-[#005AA9]/30 hover:bg-white sm:p-4"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#005AA9]/10 text-[#005AA9]">
                  <CalendarDays className="h-4 w-4" />
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-300 transition group-hover:text-[#005AA9]" />
              </div>
              <p className="mt-3 text-2xl font-extrabold tabular-nums text-slate-900">
                {stats.eventsCount}
              </p>
              <p className="text-xs font-semibold text-slate-500">Agenda Terjadwal</p>
            </Link>

            <Link
              href="/album"
              className="group rounded-2xl border border-slate-200/80 bg-white/80 p-3.5 shadow-2xs backdrop-blur-xs transition hover:border-[#6DBE45]/50 hover:bg-white sm:p-4"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#6DBE45]/15 text-[#2d6a12]">
                  <Images className="h-4 w-4" />
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-300 transition group-hover:text-[#2d6a12]" />
              </div>
              <p className="mt-3 text-2xl font-extrabold tabular-nums text-slate-900">
                {stats.albumsCount}
              </p>
              <p className="text-xs font-semibold text-slate-500">Album Kegiatan</p>
            </Link>

            <Link
              href="/bagan-karyawan"
              className="group rounded-2xl border border-slate-200/80 bg-white/80 p-3.5 shadow-2xs backdrop-blur-xs transition hover:border-[#F58220]/50 hover:bg-white sm:p-4"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#F58220]/15 text-[#a64b00]">
                  <Users className="h-4 w-4" />
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-300 transition group-hover:text-[#a64b00]" />
              </div>
              <p className="mt-3 text-2xl font-extrabold tabular-nums text-slate-900">
                {stats.employeesCount}
              </p>
              <p className="text-xs font-semibold text-slate-500">Personel Aktif</p>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative">
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-2.5 shadow-[0_20px_50px_rgba(15,23,42,0.1)]">
              <div className="relative aspect-[3/2] w-full overflow-hidden rounded-2xl bg-slate-100">
                <Image
                  src={heroImg}
                  alt={settings.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>

            {/* Floating institutional trust badge */}
            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white/95 px-4 py-3 shadow-lg backdrop-blur-md sm:absolute sm:-bottom-5 sm:left-6 sm:mt-0">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#005AA9] text-white">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-extrabold text-slate-900">
                  Sumber Informasi Resmi Biro SDM
                </p>
                <p className="text-[11px] font-medium text-slate-500">
                  Jadwal, arsip dokumentasi &amp; struktur organisasi mutakhir
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
