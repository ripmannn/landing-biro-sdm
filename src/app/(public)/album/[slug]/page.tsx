import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, CalendarCheck2, Images } from "lucide-react";
import { AlbumGalleryClient } from "@/components/sections/AlbumGalleryClient";
import { Badge } from "@/components/ui/badge";
import { getPublicAlbumBySlug } from "@/lib/data";
import { formatDateID } from "@/lib/utils";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const album = await getPublicAlbumBySlug(slug);
  if (!album) {
    return { title: "Album Tidak Ditemukan" };
  }
  return {
    title: album.title,
    description:
      album.description ||
      `Dokumentasi kegiatan ${album.title} pada ${formatDateID(album.event_date)}.`,
  };
}

export default async function AlbumDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const album = await getPublicAlbumBySlug(slug);

  if (!album) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/album"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#005AA9] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke daftar album
      </Link>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge>
            <Calendar className="h-3.5 w-3.5" />
            {formatDateID(album.event_date)}
          </Badge>
          <Badge variant="success">
            <Images className="h-3.5 w-3.5" />
            {album.photo_count ?? album.photos?.length ?? 0} Foto
          </Badge>
          {album.event_title && (
            <Badge variant="warning">
              <CalendarCheck2 className="h-3.5 w-3.5" />
              Kegiatan: {album.event_title}
            </Badge>
          )}
        </div>

        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {album.title}
        </h1>
        {album.description && (
          <p className="mt-2 max-w-3xl text-base leading-relaxed text-slate-600">
            {album.description}
          </p>
        )}
      </div>

      <div className="mt-8">
        <AlbumGalleryClient
          photos={album.photos ?? []}
          albumTitle={album.title}
        />
      </div>
    </div>
  );
}
