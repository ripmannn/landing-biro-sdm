import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Images } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { AlbumListClient } from "@/components/sections/AlbumListClient";
import { getPublicAlbums } from "@/lib/data";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Album Foto Kegiatan",
  description:
    "Arsip dokumentasi foto kegiatan Biro Sumber Daya Manusia Badan Pusat Statistik.",
};

export default async function AlbumPage() {
  const albums = await getPublicAlbums();

  return (
    <div>
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white">
        <div className="bg-grid-slate pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex items-center gap-1.5 text-xs font-semibold text-slate-500"
          >
            <Link href="/" className="hover:text-[#005AA9]">
              Beranda
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-slate-900">Album Foto</span>
          </nav>

          <div className="max-w-3xl">
            <Badge variant="success" className="mb-3">
              <Images className="h-3.5 w-3.5" />
              Galeri Dokumentasi
            </Badge>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Album Foto Kegiatan Biro SDM
            </h1>
            <p className="mt-2 text-base leading-relaxed text-slate-600">
              Kumpulan dokumentasi foto kegiatan resmi Biro SDM BPS yang dapat disaring berdasarkan bulan dan tahun pelaksanaan.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <AlbumListClient albums={albums} />
      </div>
    </div>
  );
}
