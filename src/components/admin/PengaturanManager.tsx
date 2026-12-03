"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Upload, UserPlus, Shield, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import {
  createAdminUserAction,
  saveFooterSettingsAction,
  saveHeroSettingsAction,
  toggleAdminActiveAction,
} from "@/lib/admin-actions";
import { uploadImageToBucket } from "@/lib/upload-image";
import { formatDateID } from "@/lib/utils";
import type {
  ActivityLog,
  FooterSettings,
  HeroSettings,
  Profile,
} from "@/types/database";

export function PengaturanManager({
  initialHero,
  initialFooter,
  profiles,
  currentProfile,
  logs,
}: {
  initialHero: HeroSettings;
  initialFooter: FooterSettings;
  profiles: Profile[];
  currentProfile: Profile | null;
  logs: ActivityLog[];
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [hero, setHero] = React.useState<HeroSettings>(initialHero);
  const [footer, setFooter] = React.useState<FooterSettings>(initialFooter);
  const [savingHero, setSavingHero] = React.useState(false);
  const [savingFooter, setSavingFooter] = React.useState(false);
  const [uploadingHero, setUploadingHero] = React.useState(false);

  // Admin modal
  const [adminModalOpen, setAdminModalOpen] = React.useState(false);
  const [newEmail, setNewEmail] = React.useState("");
  const [newFullName, setNewFullName] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [newRole, setNewRole] = React.useState<"admin" | "super_admin">("admin");
  const [creatingAdmin, setCreatingAdmin] = React.useState(false);

  const isSuperAdmin = currentProfile?.role === "super_admin";

  const handleSaveHero = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingHero(true);
    const res = await saveHeroSettingsAction(hero);
    setSavingHero(false);
    if (!res.ok) {
      toast({ title: "Gagal menyimpan Hero", description: res.error, type: "error" });
      return;
    }
    toast({ title: "Konten Hero diperbarui", type: "success" });
    router.refresh();
  };

  const handleHeroImageUpload = async (file: File) => {
    setUploadingHero(true);
    try {
      const uploaded = await uploadImageToBucket("site", "hero", file, {
        maxWidthOrHeight: 1920,
        maxSizeMB: 0.4,
      });
      setHero((prev) => ({ ...prev, image_url: uploaded.path }));
      toast({ title: "Gambar hero diunggah — klik Simpan Hero untuk menerapkan", type: "success" });
    } catch (err) {
      toast({
        title: "Gagal mengunggah gambar",
        description: err instanceof Error ? err.message : "Error",
        type: "error",
      });
    } finally {
      setUploadingHero(false);
    }
  };

  const handleSaveFooter = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingFooter(true);
    const res = await saveFooterSettingsAction(footer);
    setSavingFooter(false);
    if (!res.ok) {
      toast({ title: "Gagal menyimpan Footer", description: res.error, type: "error" });
      return;
    }
    toast({ title: "Informasi Footer diperbarui", type: "success" });
    router.refresh();
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingAdmin(true);
    const res = await createAdminUserAction({
      email: newEmail,
      full_name: newFullName,
      password: newPassword,
      role: newRole,
    });
    setCreatingAdmin(false);
    if (!res.ok) {
      toast({ title: "Gagal menambah admin", description: res.error, type: "error" });
      return;
    }
    toast({ title: "Akun admin baru dibuat", type: "success" });
    setNewEmail("");
    setNewFullName("");
    setNewPassword("");
    setAdminModalOpen(false);
    router.refresh();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Pengaturan Situs & Admin
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Sesuaikan konten hero, informasi kontak kantor di footer, akun admin, dan pantau log aktivitas (F-36 – F-38).
        </p>
      </div>

      {/* Hero Settings (F-36) */}
      <Card>
        <CardHeader>
          <CardTitle>Konten Hero Landing Page</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveHero} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Label Lencana (Badge)
                </label>
                <Input
                  value={hero.badge}
                  onChange={(e) => setHero({ ...hero, badge: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Gambar Hero (URL atau Unggah Baru)
                </label>
                <div className="flex gap-2">
                  <Input
                    value={hero.image_url}
                    onChange={(e) => setHero({ ...hero, image_url: e.target.value })}
                  />
                  <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-50">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingHero ? "..." : "Unggah"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleHeroImageUpload(f);
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Judul Utama Hero
              </label>
              <Input
                value={hero.title}
                onChange={(e) => setHero({ ...hero, title: e.target.value })}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Subjudul Hero
              </label>
              <Textarea
                value={hero.subtitle}
                onChange={(e) => setHero({ ...hero, subtitle: e.target.value })}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Teks Tombol Utama
                </label>
                <Input
                  value={hero.primary_cta_label}
                  onChange={(e) =>
                    setHero({ ...hero, primary_cta_label: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Teks Tombol Kedua
                </label>
                <Input
                  value={hero.secondary_cta_label}
                  onChange={(e) =>
                    setHero({ ...hero, secondary_cta_label: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={savingHero || uploadingHero}>
                {savingHero ? "Menyimpan..." : "Simpan Konten Hero"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Footer Settings (F-36) */}
      <Card>
        <CardHeader>
          <CardTitle>Informasi Kantor & Footer</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveFooter} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Nama Instansi / Unit
                </label>
                <Input
                  value={footer.office_name}
                  onChange={(e) =>
                    setFooter({ ...footer, office_name: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Telepon Kantor
                </label>
                <Input
                  value={footer.phone}
                  onChange={(e) => setFooter({ ...footer, phone: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Alamat Lengkap
              </label>
              <Input
                value={footer.address}
                onChange={(e) => setFooter({ ...footer, address: e.target.value })}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Email Resmi
                </label>
                <Input
                  type="email"
                  value={footer.email}
                  onChange={(e) => setFooter({ ...footer, email: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  URL Embed Peta (Google Maps)
                </label>
                <Input
                  value={footer.map_embed_url}
                  onChange={(e) =>
                    setFooter({ ...footer, map_embed_url: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Website BPS
                </label>
                <Input
                  value={footer.website}
                  onChange={(e) => setFooter({ ...footer, website: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Instagram
                </label>
                <Input
                  value={footer.instagram}
                  onChange={(e) =>
                    setFooter({ ...footer, instagram: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  YouTube
                </label>
                <Input
                  value={footer.youtube}
                  onChange={(e) => setFooter({ ...footer, youtube: e.target.value })}
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={savingFooter}>
                {savingFooter ? "Menyimpan..." : "Simpan Informasi Footer"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Admin Users (F-37) */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-[#005AA9]" />
            Kelola Akun Admin
          </CardTitle>
          {isSuperAdmin && (
            <Button size="sm" onClick={() => setAdminModalOpen(true)}>
              <UserPlus className="h-4 w-4" />
              Tambah Admin
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {profiles.length === 0 ? (
            <p className="text-xs text-slate-500">
              Daftar akun admin akan tampil setelah Supabase Auth terhubung.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {profiles.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">{p.full_name}</p>
                    <p className="text-xs text-slate-500">
                      Peran: {p.role === "super_admin" ? "Super Admin" : "Admin"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={p.is_active ? "success" : "muted"}>
                      {p.is_active ? "Aktif" : "Nonaktif"}
                    </Badge>
                    {isSuperAdmin && p.id !== currentProfile?.id && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          const res = await toggleAdminActiveAction(
                            p.id,
                            !p.is_active
                          );
                          if (res.ok) {
                            toast({
                              title: p.is_active
                                ? "Admin dinonaktifkan"
                                : "Admin diaktifkan",
                              type: "success",
                            });
                            router.refresh();
                          } else {
                            toast({
                              title: "Gagal",
                              description: res.error,
                              type: "error",
                            });
                          }
                        }}
                      >
                        {p.is_active ? "Nonaktifkan" : "Aktifkan"}
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Activity Logs (F-38) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5 text-[#F58220]" />
            Log Aktivitas Perubahan Data
          </CardTitle>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <p className="text-xs text-slate-500">Belum ada catatan aktivitas.</p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {logs.map((l) => (
                <div
                  key={l.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                >
                  <span>
                    <strong className="text-slate-900">{l.actor_name}</strong> —{" "}
                    <span className="uppercase font-semibold text-[#005AA9]">
                      {l.action}
                    </span>{" "}
                    pada <code className="font-mono">{l.entity_type}</code>
                  </span>
                  <span className="text-slate-400">
                    {formatDateID(l.created_at, true)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Admin User Modal */}
      <Dialog
        open={adminModalOpen}
        onOpenChange={setAdminModalOpen}
        title="Tambah Akun Admin Baru"
      >
        <form onSubmit={handleCreateAdmin} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Nama Lengkap *
            </label>
            <Input
              required
              value={newFullName}
              onChange={(e) => setNewFullName(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Email *
            </label>
            <Input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Kata Sandi Awal (min. 8 karakter) *
            </label>
            <Input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Peran
            </label>
            <Select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as "admin" | "super_admin")}
            >
              <option value="admin">Admin</option>
              <option value="super_admin">Super Admin</option>
            </Select>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setAdminModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={creatingAdmin}>
              {creatingAdmin ? "Membuat..." : "Buat Akun"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
