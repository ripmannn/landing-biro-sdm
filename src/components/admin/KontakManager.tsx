"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Upload, MessageCircle, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { useToast } from "@/components/ui/toast";
import {
  deleteContactPersonAction,
  saveContactPersonAction,
} from "@/lib/admin-actions";
import { uploadImageToBucket } from "@/lib/upload-image";
import { formatWhatsAppLink, getInitials } from "@/lib/utils";
import type { ContactPerson } from "@/types/database";

export function KontakManager({
  initialContacts,
}: {
  initialContacts: ContactPerson[];
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [modalOpen, setModalOpen] = React.useState(false);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [uploadingPhoto, setUploadingPhoto] = React.useState(false);

  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [fullName, setFullName] = React.useState("");
  const [position, setPosition] = React.useState("");
  const [phoneWhatsapp, setPhoneWhatsapp] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [photoPath, setPhotoPath] = React.useState("");
  const [sortOrder, setSortOrder] = React.useState(0);
  const [isActive, setIsActive] = React.useState(true);

  const openCreateModal = () => {
    setEditingId(null);
    setFullName("");
    setPosition("");
    setPhoneWhatsapp("");
    setEmail("");
    setPhotoPath("");
    setSortOrder(0);
    setIsActive(true);
    setModalOpen(true);
  };

  const openEditModal = (cp: ContactPerson) => {
    setEditingId(cp.id);
    setFullName(cp.full_name);
    setPosition(cp.position);
    setPhoneWhatsapp(cp.phone_whatsapp);
    setEmail(cp.email || "");
    setPhotoPath(cp.photo_path || "");
    setSortOrder(cp.sort_order);
    setIsActive(cp.is_active);
    setModalOpen(true);
  };

  const handlePhotoUpload = async (file: File) => {
    setUploadingPhoto(true);
    try {
      const uploaded = await uploadImageToBucket("site", "contacts", file, {
        maxWidthOrHeight: 500,
        maxSizeMB: 0.2,
      });
      setPhotoPath(uploaded.path);
      toast({ title: "Foto narahubung diunggah", type: "success" });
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
    const res = await saveContactPersonAction(editingId, {
      full_name: fullName,
      position,
      phone_whatsapp: phoneWhatsapp,
      email: email || null,
      photo_path: photoPath || null,
      sort_order: sortOrder,
      is_active: isActive,
    });
    setSaving(false);

    if (!res.ok) {
      toast({ title: "Gagal menyimpan narahubung", description: res.error, type: "error" });
      return;
    }

    toast({
      title: editingId ? "Narahubung diperbarui" : "Narahubung ditambahkan",
      type: "success",
    });
    setModalOpen(false);
    router.refresh();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setSaving(true);
    const res = await deleteContactPersonAction(deleteId);
    setSaving(false);
    if (!res.ok) {
      toast({ title: "Gagal menghapus", description: res.error, type: "error" });
      return;
    }
    toast({ title: "Narahubung dihapus", type: "success" });
    setDeleteId(null);
    router.refresh();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Kelola Contact Person
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Daftar narahubung resmi Biro SDM BPS yang tampil di halaman utama (F-35).
          </p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          Tambah Narahubung
        </Button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {initialContacts.map((cp) => (
          <div
            key={cp.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  {cp.photo_path ? (
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-slate-200">
                      <Image
                        src={cp.photo_path}
                        alt={cp.full_name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#005AA9]/10 text-sm font-extrabold text-[#005AA9]">
                      {getInitials(cp.full_name)}
                    </div>
                  )}
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">{cp.full_name}</h2>
                    <p className="text-xs text-slate-600">{cp.position}</p>
                  </div>
                </div>
                <Badge variant={cp.is_active ? "success" : "muted"}>
                  {cp.is_active ? "Aktif" : "Nonaktif"}
                </Badge>
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                <p className="flex items-center gap-1.5">
                  <MessageCircle className="h-3.5 w-3.5 text-[#6DBE45]" />
                  <a
                    href={formatWhatsAppLink(cp.phone_whatsapp)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {cp.phone_whatsapp}
                  </a>
                </p>
                {cp.email && (
                  <p className="flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-[#005AA9]" />
                    <span>{cp.email}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-1 border-t border-slate-100 pt-3">
              <Button
                size="sm"
                variant="outline"
                onClick={() => openEditModal(cp)}
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="text-red-600 hover:bg-red-50"
                onClick={() => setDeleteId(cp.id)}
                aria-label="Hapus narahubung"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingId ? "Edit Narahubung" : "Tambah Narahubung"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Nama Lengkap *
            </label>
            <Input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Contoh: Nadia Putri Permatasari"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Jabatan / Bidang Layanan *
            </label>
            <Input
              required
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              placeholder="Contoh: Layanan Mutasi & Kepangkatan"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Nomor WhatsApp *
              </label>
              <Input
                required
                value={phoneWhatsapp}
                onChange={(e) => setPhoneWhatsapp(e.target.value)}
                placeholder="081234567890"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Email
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="layanan.sdm@bps.go.id"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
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
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300"
                />
                Tampilkan di halaman publik
              </label>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Foto Narahubung (Opsional)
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

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={saving || uploadingPhoto}>
              {saving ? "Menyimpan..." : "Simpan Narahubung"}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Hapus Narahubung?"
        description="Narahubung ini tidak akan ditampilkan lagi pada landing page."
        loading={saving}
        onConfirm={handleDelete}
      />
    </div>
  );
}
