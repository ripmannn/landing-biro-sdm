import type { Metadata } from "next";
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
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-3xl">
        <Badge variant="success" className="mb-2">
          Galeri Dokumentasi
        </Badge>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Album Foto Kegiatan Biro SDM
        </h1>
        <p className="mt-2 text-base text-slate-600">
          Kumpulan dokumentasi foto kegiatan resmi Biro SDM BPS yang dapat disaring berdasarkan bulan dan tahun pelaksanaan.
        </p>
      </div>

      <AlbumListClient albums={albums} />
    </div>
  );
}
