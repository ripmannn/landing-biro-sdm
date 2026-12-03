import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Biro Sumber Daya Manusia — Badan Pusat Statistik",
    template: "%s | Biro SDM BPS",
  },
  description:
    "Portal resmi Biro Sumber Daya Manusia (SDM) Badan Pusat Statistik: jadwal kegiatan, arsip album foto dokumentasi, struktur organisasi bagan karyawan, dan layanan narahubung.",
  openGraph: {
    title: "Biro Sumber Daya Manusia — Badan Pusat Statistik",
    description:
      "Jadwal kegiatan, album dokumentasi foto, bagan karyawan, dan narahubung resmi Biro SDM BPS.",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body
        className={`${plusJakarta.variable} ${inter.variable} min-h-screen bg-slate-50 text-slate-900 antialiased`}
      >
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
