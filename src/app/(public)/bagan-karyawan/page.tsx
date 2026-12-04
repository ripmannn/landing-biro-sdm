import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { OrgChartView } from "@/components/sections/OrgChartView";
import { getPublicEmployees } from "@/lib/data";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Bagan Karyawan",
  description:
    "Struktur organisasi dan bagan karyawan resmi Biro Sumber Daya Manusia Badan Pusat Statistik.",
};

export default async function BaganKaryawanPage() {
  const employees = await getPublicEmployees();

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
            <span className="text-slate-900">Bagan Karyawan</span>
          </nav>

          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-3xl">
              <Badge className="mb-3">
                <Users className="h-3.5 w-3.5" />
                Struktur Organisasi
              </Badge>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Bagan Karyawan Biro SDM BPS
              </h1>
              <p className="mt-2 text-base leading-relaxed text-slate-600">
                Susunan kepemimpinan dan tim pelaksana Biro Sumber Daya Manusia Badan Pusat Statistik dari Kepala Biro hingga staf fungsional.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700">
              <span className="h-2.5 w-2.5 rounded-full bg-[#6DBE45]" />
              {employees.length} Personel Aktif
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <OrgChartView employees={employees} />
      </div>
    </div>
  );
}
