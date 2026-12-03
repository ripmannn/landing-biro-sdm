import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function formatDateID(dateInput: string | Date, includeTime = false): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "-";

  const options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  };

  if (includeTime) {
    options.hour = "2-digit";
    options.minute = "2-digit";
  }

  return new Intl.DateTimeFormat("id-ID", options).format(date);
}

export function formatTimeRangeID(
  startAt: string,
  endAt: string | null,
  isAllDay: boolean
): string {
  if (isAllDay) return "Sepanjang hari";
  const start = new Date(startAt);
  if (Number.isNaN(start.getTime())) return "-";

  const timeFmt = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  });

  if (!endAt) return `${timeFmt.format(start)} WIB`;
  const end = new Date(endAt);
  if (Number.isNaN(end.getTime())) return `${timeFmt.format(start)} WIB`;

  return `${timeFmt.format(start)} – ${timeFmt.format(end)} WIB`;
}

export function formatWhatsAppLink(phone: string, message?: string): string {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    digits = "62" + digits.slice(1);
  } else if (!digits.startsWith("62")) {
    digits = "62" + digits;
  }
  const base = `https://wa.me/${digits}`;
  if (message) {
    return `${base}?text=${encodeURIComponent(message)}`;
  }
  return base;
}

export function getInitials(fullName: string): string {
  const parts = fullName
    .replace(/,.*$/, "")
    .replace(/\b(Dr|Ir|Prof|H|Hj|S\.Si|S\.ST|M\.Si|M\.Stat|M\.A|S\.E|M\.M|S\.Kom|M\.Kom)\b\.?/gi, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "BS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];
