"use client";

import imageCompression from "browser-image-compression";
import { createClient } from "@/lib/supabase/client";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB (F-33, US-08)

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return `Format "${file.name}" tidak didukung. Gunakan JPG, PNG, atau WebP.`;
  }
  if (file.size > MAX_FILE_BYTES) {
    return `Ukuran "${file.name}" melebihi batas 5 MB.`;
  }
  return null;
}

export async function compressToWebp(
  file: File,
  maxWidthOrHeight = 1920,
  maxSizeMB = 0.3
): Promise<{ blob: File; width?: number; height?: number }> {
  const compressed = await imageCompression(file, {
    maxSizeMB,
    maxWidthOrHeight,
    useWebWorker: true,
    fileType: "image/webp",
    initialQuality: 0.85,
  });

  const dimensions = await new Promise<{ width?: number; height?: number }>(
    (resolve) => {
      const img = new Image();
      const url = URL.createObjectURL(compressed);
      img.onload = () => {
        resolve({ width: img.naturalWidth, height: img.naturalHeight });
        URL.revokeObjectURL(url);
      };
      img.onerror = () => {
        resolve({});
        URL.revokeObjectURL(url);
      };
      img.src = url;
    }
  );

  return { blob: compressed, ...dimensions };
}

export async function uploadImageToBucket(
  bucket: "albums" | "employees" | "site",
  folder: string,
  file: File,
  options?: { maxWidthOrHeight?: number; maxSizeMB?: number }
): Promise<{ path: string; width?: number; height?: number }> {
  const validationErr = validateImageFile(file);
  if (validationErr) throw new Error(validationErr);

  const supabase = createClient();
  if (!supabase) {
    throw new Error(
      "Supabase belum dikonfigurasi. Lengkapi .env.local untuk mengunggah file."
    );
  }

  const { blob, width, height } = await compressToWebp(
    file,
    options?.maxWidthOrHeight ?? 1920,
    options?.maxSizeMB ?? 0.3
  );

  const filename = `${crypto.randomUUID()}.webp`;
  const storagePath = folder ? `${folder}/${filename}` : filename;

  const { error } = await supabase.storage.from(bucket).upload(storagePath, blob, {
    contentType: "image/webp",
    cacheControl: "31536000",
    upsert: false,
  });

  if (error) {
    throw new Error(`Gagal mengunggah ${file.name}: ${error.message}`);
  }

  return { path: storagePath, width, height };
}
