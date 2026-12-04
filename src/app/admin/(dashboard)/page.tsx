import Link from "next/link";
import {
  Calendar,
  Images,
  Camera,
  Users,
  Plus,
  AlertTriangle,
  History,
  ArrowUpRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getAdminOverviewData } from "@/lib/admin-data";
import { formatDateID } from "@/lib/utils";

export default async function AdminDashboardPage() {
  const data = await getAdminOverviewData();

  const now = new Date();
  const thisMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const nextMonthDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const nextMonthPrefix = `${nextMonthDate.getFullYear()}-${String(nextMonthDate.getMonth() + 1).padStart(2, "0")}`;

  const eventsThisMonth = data.events.filter((e) =>
    e.start_at.startsWith(thisMonthPrefix)
  ).length;
  const eventsNextMonth = data.events.filter((e) =>
    e.start_at.startsWith(nextMonthPrefix)
  ).length;
  const activeEmployees = data.employees.filter((e) => e.is_active).length;

  const stats = [
    {
      label: "Kegiatan Bulan Ini",
      value: eventsThisMonth,
      icon: Calendar,
      accent: "bg-[#005AA9]",
      color: "text-[#005AA9] bg-[#005AA9]/10",
      href: "/admin/jadwal",
    },
    {
      label: "Total Album Foto",
      value: data.albums.length,
      icon: Images,
      accent: "bg-[#6DBE45]",
      color: "text-[#25630a] bg-[#6DBE45]/15",
      href: "/admin/album",
    },
    {
      label: "Total Foto Terunggah",
      value: data.totalPhotos,
      icon: Camera,
      accent: "bg-[#F58220]",
      color: "text-[#a64b00] bg-[#F58220]/15",
      href: "/admin/album",
    },
    {
      label: "Pegawai Aktif di Bagan",
      value: activeEmployees,
      icon: Users,
      accent: "bg-teal-600",
      color: "text-teal-700 bg-teal-500/15",
      href: "/admin/pegawai",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Dashboard Admin Biro SDM
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Ringkasan agenda, dokumentasi foto, struktur pegawai, dan narahubung resmi.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/jadwal"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#005AA9] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#004380]"
          >
            <Plus className="h-4 w-4" />
            Tambah Kegiatan
          </Link>
          <Link
            href="/admin/album"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#6DBE45] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#5aa835]"
          >
            <Plus className="h-4 w-4" />
            Buat Album Foto
          </Link>
        </div>
      </div>

      {eventsNextMonth === 0 && (
        <div className="flex items-start gap-3.5 rounded-2xl border border-amber-200 bg-amber-50/90 p-4 text-sm text-amber-900 shadow-2xs">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F58220]/15 text-[#F58220]">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div>
            <p className="font-bold">Jadwal Bulan Depan Masih Kosong</p>
            <p className="mt-0.5 text-xs leading-relaxed">
              Belum ada kegiatan yang tercatat untuk bulan berikutnya. Tambahkan agenda di menu{" "}
              <Link href="/admin/jadwal" className="font-bold underline">
                Jadwal Kegiatan
              </Link>{" "}
              agar kalender publik selalu mutakhir.
            </p>
          </div>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.label} href={item.href}>
              <Card className="group relative overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-[#005AA9]/40 hover:shadow-md">
                <div className={`absolute inset-x-0 top-0 h-1 ${item.accent}`} />
                <CardContent className="flex items-center justify-between p-6">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      {item.label}
                    </p>
                    <p className="mt-2 text-3xl font-extrabold tabular-nums text-slate-900">
                      {item.value}
                    </p>
                  </div>
                  <div className={`rounded-2xl p-3.5 ${item.color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Quick Overview */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-4">
            <CardTitle>Kegiatan Terbaru</CardTitle>
            <Link
              href="/admin/jadwal"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#005AA9] hover:underline"
            >
              Kelola Semua
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3 pt-5">
            {data.events.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-6 text-center text-xs text-slate-500">
                Belum ada kegiatan terdaftar.
              </p>
            ) : (
              data.events.slice(0, 5).map((evt) => (
                <div
                  key={evt.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 transition hover:bg-white hover:shadow-2xs"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {evt.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatDateID(evt.start_at)}
                      {evt.location ? ` • ${evt.location}` : ""}
                    </p>
                  </div>
                  <Badge variant={evt.status === "published" ? "success" : "muted"}>
                    {evt.status === "published" ? "Terbit" : "Draf"}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-4">
            <CardTitle className="flex items-center gap-2">
              <History className="h-4 w-4 text-[#005AA9]" />
              Log Aktivitas Admin
            </CardTitle>
            <Link
              href="/admin/pengaturan"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#005AA9] hover:underline"
            >
              Selengkapnya
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3 pt-5">
            {data.logs.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-6 text-center text-xs text-slate-500">
                Belum ada catatan aktivitas perubahan data.
              </p>
            ) : (
              data.logs.slice(0, 6).map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 text-xs"
                >
                  <div>
                    <span className="font-bold text-slate-900">{log.actor_name}</span>{" "}
                    <span className="text-slate-600">
                      melakukan <strong className="uppercase">{log.action}</strong> pada{" "}
                      <code className="font-mono">{log.entity_type}</code>
                    </span>
                  </div>
                  <span className="shrink-0 text-[11px] text-slate-400">
                    {formatDateID(log.created_at, true)}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
