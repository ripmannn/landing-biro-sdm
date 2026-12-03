import type { Metadata } from "next";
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
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-3xl">
        <Badge className="mb-2">Struktur Organisasi</Badge>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Bagan Karyawan Biro SDM BPS
        </h1>
        <p className="mt-2 text-base text-slate-600">
          Susunan kepemimpinan dan tim pelaksana Biro Sumber Daya Manusia Badan Pusat Statistik dari Kepala Biro hingga staf fungsional.
        </p>
      </div>

      <OrgChartView employees={employees} />
    </div>
  );
}
