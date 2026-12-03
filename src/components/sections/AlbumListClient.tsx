"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Calendar, Images, ChevronLeft, ChevronRight } from "lucide-react";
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

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <p className="text-sm font-semibold text-slate-600">
          Menampilkan <span className="font-bold text-slate-900">{filtered.length}</span> album dokumentasi
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <Select
            aria-label="Filter tahun"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="w-36"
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
            className="w-40"
          >
            <option value="all">Semua Bulan</option>
            {MONTH_NAMES_ID.map((name, idx) => (
              <option key={name} value={String(idx + 1)}>
                {name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {paginated.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Images className="mx-auto h-10 w-10 text-slate-400" />
          <p className="mt-3 text-sm font-semibold text-slate-700">
            Tidak ada album foto untuk periode ini.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {paginated.map((alb) => (
            <Link
              key={alb.id}
              href={`/album/${alb.slug}`}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-[#005AA9]/40 hover:shadow-md"
            >
              <div className="relative aspect-[3/2] w-full overflow-hidden bg-slate-100">
                {alb.cover_url ? (
                  <Image
                    src={alb.cover_url}
                    alt={alb.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-400">
                    <Images className="h-10 w-10" />
                  </div>
                )}
                <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-1 text-xs font-bold text-white">
                  <Images className="h-3.5 w-3.5" />
                  {alb.photo_count} Foto
                </span>
              </div>

              <div className="p-5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#005AA9]">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{formatDateID(alb.event_date)}</span>
                </div>
                <h2 className="mt-2 line-clamp-2 text-base font-bold text-slate-900 group-hover:text-[#005AA9]">
                  {alb.title}
                </h2>
                {alb.description && (
                  <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
                    {alb.description}
                  </p>
                )}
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
          <span className="px-3 text-sm font-semibold text-slate-600">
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
