import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, CalendarCheck2, ChevronRight, Images } from "lucide-react";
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
    <div>
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white">
        <div className="bg-grid-slate pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-500"
            >
              <Link href="/" className="hover:text-[#005AA9]">
                Beranda
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link href="/album" className="hover:text-[#005AA9]">
                Album Foto
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="max-w-[220px] truncate text-slate-900">
                {album.title}
              </span>
            </nav>

            <Link
              href="/album"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 transition hover:border-[#005AA9]/40 hover:text-[#005AA9]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Semua Album
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2">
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

          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {album.title}
          </h1>
          {album.description && (
            <p className="mt-2.5 max-w-3xl text-base leading-relaxed text-slate-600">
              {album.description}
            </p>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <AlbumGalleryClient
          photos={album.photos ?? []}
          albumTitle={album.title}
        />
      </div>
    </div>
  );
}
