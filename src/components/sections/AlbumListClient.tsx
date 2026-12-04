"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Calendar, Images, ChevronLeft, ChevronRight, ArrowRight, RotateCcw } from "lucide-react";
import { Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatDateID, MONTH_NAMES_ID } from "@/lib/utils";
import type { Album } from "@/types/database";

const PAGE_SIZE = 12; // F-20: paginasi 12 album per halaman

export function AlbumListClient({ albums }: { albums: Album[] }) {
  const years = React.useMemo(() => {
    const set = new Set<string>();
    for (const alb of albums) {
      if (alb.event_date) set.add(alb.event_date.slice(0, 4));
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [albums]);

  const [selectedYear, setSelectedYear] = React.useState("all");
  const [selectedMonth, setSelectedMonth] = React.useState("all");
  const [page, setPage] = React.useState(1);

  const filtered = React.useMemo(() => {
    return albums.filter((alb) => {
      if (!alb.photo_count || alb.photo_count === 0) return false;
      const year = alb.event_date.slice(0, 4);
      const month = String(Number(alb.event_date.slice(5, 7)));
      if (selectedYear !== "all" && year !== selectedYear) return false;
      if (selectedMonth !== "all" && month !== selectedMonth) return false;
      return true;
    });
  }, [albums, selectedYear, selectedMonth]);

  React.useEffect(() => {
    setPage(1);
  }, [selectedYear, selectedMonth]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const isFiltered = selectedYear !== "all" || selectedMonth !== "all";

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-200/90 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <p className="text-sm font-semibold text-slate-600">
          Menampilkan <span className="font-extrabold tabular-nums text-slate-900">{filtered.length}</span> album dokumentasi
        </p>

        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            aria-label="Filter tahun"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="h-9 w-36 text-xs font-semibold"
          >
            <option value="all">Semua Tahun</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Filter bulan"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="h-9 w-40 text-xs font-semibold"
          >
            <option value="all">Semua Bulan</option>
            {MONTH_NAMES_ID.map((name, idx) => (
              <option key={name} value={String(idx + 1)}>
                {name}
              </option>
            ))}
          </Select>

          {isFiltered && (
            <button
              type="button"
              onClick={() => {
                setSelectedYear("all");
                setSelectedMonth("all");
              }}
              className="inline-flex h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      {paginated.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-14 text-center">
          <Images className="mx-auto h-10 w-10 text-slate-400" />
          <p className="mt-3 text-sm font-bold text-slate-700">
            Tidak ada album foto untuk periode ini.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {paginated.map((alb) => (
            <Link
              key={alb.id}
              href={`/album/${alb.slug}`}
              className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-1 hover:border-[#005AA9]/40 hover:shadow-[0_14px_30px_rgba(15,23,42,0.08)]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                {alb.cover_url ? (
                  <Image
                    src={alb.cover_url}
                    alt={alb.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-400">
                    <Images className="h-10 w-10" />
                  </div>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/60 to-transparent" />
                <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-slate-950/75 px-3 py-1 text-xs font-bold text-white backdrop-blur-md">
                  <Images className="h-3.5 w-3.5 text-[#6DBE45]" />
                  {alb.photo_count} Foto
                </span>
                <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-xs">
                  <Calendar className="h-3 w-3 text-[#005AA9]" />
                  {formatDateID(alb.event_date)}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h2 className="line-clamp-2 text-base font-extrabold leading-snug text-slate-900 transition-colors group-hover:text-[#005AA9]">
                    {alb.title}
                  </h2>
                  {alb.description && (
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
                      {alb.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-[#005AA9]">
                  <span>Buka galeri</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft className="h-4 w-4" />
            Sebelumnya
          </Button>
          <span className="px-3 text-sm font-bold tabular-nums text-slate-600">
            Halaman {page} dari {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Berikutnya
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
