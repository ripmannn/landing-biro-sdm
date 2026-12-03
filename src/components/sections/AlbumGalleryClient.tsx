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
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((photo, idx) => (
          <div
            key={photo.id}
            className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
          >
            <button
              type="button"
              onClick={() => setIndex(idx)}
              className="relative block aspect-[3/2] w-full overflow-hidden bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005AA9]"
              aria-label={`Lihat foto ${idx + 1}: ${photo.caption || albumTitle}`}
            >
              <Image
                src={photo.storage_path}
                alt={photo.caption || `${albumTitle} - Foto ${idx + 1}`}
                fill
                loading="lazy"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition duration-300 group-hover:scale-105"
              />
              <span className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/65 text-white opacity-0 transition group-hover:opacity-100">
                <Maximize2 className="h-4 w-4" />
              </span>
            </button>

            <div className="flex items-center justify-between gap-3 p-3.5">
              <p className="line-clamp-2 text-xs font-medium text-slate-700">
                {photo.caption || `Dokumentasi ${albumTitle} (${idx + 1})`}
              </p>
              <a
                href={photo.storage_path}
                download
                target="_blank"
                rel="noopener noreferrer"
                title="Unduh foto"
                aria-label={`Unduh foto ${idx + 1}`}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-[#005AA9] hover:text-[#005AA9]"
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
