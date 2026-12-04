"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import interactionPlugin from "@fullcalendar/react/interaction";
import idLocale from "@fullcalendar/react/locales/id";
import classicTheme from "@fullcalendar/react/themes/classic";
import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/classic/theme.css";
import "@fullcalendar/react/themes/classic/palette.css";
import { Plus, Pencil, Trash2, Search, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { useToast } from "@/components/ui/toast";
import {
  createCategoryAction,
  deleteEventAction,
  saveEventAction,
} from "@/lib/admin-actions";
import { formatDateID, formatTimeRangeID } from "@/lib/utils";
import type { CalendarEvent, EventCategory } from "@/types/database";

function toLocalInputValue(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 16);
}

export function JadwalManager({
  initialEvents,
  categories,
}: {
  initialEvents: CalendarEvent[];
  categories: EventCategory[];
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [search, setSearch] = React.useState("");
  const [modalOpen, setModalOpen] = React.useState(false);
  const [catModalOpen, setCatModalOpen] = React.useState(false);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  // Form state
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [title, setTitle] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");
  const [startAt, setStartAt] = React.useState("");
  const [endAt, setEndAt] = React.useState("");
  const [isAllDay, setIsAllDay] = React.useState(false);
  const [location, setLocation] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [status, setStatus] = React.useState<"draft" | "published">("published");

  // New Category form state
  const [catName, setCatName] = React.useState("");
  const [catColor, setCatColor] = React.useState("#005AA9");

  const openCreateModal = (prefillDate?: string) => {
    setEditingId(null);
    setTitle("");
    setCategoryId(categories[0]?.id || "");
    const baseDate = prefillDate || new Date().toISOString().slice(0, 10);
    setStartAt(`${baseDate}T09:00`);
    setEndAt(`${baseDate}T11:00`);
    setIsAllDay(false);
    setLocation("");
    setDescription("");
    setStatus("published");
    setModalOpen(true);
  };

  const openEditModal = (evt: CalendarEvent) => {
    setEditingId(evt.id);
    setTitle(evt.title);
    setCategoryId(evt.category_id || "");
    setStartAt(toLocalInputValue(evt.start_at));
    setEndAt(toLocalInputValue(evt.end_at));
    setIsAllDay(evt.is_all_day);
    setLocation(evt.location || "");
    setDescription(evt.description || "");
    setStatus(evt.status);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await saveEventAction(editingId, {
      title,
      category_id: categoryId || null,
      start_at: new Date(startAt).toISOString(),
      end_at: endAt ? new Date(endAt).toISOString() : null,
      is_all_day: isAllDay,
      location: location || null,
      description: description || null,
      status,
    });
    setSaving(false);

    if (!res.ok) {
      toast({ title: "Gagal menyimpan kegiatan", description: res.error, type: "error" });
      return;
    }

    toast({
      title: editingId ? "Kegiatan diperbarui" : "Kegiatan ditambahkan",
      type: "success",
    });
    setModalOpen(false);
    router.refresh();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setSaving(true);
    const res = await deleteEventAction(deleteId);
    setSaving(false);
    if (!res.ok) {
      toast({ title: "Gagal menghapus", description: res.error, type: "error" });
      return;
    }
    toast({ title: "Kegiatan dihapus", type: "success" });
    setDeleteId(null);
    router.refresh();
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await createCategoryAction({ name: catName, color: catColor });
    setSaving(false);
    if (!res.ok) {
      toast({ title: "Gagal menambah kategori", description: res.error, type: "error" });
      return;
    }
    toast({ title: "Kategori ditambahkan", type: "success" });
    setCatName("");
    setCatModalOpen(false);
    router.refresh();
  };

  const filtered = initialEvents.filter(
    (e) =>
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      (e.location || "").toLowerCase().includes(search.toLowerCase())
  );

  const calendarEvents = initialEvents.flatMap((evt) => {
    const color = evt.category?.color || "#005AA9";
    return [
      {
        id: `bg-${evt.id}`,
        start: evt.start_at.slice(0, 10),
        end: evt.end_at ? evt.end_at.slice(0, 10) : undefined,
        allDay: true,
        display: "background" as const,
        backgroundColor: color,
      },
      {
        id: evt.id,
        title: evt.status === "draft" ? `[Draf] ${evt.title}` : evt.title,
        start: evt.start_at,
        end: evt.end_at ?? undefined,
        allDay: evt.is_all_day,
        backgroundColor: color,
        borderColor: color,
        textColor: "#ffffff",
        extendedProps: { raw: evt, color },
      },
    ];
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Kelola Jadwal Kegiatan
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Klik tanggal di kalender untuk langsung menambah agenda baru (US-07).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setCatModalOpen(true)}>
            <Tag className="h-4 w-4" />
            Tambah Kategori
          </Button>
          <Button onClick={() => openCreateModal()}>
            <Plus className="h-4 w-4" />
            Tambah Kegiatan
          </Button>
        </div>
      </div>

      {/* Interactive Admin Calendar */}
      <div className="fc-bps-wrapper rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <FullCalendar
          plugins={[classicTheme, dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          locale={idLocale}
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "",
          }}
          height="auto"
          events={calendarEvents}
          eventContent={(arg) => {
            if (arg.event.display === "background") return null;
            const color = (arg.event.extendedProps.color as string) || "#005AA9";
            return (
              <div
                className="flex w-full items-center gap-1.5 overflow-hidden rounded-md px-2 py-0.5 text-[11px] font-bold text-white"
                style={{ backgroundColor: color }}
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-white/90" />
                <span className="truncate">{arg.event.title}</span>
              </div>
            );
          }}
          dateClick={(info) => openCreateModal(info.dateStr.slice(0, 10))}
          eventClick={(info) => {
            if (info.event.display === "background") return;
            openEditModal(info.event.extendedProps.raw as CalendarEvent);
          }}
        />
      </div>

      {/* Table View */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-base font-bold text-slate-900">
            Daftar Kegiatan ({filtered.length})
          </h2>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Cari judul atau lokasi..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
                <th className="py-3 pr-4">Kegiatan</th>
                <th className="py-3 pr-4">Kategori</th>
                <th className="py-3 pr-4">Tanggal & Waktu</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((evt) => (
                <tr key={evt.id} className="hover:bg-slate-50">
                  <td className="py-3 pr-4">
                    <p className="font-bold text-slate-900">{evt.title}</p>
                    {evt.location && (
                      <p className="text-xs text-slate-500">{evt.location}</p>
                    )}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
                      style={{ backgroundColor: evt.category?.color || "#005AA9" }}
                    >
                      {evt.category?.name || "Umum"}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-600">
                    <p className="font-semibold text-slate-800">
                      {formatDateID(evt.start_at)}
                    </p>
                    <p>{formatTimeRangeID(evt.start_at, evt.end_at, evt.is_all_day)}</p>
                  </td>
                  <td className="py-3 pr-4">
                    <Badge variant={evt.status === "published" ? "success" : "muted"}>
                      {evt.status === "published" ? "Terbit" : "Draf"}
                    </Badge>
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditModal(evt)}
                        aria-label="Edit kegiatan"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteId(evt.id)}
                        aria-label="Hapus kegiatan"
                        className="text-red-600 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Event Form Modal */}
      <Dialog
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingId ? "Edit Kegiatan" : "Tambah Kegiatan Baru"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Judul Kegiatan *
            </label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Rapat Koordinasi SDM Triwulan I"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Kategori
              </label>
              <Select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="">-- Pilih Kategori --</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Status Publikasi
              </label>
              <Select
                value={status}
                onChange={(e) => setStatus(e.target.value as "draft" | "published")}
              >
                <option value="published">Terbit (Tampil di Publik)</option>
                <option value="draft">Draf (Disembunyikan)</option>
              </Select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={isAllDay}
              onChange={(e) => setIsAllDay(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#005AA9]"
            />
            Kegiatan sepanjang hari
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Waktu Mulai *
              </label>
              <Input
                type="datetime-local"
                required
                value={startAt}
                onChange={(e) => setStartAt(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Waktu Selesai
              </label>
              <Input
                type="datetime-local"
                value={endAt}
                onChange={(e) => setEndAt(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Lokasi / Tautan Rapat
            </label>
            <Input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Ruang Rapat Biro SDM Lt. 4 / Zoom"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Deskripsi
            </label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ringkasan agenda, peserta, atau catatan penting..."
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Menyimpan..." : "Simpan Kegiatan"}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Add Category Modal */}
      <Dialog
        open={catModalOpen}
        onOpenChange={setCatModalOpen}
        title="Tambah Kategori Kegiatan"
      >
        <form onSubmit={handleAddCategory} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Nama Kategori
            </label>
            <Input
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="Contoh: Sosialisasi"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Warna Penanda (Hex)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={catColor}
                onChange={(e) => setCatColor(e.target.value)}
                className="h-10 w-14 cursor-pointer rounded-lg border border-slate-300"
              />
              <Input
                value={catColor}
                onChange={(e) => setCatColor(e.target.value)}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCatModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={saving}>
              Simpan Kategori
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Hapus Kegiatan?"
        description="Kegiatan yang dihapus tidak dapat dikembalikan lagi."
        loading={saving}
        onConfirm={handleDelete}
      />
    </div>
  );
}
