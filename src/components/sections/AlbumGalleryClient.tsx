"use client";

import * as React from "react";
import Image from "next/image";
import Lightbox from "yet-another-react-lightbox";
import Captions from "yet-another-react-lightbox/plugins/captions";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/captions.css";
import { Download, Maximize2 } from "lucide-react";
import type { Photo } from "@/types/database";

export function AlbumGalleryClient({
  photos,
  albumTitle,
}: {
  photos: Photo[];
  albumTitle: string;
}) {
  const [index, setIndex] = React.useState<number>(-1);

  const slides = React.useMemo(
    () =>
      photos.map((photo) => ({
        src: photo.storage_path,
        alt: photo.caption || albumTitle,
        description: photo.caption || albumTitle,
        width: photo.width ?? 1200,
        height: photo.height ?? 800,
      })),
    [photos, albumTitle]
  );

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((photo, idx) => (
          <div
            key={photo.id}
            className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-all hover:-translate-y-0.5 hover:border-[#005AA9]/40 hover:shadow-md"
          >
            <button
              type="button"
              onClick={() => setIndex(idx)}
              className="relative block aspect-[16/10] w-full overflow-hidden bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005AA9]"
              aria-label={`Lihat foto ${idx + 1}: ${photo.caption || albumTitle}`}
            >
              <Image
                src={photo.storage_path}
                alt={photo.caption || `${albumTitle} - Foto ${idx + 1}`}
                fill
                loading="lazy"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/70 text-white opacity-0 backdrop-blur-md transition group-hover:opacity-100">
                <Maximize2 className="h-4 w-4" />
              </span>
            </button>

            <div className="flex flex-1 items-center justify-between gap-3 p-4">
              <p className="line-clamp-2 text-xs font-semibold leading-relaxed text-slate-700">
                {photo.caption || `Dokumentasi ${albumTitle} (${idx + 1})`}
              </p>
              <a
                href={photo.storage_path}
                download
                target="_blank"
                rel="noopener noreferrer"
                title="Unduh foto"
                aria-label={`Unduh foto ${idx + 1}`}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-[#005AA9] hover:bg-[#005AA9] hover:text-white"
              >
                <Download className="h-4 w-4" />
              </a>
            </div>
          </div>
        ))}
      </div>

      <Lightbox
        open={index >= 0}
        index={index}
        close={() => setIndex(-1)}
        slides={slides}
        plugins={[Captions, Zoom]}
      />
    </>
  );
}
