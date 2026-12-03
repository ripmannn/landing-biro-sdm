import Link from "next/link";
import Image from "next/image";
import { Calendar, Users, ArrowRight } from "lucide-react";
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
    <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-[#F0F7FF] via-white to-[#F4FAF0]">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
        <div className="space-y-6 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#005AA9]/20 bg-[#005AA9]/10 px-3.5 py-1.5 text-xs font-bold text-[#005AA9]">
            <span className="h-2 w-2 rounded-full bg-[#6DBE45]" />
            {settings.badge}
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[44px] lg:leading-[1.15]">
            {settings.title}
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            {settings.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={settings.primary_cta_href || "#jadwal"}
              className="inline-flex items-center gap-2 rounded-xl bg-[#005AA9] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#004380]"
            >
              <Calendar className="h-4 w-4" />
              {settings.primary_cta_label || "Lihat Jadwal"}
            </Link>
            <Link
              href={settings.secondary_cta_href || "/bagan-karyawan"}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 shadow-xs transition hover:border-[#005AA9]/40 hover:bg-slate-50"
            >
              <Users className="h-4 w-4 text-[#F58220]" />
              {settings.secondary_cta_label || "Bagan Karyawan"}
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-4 border-t border-slate-200/80 pt-6">
            <div>
              <p className="text-2xl font-extrabold text-[#005AA9]">{stats.eventsCount}</p>
              <p className="text-xs font-medium text-slate-600">Agenda Terjadwal</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-[#6DBE45]">{stats.albumsCount}</p>
              <p className="text-xs font-medium text-slate-600">Album Dokumentasi</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-[#F58220]">{stats.employeesCount}</p>
              <p className="text-xs font-medium text-slate-600">Personel Aktif</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-2 shadow-xl">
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
        </div>
      </div>
    </section>
  );
}
