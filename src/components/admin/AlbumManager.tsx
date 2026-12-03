"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  Images,
  Star,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { useToast } from "@/components/ui/toast";
import {
  deleteAlbumAction,
  deletePhotoAction,
  registerUploadedPhotoAction,
  saveAlbumAction,
  setAlbumCoverAction,
  updatePhotoMetaAction,
} from "@/lib/admin-actions";
import { uploadImageToBucket, validateImageFile } from "@/lib/upload-image";
import { formatDateID } from "@/lib/utils";
import type { Album, CalendarEvent, Photo } from "@/types/database";

interface UploadQueueItem {
  id: string;
  fileName: string;
  progress: number;
  status: "pending" | "uploading" | "done" | "error";
  error?: string;
}

export function AlbumManager({
  initialAlbums,
  events,
}: {
  initialAlbums: Album[];
  events: CalendarEvent[];
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [formOpen, setFormOpen] = React.useState(false);
  const [photosAlbumId, setPhotosAlbumId] = React.useState<string | null>(null);
  const [deleteAlbumId, setDeleteAlbumId] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  // Album form state
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [title, setTitle] = React.useState("");
  const [eventDate, setEventDate] = React.useState("");
  const [eventId, setEventId] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [status, setStatus] = React.useState<"draft" | "published">("published");

  // Upload queue state
  const [dragOver, setDragOver] = React.useState(false);
  const [queue, setQueue] = React.useState<UploadQueueItem[]>([]);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const activeAlbum = React.useMemo(
    () => initialAlbums.find((a) => a.id === photosAlbumId) ?? null,
    [initialAlbums, photosAlbumId]
  );

  const openCreateModal = () => {
    setEditingId(null);
    setTitle("");
    setEventDate(new Date().toISOString().slice(0, 10));
    setEventId("");
    setDescription("");
    setStatus("published");
    setFormOpen(true);
  };

  const openEditModal = (alb: Album) => {
    setEditingId(alb.id);
    setTitle(alb.title);
    setEventDate(alb.event_date);
    setEventId(alb.event_id || "");
    setDescription(alb.description || "");
    setStatus(alb.status);
    setFormOpen(true);
  };

  const handleSaveAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await saveAlbumAction(editingId, {
      title,
      event_date: eventDate,
      event_id: eventId || null,
      description: description || null,
      status,
    });
    setSaving(false);

    if (!res.ok) {
      toast({ title: "Gagal menyimpan album", description: res.error, type: "error" });
      return;
    }
    toast({
      title: editingId ? "Album diperbarui" : "Album dibuat",
      type: "success",
    });
    setFormOpen(false);
    if (!editingId && res.data?.id) {
      setPhotosAlbumId(res.data.id);
    }
    router.refresh();
  };

  const handleDeleteAlbum = async () => {
    if (!deleteAlbumId) return;
    setSaving(true);
    const res = await deleteAlbumAction(deleteAlbumId);
    setSaving(false);
    if (!res.ok) {
      toast({ title: "Gagal menghapus album", description: res.error, type: "error" });
      return;
    }
    toast({ title: "Album dihapus", type: "success" });
    setDeleteAlbumId(null);
    router.refresh();
  };

  const handleFilesSelected = async (files: FileList | File[]) => {
    if (!activeAlbum) return;
    const list = Array.from(files);
    if (list.length === 0) return;

    const initialQueue: UploadQueueItem[] = list.map((f) => {
      const err = validateImageFile(f);
      return {
        id: Math.random().toString(36).slice(2),
        fileName: f.name,
        progress: err ? 100 : 10,
        status: err ? "error" : "pending",
        error: err ?? undefined,
      };
    });

    setQueue(initialQueue);

    let nextOrder = (activeAlbum.photos?.length ?? 0) + 1;

    // Upload concurrently in batches of 3 to support 50+ photos reliably
    const validPairs = list
      .map((file, idx) => ({ file, item: initialQueue[idx] }))
      .filter((p) => p.item.status !== "error");

    for (let i = 0; i < validPairs.length; i += 3) {
      const batch = validPairs.slice(i, i + 3);
      await Promise.all(
        batch.map(async ({ file, item }) => {
          const order = nextOrder++;
          setQueue((prev) =>
            prev.map((q) =>
              q.id === item.id ? { ...q, status: "uploading", progress: 45 } : q
            )
          );
          try {
            const uploaded = await uploadImageToBucket("albums", activeAlbum.id, file, {
              maxWidthOrHeight: 1920,
              maxSizeMB: 0.3,
            });
            setQueue((prev) =>
              prev.map((q) => (q.id === item.id ? { ...q, progress: 85 } : q))
            );
            const reg = await registerUploadedPhotoAction({
              album_id: activeAlbum.id,
              storage_path: uploaded.path,
              width: uploaded.width,
              height: uploaded.height,
              sort_order: order,
              setAsCoverIfEmpty: true,
            });
            if (!reg.ok) throw new Error(reg.error);

            setQueue((prev) =>
              prev.map((q) =>
                q.id === item.id ? { ...q, status: "done", progress: 100 } : q
              )
            );
          } catch (err) {
            setQueue((prev) =>
              prev.map((q) =>
                q.id === item.id
                  ? {
                      ...q,
                      status: "error",
                      progress: 100,
                      error: err instanceof Error ? err.message : "Gagal unggah",
                    }
                  : q
              )
            );
          }
        })
      );
    }

    router.refresh();
  };

  const handleUpdateCaption = async (photo: Photo, caption: string) => {
    const res = await updatePhotoMetaAction(photo.id, { caption });
    if (!res.ok) {
      toast({ title: "Gagal memperbarui keterangan", description: res.error, type: "error" });
      return;
    }
    toast({ title: "Keterangan foto disimpan", type: "success" });
    router.refresh();
  };

  const handleMovePhoto = async (photos: Photo[], index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= photos.length) return;
    const current = photos[index];
    const swap = photos[targetIdx];

    await Promise.all([
      updatePhotoMetaAction(current.id, { sort_order: swap.sort_order }),
      updatePhotoMetaAction(swap.id, { sort_order: current.sort_order }),
    ]);
    router.refresh();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Kelola Album & Foto Dokumentasi
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Unggah banyak foto sekaligus (maks. 5 MB/foto, otomatis dikompres ke WebP maks. lebar 1920 px).
          </p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          Buat Album Baru
        </Button>
      </div>

      {/* Album Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {initialAlbums.map((alb) => (
          <div
            key={alb.id}
            className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
          >
            <div>
              <div className="relative aspect-[3/2] w-full bg-slate-100">
                {alb.cover_url ? (
                  <Image
                    src={alb.cover_url}
                    alt={alb.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-400">
                    <Images className="h-10 w-10" />
                  </div>
                )}
                <div className="absolute left-3 top-3">
                  <Badge variant={alb.status === "published" ? "success" : "muted"}>
                    {alb.status === "published" ? "Terbit" : "Draf"}
                  </Badge>
                </div>
                <span className="absolute right-3 top-3 rounded-full bg-slate-900/75 px-2.5 py-1 text-xs font-bold text-white">
                  {alb.photo_count ?? 0} Foto
                </span>
              </div>

              <div className="p-5">
                <p className="text-xs font-semibold text-[#005AA9]">
                  {formatDateID(alb.event_date)}
                </p>
                <h2 className="mt-1 line-clamp-2 text-base font-bold text-slate-900">
                  {alb.title}
                </h2>
                {alb.event_title && (
                  <p className="mt-1 truncate text-xs text-slate-500">
                    Tautan: {alb.event_title}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-3">
              <Button
                size="sm"
                variant="default"
                onClick={() => {
                  setQueue([]);
                  setPhotosAlbumId(alb.id);
                }}
              >
                <Upload className="h-3.5 w-3.5" />
                Kelola Foto
              </Button>
              <div className="flex items-center gap-1">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => openEditModal(alb)}
                  aria-label="Edit album"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setDeleteAlbumId(alb.id)}
                  aria-label="Hapus album"
                  className="text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create/Edit Album Modal */}
      <Dialog
        open={formOpen}
        onOpenChange={setFormOpen}
        title={editingId ? "Edit Album" : "Buat Album Baru"}
      >
        <form onSubmit={handleSaveAlbum} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Judul Album *
            </label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Rakor Kepegawaian Nasional 2026"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Tanggal Kegiatan *
              </label>
              <Input
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Status
              </label>
              <Select
                value={status}
                onChange={(e) => setStatus(e.target.value as "draft" | "published")}
              >
                <option value="published">Terbit</option>
                <option value="draft">Draf</option>
              </Select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Tautkan ke Kegiatan Kalender (Opsional)
            </label>
            <Select value={eventId} onChange={(e) => setEventId(e.target.value)}>
              <option value="">-- Tidak ditautkan --</option>
              {events.map((evt) => (
                <option key={evt.id} value={evt.id}>
                  {formatDateID(evt.start_at)} — {evt.title}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Deskripsi
            </label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Deskripsi singkat kegiatan dalam album ini..."
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Menyimpan..." : "Simpan Album"}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Photo Manager Modal (F-33, US-08) */}
      <Dialog
        open={Boolean(activeAlbum)}
        onOpenChange={(open) => !open && setPhotosAlbumId(null)}
        title={activeAlbum ? `Foto Album: ${activeAlbum.title}` : ""}
        description="Tarik dan lepaskan hingga 50+ foto sekaligus (JPG, PNG, WebP maks. 5 MB per foto)."
        className="max-w-4xl"
      >
        {activeAlbum && (
          <div className="space-y-6">
            {/* Drag & Drop Zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                handleFilesSelected(e.dataTransfer.files);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition ${
                dragOver
                  ? "border-[#005AA9] bg-blue-50"
                  : "border-slate-300 bg-slate-50 hover:border-[#005AA9]"
              }`}
            >
              <Upload className="mx-auto h-8 w-8 text-[#005AA9]" />
              <p className="mt-2 text-sm font-bold text-slate-900">
                Seret & lepaskan banyak foto di sini, atau klik untuk memilih file
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Format: JPG, PNG, WebP • Maksimal 5 MB/foto • Otomatis dikompres ke WebP (maks. 1920 px)
              </p>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files) handleFilesSelected(e.target.files);
                  e.target.value = "";
                }}
              />
            </div>

            {/* Progress Queue */}
            {queue.length > 0 && (
              <div className="max-h-48 space-y-2 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-bold text-slate-700">
                  Progres Unggah ({queue.filter((q) => q.status === "done").length}/
                  {queue.length})
                </p>
                {queue.map((q) => (
                  <div key={q.id} className="space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-medium text-slate-700">
                        {q.fileName}
                      </span>
                      {q.status === "done" && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#6DBE45]" />
                      )}
                      {q.status === "error" && (
                        <span className="inline-flex items-center gap-1 text-red-600">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {q.error}
                        </span>
                      )}
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className={`h-full transition-all ${
                          q.status === "error"
                            ? "bg-red-500"
                            : q.status === "done"
                            ? "bg-[#6DBE45]"
                            : "bg-[#005AA9]"
                        }`}
                        style={{ width: `${q.progress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Existing Photos */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                Daftar Foto ({activeAlbum.photos?.length ?? 0})
              </h3>
              {!activeAlbum.photos || activeAlbum.photos.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-6 text-center text-xs text-slate-500">
                  Belum ada foto pada album ini. Album kosong tidak ditampilkan di halaman publik.
                </p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {activeAlbum.photos.map((photo, idx) => {
                    const isCover = activeAlbum.cover_photo_id === photo.id;
                    return (
                      <div
                        key={photo.id}
                        className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3"
                      >
                        <div className="relative aspect-[3/2] w-full overflow-hidden rounded-lg bg-slate-100">
                          <Image
                            src={photo.storage_path}
                            alt={photo.caption || `Foto ${idx + 1}`}
                            fill
                            sizes="300px"
                            className="object-cover"
                          />
                          {isCover && (
                            <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#F58220] px-2.5 py-0.5 text-[11px] font-bold text-white">
                              <Star className="h-3 w-3" />
                              Sampul
                            </span>
                          )}
                        </div>

                        <Input
                          defaultValue={photo.caption || ""}
                          placeholder="Tulis keterangan foto..."
                          onBlur={(e) => {
                            if (e.target.value !== (photo.caption || "")) {
                              handleUpdateCaption(photo, e.target.value);
                            }
                          }}
                        />

                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1">
                            <Button
                              size="icon"
                              variant="outline"
                              disabled={idx === 0}
                              onClick={() =>
                                handleMovePhoto(activeAlbum.photos!, idx, -1)
                              }
                              aria-label="Geser ke atas"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="icon"
                              variant="outline"
                              disabled={idx === activeAlbum.photos!.length - 1}
                              onClick={() =>
                                handleMovePhoto(activeAlbum.photos!, idx, 1)
                              }
                              aria-label="Geser ke bawah"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </Button>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {!isCover && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={async () => {
                                  const res = await setAlbumCoverAction(
                                    activeAlbum.id,
                                    photo.id
                                  );
                                  if (res.ok) {
                                    toast({ title: "Sampul album diperbarui", type: "success" });
                                    router.refresh();
                                  } else {
                                    toast({ title: "Gagal", description: res.error, type: "error" });
                                  }
                                }}
                              >
                                Jadikan Sampul
                              </Button>
                            )}
                            <Button
                              size="icon"
                              variant="ghost"
                              className="text-red-600 hover:bg-red-50"
                              aria-label="Hapus foto"
                              onClick={async () => {
                                const res = await deletePhotoAction(
                                  photo.id,
                                  photo.storage_path
                                );
                                if (res.ok) {
                                  toast({ title: "Foto dihapus", type: "success" });
                                  router.refresh();
                                } else {
                                  toast({ title: "Gagal menghapus", description: res.error, type: "error" });
                                }
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteAlbumId)}
        onOpenChange={(open) => !open && setDeleteAlbumId(null)}
        title="Hapus Album Beserta Seluruh Fotonya?"
        description="Semua foto di dalam album ini juga akan dihapus permanen."
        loading={saving}
        onConfirm={handleDeleteAlbum}
      />
    </div>
  );
}
