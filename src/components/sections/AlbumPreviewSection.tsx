"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Calendar, Images, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/input";
import { formatDateID, MONTH_NAMES_ID } from "@/lib/utils";
import type { Album } from "@/types/database";

export function AlbumPreviewSection({ albums }: { albums: Album[] }) {
  const years = React.useMemo(() => {
    const set = new Set<string>();
    for (const alb of albums) {
      if (alb.event_date) set.add(alb.event_date.slice(0, 4));
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [albums]);

  const [selectedYear, setSelectedYear] = React.useState<string>("all");
  const [selectedMonth, setSelectedMonth] = React.useState<string>("all");

  const filteredAlbums = React.useMemo(() => {
    return albums.filter((alb) => {
      if (!alb.photo_count || alb.photo_count === 0) return false;
      const year = alb.event_date.slice(0, 4);
      const month = String(Number(alb.event_date.slice(5, 7)));
      if (selectedYear !== "all" && year !== selectedYear) return false;
      if (selectedMonth !== "all" && month !== selectedMonth) return false;
      return true;
    });
  }, [albums, selectedYear, selectedMonth]);

  const displayed = filteredAlbums.slice(0, 6);

  return (
    <section id="album" className="border-t border-slate-200 bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Badge variant="success" className="mb-2">
              Dokumentasi Kegiatan
            </Badge>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Album Foto Per Kalender
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
              Arsip dokumentasi foto kegiatan Biro SDM BPS yang tersusun rapi berdasarkan bulan dan tahun pelaksanaan.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Select
              aria-label="Filter tahun album"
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
              aria-label="Filter bulan album"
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

        {displayed.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
            <Images className="mx-auto h-10 w-10 text-slate-400" />
            <p className="mt-3 text-sm font-semibold text-slate-700">
              Belum ada album foto untuk filter bulan/tahun yang dipilih.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayed.map((alb) => (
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
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-xs">
                    <Images className="h-3.5 w-3.5" />
                    {alb.photo_count} Foto
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#005AA9]">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{formatDateID(alb.event_date)}</span>
                  </div>
                  <h3 className="mt-2 line-clamp-2 text-base font-bold text-slate-900 group-hover:text-[#005AA9]">
                    {alb.title}
                  </h3>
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

        <div className="mt-8 flex justify-center">
          <Link
            href="/album"
            className="inline-flex items-center gap-2 rounded-xl border border-[#005AA9] bg-white px-5 py-2.5 text-sm font-bold text-[#005AA9] transition hover:bg-[#005AA9] hover:text-white"
          >
            Lihat semua album
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
