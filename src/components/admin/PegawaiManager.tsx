"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Eye, Search, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { OrgChartView } from "@/components/sections/OrgChartView";
import { useToast } from "@/components/ui/toast";
import { deleteEmployeeAction, saveEmployeeAction } from "@/lib/admin-actions";
import { uploadImageToBucket } from "@/lib/upload-image";
import { getInitials } from "@/lib/utils";
import type { Employee } from "@/types/database";

export function PegawaiManager({
  initialEmployees,
}: {
  initialEmployees: Employee[];
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [search, setSearch] = React.useState("");
  const [modalOpen, setModalOpen] = React.useState(false);
  const [previewOpen, setPreviewOpen] = React.useState(false);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [uploadingPhoto, setUploadingPhoto] = React.useState(false);

  // Form fields
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [fullName, setFullName] = React.useState("");
  const [nip, setNip] = React.useState("");
  const [position, setPosition] = React.useState("");
  const [unit, setUnit] = React.useState("");
  const [parentId, setParentId] = React.useState("");
  const [photoPath, setPhotoPath] = React.useState("");
  const [sortOrder, setSortOrder] = React.useState(0);
  const [showNip, setShowNip] = React.useState(false);
  const [isActive, setIsActive] = React.useState(true);

  const openCreateModal = () => {
    setEditingId(null);
    setFullName("");
    setNip("");
    setPosition("");
    setUnit("");
    setParentId("");
    setPhotoPath("");
    setSortOrder(0);
    setShowNip(false);
    setIsActive(true);
    setModalOpen(true);
  };

  const openEditModal = (emp: Employee) => {
    setEditingId(emp.id);
    setFullName(emp.full_name);
    setNip(emp.nip || "");
    setPosition(emp.position);
    setUnit(emp.unit);
    setParentId(emp.parent_id || "");
    setPhotoPath(emp.photo_path || "");
    setSortOrder(emp.sort_order);
    setShowNip(emp.show_nip);
    setIsActive(emp.is_active);
    setModalOpen(true);
  };

  const handlePhotoUpload = async (file: File) => {
    setUploadingPhoto(true);
    try {
      const uploaded = await uploadImageToBucket("employees", "profiles", file, {
        maxWidthOrHeight: 600,
        maxSizeMB: 0.2,
      });
      setPhotoPath(uploaded.path);
      toast({ title: "Foto pegawai diunggah", type: "success" });
    } catch (err) {
      toast({
        title: "Gagal mengunggah foto",
        description: err instanceof Error ? err.message : "Error",
        type: "error",
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await saveEmployeeAction(editingId, {
      full_name: fullName,
      nip: nip || null,
      position,
      unit,
      parent_id: parentId || null,
      photo_path: photoPath || null,
      sort_order: sortOrder,
      show_nip: showNip,
      is_active: isActive,
    });
    setSaving(false);

    if (!res.ok) {
      toast({ title: "Gagal menyimpan pegawai", description: res.error, type: "error" });
      return;
    }

    toast({
      title: editingId ? "Data pegawai diperbarui" : "Pegawai ditambahkan",
      type: "success",
    });
    setModalOpen(false);
    router.refresh();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setSaving(true);
    const res = await deleteEmployeeAction(deleteId);
    setSaving(false);
    if (!res.ok) {
      toast({ title: "Gagal menghapus", description: res.error, type: "error" });
      return;
    }
    toast({ title: "Pegawai dihapus", type: "success" });
    setDeleteId(null);
    router.refresh();
  };

  const employeeNameMap = React.useMemo(() => {
    const m = new Map<string, string>();
    for (const e of initialEmployees) m.set(e.id, e.full_name);
    return m;
  }, [initialEmployees]);

  const filtered = initialEmployees.filter(
    (e) =>
      e.full_name.toLowerCase().includes(search.toLowerCase()) ||
      e.position.toLowerCase().includes(search.toLowerCase()) ||
      e.unit.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Kelola Bagan Karyawan
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Atur struktur berjenjang Biro SDM, relasi atasan langsung, serta visibilitas NIP (F-34).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setPreviewOpen(true)}>
            <Eye className="h-4 w-4" />
            Pratinjau Bagan
          </Button>
          <Button onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            Tambah Pegawai
          </Button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-base font-bold text-slate-900">
            Daftar Pegawai ({filtered.length})
          </h2>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Cari nama, jabatan, atau unit..."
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
                <th className="py-3 pr-4">Pegawai</th>
                <th className="py-3 pr-4">Jabatan & Unit</th>
                <th className="py-3 pr-4">Atasan Langsung</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((emp) => (
                <tr key={emp.id} className="hover:bg-slate-50">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      {emp.photo_path ? (
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-slate-200">
                          <Image
                            src={emp.photo_path}
                            alt={emp.full_name}
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#005AA9]/10 text-xs font-extrabold text-[#005AA9]">
                          {getInitials(emp.full_name)}
                        </div>
                      )}
                      <div>
                        <p className="font-bold text-slate-900">{emp.full_name}</p>
                        {emp.nip && (
                          <p className="font-mono text-[11px] text-slate-400">
                            {emp.nip} ({emp.show_nip ? "Tampil" : "Tersembunyi"})
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <p className="font-medium text-slate-800">{emp.position}</p>
                    <p className="text-xs text-slate-500">{emp.unit}</p>
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-600">
                    {emp.parent_id ? employeeNameMap.get(emp.parent_id) || "-" : "Pimpinan Tertinggi"}
                  </td>
                  <td className="py-3 pr-4">
                    <Badge variant={emp.is_active ? "success" : "muted"}>
                      {emp.is_active ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditModal(emp)}
                        aria-label="Edit pegawai"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteId(emp.id)}
                        aria-label="Hapus pegawai"
                        className="text-red-600 hover:bg-red-50"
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

      {/* Add/Edit Employee Modal */}
      <Dialog
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingId ? "Edit Data Pegawai" : "Tambah Pegawai ke Bagan"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Nama Lengkap & Gelar *
            </label>
            <Input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Contoh: Dr. Eni Lestariningsih, S.Si., M.A."
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Jabatan *
              </label>
              <Input
                required
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="Kepala Bagian / Ketua Tim"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Unit / Bagian *
              </label>
              <Input
                required
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="Bagian Pengembangan Karier"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                NIP (Opsional)
              </label>
              <Input
                value={nip}
                onChange={(e) => setNip(e.target.value)}
                placeholder="197208141994122001"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Urutan Tampil
              </label>
              <Input
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Atasan Langsung
            </label>
            <Select value={parentId} onChange={(e) => setParentId(e.target.value)}>
              <option value="">-- Tidak ada (Pimpinan Tertinggi) --</option>
              {initialEmployees
                .filter((e) => e.id !== editingId)
                .map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.full_name} ({e.position})
                  </option>
                ))}
            </Select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Foto Pegawai (Opsional — Inisial digunakan jika kosong)
            </label>
            <div className="flex items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
                <Upload className="h-3.5 w-3.5" />
                {uploadingPhoto ? "Mengunggah..." : "Unggah Foto"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handlePhotoUpload(f);
                  }}
                />
              </label>
              {photoPath && (
                <button
                  type="button"
                  onClick={() => setPhotoPath("")}
                  className="text-xs text-red-600 hover:underline"
                >
                  Hapus foto
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={showNip}
                onChange={(e) => setShowNip(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              Tampilkan NIP ke publik
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              Pegawai aktif
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={saving || uploadingPhoto}>
              {saving ? "Menyimpan..." : "Simpan Pegawai"}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Live Org Chart Preview Modal (F-34: pratinjau bagan sebelum terbit) */}
      <Dialog
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        title="Pratinjau Bagan Karyawan (Pegawai Aktif)"
        className="max-w-6xl"
      >
        <OrgChartView employees={initialEmployees.filter((e) => e.is_active)} />
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Hapus Data Pegawai?"
        description="Bawahan langsung pegawai ini akan menjadi tanpa atasan hingga diatur ulang."
        loading={saving}
        onConfirm={handleDelete}
      />
    </div>
  );
}
