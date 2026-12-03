import Link from "next/link";
import Image from "next/image";
import { Mail, MapPin, Phone, Globe } from "lucide-react";
import type { FooterSettings } from "@/types/database";

export function Footer({ settings }: { settings: FooterSettings }) {
  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Brand & Contact */}
          <div className="space-y-4 lg:col-span-4">
            <div className="flex items-center gap-3">
              <Image
                src="/images/bps-logo.svg"
                alt="Logo BPS"
                width={44}
                height={44}
                className="h-11 w-11 rounded-lg"
              />
              <div>
                <p className="text-base font-bold text-white">Biro SDM BPS</p>
                <p className="text-xs text-slate-400">{settings.office_name}</p>
              </div>
            </div>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F58220]" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#6DBE45]" />
                <span>{settings.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-sky-400" />
                <a
                  href={`mailto:${settings.email}`}
                  className="hover:text-white hover:underline"
                >
                  {settings.email}
                </a>
              </li>
            </ul>

            <div className="flex items-center gap-3 pt-2">
              {settings.website && (
                <a
                  href={settings.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Website Resmi BPS"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 text-slate-300 transition hover:bg-[#005AA9] hover:text-white"
                >
                  <Globe className="h-4 w-4" />
                </a>
              )}
              {settings.instagram && (
                <a
                  href={settings.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram BPS"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 text-slate-300 transition hover:bg-[#F58220] hover:text-white"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </a>
              )}
              {settings.youtube && (
                <a
                  href={settings.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube BPS"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 text-slate-300 transition hover:bg-red-600 hover:text-white"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                    <path d="m10 15 5-3-5-3v6Z" />
                  </svg>
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Tautan Cepat
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-white hover:underline">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/#jadwal" className="hover:text-white hover:underline">
                  Jadwal Kegiatan
                </Link>
              </li>
              <li>
                <Link href="/album" className="hover:text-white hover:underline">
                  Album Foto Dokumentasi
                </Link>
              </li>
              <li>
                <Link href="/bagan-karyawan" className="hover:text-white hover:underline">
                  Bagan Karyawan
                </Link>
              </li>
              <li>
                <Link href="/#kontak" className="hover:text-white hover:underline">
                  Narahubung Layanan
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-slate-400 hover:text-white hover:underline">
                  Portal Admin
                </Link>
              </li>
            </ul>
          </div>

          {/* Map Embed */}
          <div className="lg:col-span-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Lokasi Kantor Pusat BPS
            </h3>
            <div className="mt-4 overflow-hidden rounded-xl border border-slate-700 bg-slate-800">
              {settings.map_embed_url ? (
                <iframe
                  title="Peta Lokasi Kantor Pusat BPS"
                  src={settings.map_embed_url}
                  className="h-44 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div className="flex h-44 items-center justify-center text-xs text-slate-400">
                  Peta lokasi belum dikonfigurasi
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>
            © {new Date().getFullYear()} Biro Sumber Daya Manusia — Badan Pusat Statistik RI.
          </p>
          <p>Dikelola secara resmi oleh Biro SDM BPS.</p>
        </div>
      </div>
    </footer>
  );
}
