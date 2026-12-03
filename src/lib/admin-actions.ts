"use server";

import { revalidatePath } from "next/cache";
import { isSupabaseConfigured } from "./supabase/config";
import { createClient, createServiceRoleClient } from "./supabase/server";
import {
  adminUserSchema,
  albumSchema,
  categorySchema,
  contactPersonSchema,
  employeeSchema,
  eventSchema,
  footerSettingsSchema,
  heroSettingsSchema,
} from "./validations";
import { slugify } from "./utils";

type ActionResult<T = unknown> =
  | { ok: true; data?: T }
  | { ok: false; error: string };

async function requireActiveAdmin() {
  if (!isSupabaseConfigured()) {
    return {
      ok: false as const,
      error:
        "Mode Pratinjau aktif: Konfigurasikan .env.local dengan kredensial Supabase untuk menyimpan perubahan ke database.",
    };
  }
  const supabase = await createClient();
  if (!supabase) {
    return { ok: false as const, error: "Koneksi Supabase tidak tersedia." };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false as const, error: "Sesi berakhir. Silakan login kembali." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile || !profile.is_active) {
    return {
      ok: false as const,
      error: "Akun admin tidak aktif atau tidak memiliki akses.",
    };
  }

  return { ok: true as const, supabase, user, profile };
}

async function logActivity(
  supabase: NonNullable<Awaited<ReturnType<typeof createClient>>>,
  actorId: string,
  actorName: string,
  action: string,
  entityType: string,
  entityId: string | null,
  details: Record<string, unknown> = {}
) {
  await supabase.from("activity_logs").insert({
    actor_id: actorId,
    actor_name: actorName,
    action,
    entity_type: entityType,
    entity_id: entityId,
    details,
  });
}

function revalidatePublicPages() {
  revalidatePath("/");
  revalidatePath("/bagan-karyawan");
  revalidatePath("/album");
  revalidatePath("/admin");
  revalidatePath("/admin/jadwal");
  revalidatePath("/admin/album");
  revalidatePath("/admin/pegawai");
  revalidatePath("/admin/kontak");
  revalidatePath("/admin/pengaturan");
}

// ---------- EVENTS (F-32) ----------
export async function saveEventAction(
  id: string | null,
  input: unknown
): Promise<ActionResult> {
  const auth = await requireActiveAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = eventSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Data kegiatan tidak valid" };
  }

  const v = parsed.data;
  const baseSlug = slugify(v.title) || "kegiatan";
  const uniqueSlug = id ? undefined : `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

  const payload = {
    title: v.title,
    description: v.description || null,
    category_id: v.category_id || null,
    start_at: v.start_at,
    end_at: v.end_at || null,
    is_all_day: v.is_all_day,
    location: v.location || null,
    status: v.status,
  };

  if (id) {
    const { error } = await auth.supabase
      .from("events")
      .update(payload)
      .eq("id", id);
    if (error) return { ok: false, error: error.message };
    await logActivity(auth.supabase, auth.user.id, auth.profile.full_name, "update", "events", id, { title: v.title });
  } else {
    const { data, error } = await auth.supabase
      .from("events")
      .insert({ ...payload, slug: uniqueSlug, created_by: auth.user.id })
      .select("id")
      .single();
    if (error) return { ok: false, error: error.message };
    await logActivity(auth.supabase, auth.user.id, auth.profile.full_name, "create", "events", data?.id ?? null, { title: v.title });
  }

  revalidatePublicPages();
  return { ok: true };
}

export async function deleteEventAction(id: string): Promise<ActionResult> {
  const auth = await requireActiveAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { error } = await auth.supabase.from("events").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(auth.supabase, auth.user.id, auth.profile.full_name, "delete", "events", id);
  revalidatePublicPages();
  return { ok: true };
}

export async function createCategoryAction(input: unknown): Promise<ActionResult> {
  const auth = await requireActiveAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Kategori tidak valid" };
  }

  const { error } = await auth.supabase.from("event_categories").insert(parsed.data);
  if (error) return { ok: false, error: error.message };
  revalidatePublicPages();
  return { ok: true };
}

// ---------- ALBUMS & PHOTOS (F-33) ----------
export async function saveAlbumAction(
  id: string | null,
  input: unknown
): Promise<ActionResult<{ id: string; slug: string }>> {
  const auth = await requireActiveAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = albumSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Data album tidak valid" };
  }

  const v = parsed.data;
  const payload = {
    title: v.title,
    description: v.description || null,
    event_date: v.event_date,
    event_id: v.event_id || null,
    status: v.status,
  };

  if (id) {
    const { data, error } = await auth.supabase
      .from("albums")
      .update(payload)
      .eq("id", id)
      .select("id, slug")
      .single();
    if (error) return { ok: false, error: error.message };
    await logActivity(auth.supabase, auth.user.id, auth.profile.full_name, "update", "albums", id, { title: v.title });
    revalidatePublicPages();
    revalidatePath(`/album/${data.slug}`);
    return { ok: true, data };
  } else {
    const slug = `${slugify(v.title) || "album"}-${Date.now().toString(36).slice(-4)}`;
    const { data, error } = await auth.supabase
      .from("albums")
      .insert({ ...payload, slug })
      .select("id, slug")
      .single();
    if (error) return { ok: false, error: error.message };
    await logActivity(auth.supabase, auth.user.id, auth.profile.full_name, "create", "albums", data.id, { title: v.title });
    revalidatePublicPages();
    return { ok: true, data };
  }
}

export async function deleteAlbumAction(id: string): Promise<ActionResult> {
  const auth = await requireActiveAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { data: photos } = await auth.supabase
    .from("photos")
    .select("storage_path")
    .eq("album_id", id);

  if (photos && photos.length > 0) {
    const paths = photos
      .map((p) => p.storage_path)
      .filter((p) => !p.startsWith("/") && !p.startsWith("http"));
    if (paths.length > 0) {
      await auth.supabase.storage.from("albums").remove(paths);
    }
  }

  const { error } = await auth.supabase.from("albums").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(auth.supabase, auth.user.id, auth.profile.full_name, "delete", "albums", id);
  revalidatePublicPages();
  return { ok: true };
}

export async function registerUploadedPhotoAction(input: {
  album_id: string;
  storage_path: string;
  caption?: string;
  width?: number;
  height?: number;
  sort_order: number;
  setAsCoverIfEmpty?: boolean;
}): Promise<ActionResult<{ id: string }>> {
  const auth = await requireActiveAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { data, error } = await auth.supabase
    .from("photos")
    .insert({
      album_id: input.album_id,
      storage_path: input.storage_path,
      caption: input.caption || null,
      width: input.width ?? null,
      height: input.height ?? null,
      sort_order: input.sort_order,
    })
    .select("id")
    .single();

  if (error) return { ok: false, error: error.message };

  if (input.setAsCoverIfEmpty) {
    await auth.supabase
      .from("albums")
      .update({ cover_photo_id: data.id })
      .eq("id", input.album_id)
      .is("cover_photo_id", null);
  }

  revalidatePublicPages();
  return { ok: true, data };
}

export async function updatePhotoMetaAction(
  photoId: string,
  updates: { caption?: string; sort_order?: number }
): Promise<ActionResult> {
  const auth = await requireActiveAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { error } = await auth.supabase
    .from("photos")
    .update(updates)
    .eq("id", photoId);

  if (error) return { ok: false, error: error.message };
  revalidatePublicPages();
  return { ok: true };
}

export async function setAlbumCoverAction(
  albumId: string,
  photoId: string
): Promise<ActionResult> {
  const auth = await requireActiveAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { error } = await auth.supabase
    .from("albums")
    .update({ cover_photo_id: photoId })
    .eq("id", albumId);

  if (error) return { ok: false, error: error.message };
  revalidatePublicPages();
  return { ok: true };
}

export async function deletePhotoAction(
  photoId: string,
  storagePath: string
): Promise<ActionResult> {
  const auth = await requireActiveAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  if (storagePath && !storagePath.startsWith("/") && !storagePath.startsWith("http")) {
    await auth.supabase.storage.from("albums").remove([storagePath]);
  }

  const { error } = await auth.supabase.from("photos").delete().eq("id", photoId);
  if (error) return { ok: false, error: error.message };

  revalidatePublicPages();
  return { ok: true };
}

// ---------- EMPLOYEES (F-34) ----------
export async function saveEmployeeAction(
  id: string | null,
  input: unknown
): Promise<ActionResult> {
  const auth = await requireActiveAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = employeeSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Data pegawai tidak valid" };
  }

  const v = parsed.data;
  if (id && v.parent_id === id) {
    return { ok: false, error: "Pegawai tidak boleh menjadi atasan bagi dirinya sendiri." };
  }

  const payload = {
    full_name: v.full_name,
    nip: v.nip || null,
    position: v.position,
    unit: v.unit,
    parent_id: v.parent_id || null,
    photo_path: v.photo_path || null,
    sort_order: v.sort_order,
    show_nip: v.show_nip,
    is_active: v.is_active,
  };

  if (id) {
    const { error } = await auth.supabase
      .from("employees")
      .update(payload)
      .eq("id", id);
    if (error) return { ok: false, error: error.message };
    await logActivity(auth.supabase, auth.user.id, auth.profile.full_name, "update", "employees", id, { full_name: v.full_name });
  } else {
    const { data, error } = await auth.supabase
      .from("employees")
      .insert(payload)
      .select("id")
      .single();
    if (error) return { ok: false, error: error.message };
    await logActivity(auth.supabase, auth.user.id, auth.profile.full_name, "create", "employees", data?.id ?? null, { full_name: v.full_name });
  }

  revalidatePublicPages();
  return { ok: true };
}

export async function deleteEmployeeAction(id: string): Promise<ActionResult> {
  const auth = await requireActiveAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { error } = await auth.supabase.from("employees").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(auth.supabase, auth.user.id, auth.profile.full_name, "delete", "employees", id);
  revalidatePublicPages();
  return { ok: true };
}

// ---------- CONTACT PERSONS (F-35) ----------
export async function saveContactPersonAction(
  id: string | null,
  input: unknown
): Promise<ActionResult> {
  const auth = await requireActiveAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = contactPersonSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Data narahubung tidak valid" };
  }

  const v = parsed.data;
  const payload = {
    full_name: v.full_name,
    position: v.position,
    phone_whatsapp: v.phone_whatsapp,
    email: v.email || null,
    photo_path: v.photo_path || null,
    sort_order: v.sort_order,
    is_active: v.is_active,
  };

  if (id) {
    const { error } = await auth.supabase
      .from("contact_persons")
      .update(payload)
      .eq("id", id);
    if (error) return { ok: false, error: error.message };
    await logActivity(auth.supabase, auth.user.id, auth.profile.full_name, "update", "contact_persons", id, { full_name: v.full_name });
  } else {
    const { data, error } = await auth.supabase
      .from("contact_persons")
      .insert(payload)
      .select("id")
      .single();
    if (error) return { ok: false, error: error.message };
    await logActivity(auth.supabase, auth.user.id, auth.profile.full_name, "create", "contact_persons", data?.id ?? null, { full_name: v.full_name });
  }

  revalidatePublicPages();
  return { ok: true };
}

export async function deleteContactPersonAction(id: string): Promise<ActionResult> {
  const auth = await requireActiveAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { error } = await auth.supabase.from("contact_persons").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(auth.supabase, auth.user.id, auth.profile.full_name, "delete", "contact_persons", id);
  revalidatePublicPages();
  return { ok: true };
}

// ---------- SITE SETTINGS (F-36) ----------
export async function saveHeroSettingsAction(input: unknown): Promise<ActionResult> {
  const auth = await requireActiveAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = heroSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Pengaturan hero tidak valid" };
  }

  const { error } = await auth.supabase
    .from("site_settings")
    .upsert({ key: "hero", value: parsed.data }, { onConflict: "key" });

  if (error) return { ok: false, error: error.message };
  await logActivity(auth.supabase, auth.user.id, auth.profile.full_name, "update", "site_settings", "hero");
  revalidatePublicPages();
  return { ok: true };
}

export async function saveFooterSettingsAction(input: unknown): Promise<ActionResult> {
  const auth = await requireActiveAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = footerSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Pengaturan footer tidak valid" };
  }

  const { error } = await auth.supabase
    .from("site_settings")
    .upsert({ key: "footer", value: parsed.data }, { onConflict: "key" });

  if (error) return { ok: false, error: error.message };
  await logActivity(auth.supabase, auth.user.id, auth.profile.full_name, "update", "site_settings", "footer");
  revalidatePublicPages();
  return { ok: true };
}

// ---------- ADMIN USERS (F-37) ----------
export async function createAdminUserAction(input: unknown): Promise<ActionResult> {
  const auth = await requireActiveAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  if (auth.profile.role !== "super_admin") {
    return { ok: false, error: "Hanya Super Admin yang dapat menambah akun admin." };
  }

  const parsed = adminUserSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Data admin tidak valid" };
  }

  const serviceClient = createServiceRoleClient();
  if (!serviceClient) {
    return {
      ok: false,
      error: "SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di environment server.",
    };
  }

  const { data: created, error: authErr } = await serviceClient.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
  });

  if (authErr || !created.user) {
    return { ok: false, error: authErr?.message || "Gagal membuat akun auth admin." };
  }

  const { error: profErr } = await serviceClient.from("profiles").insert({
    id: created.user.id,
    full_name: parsed.data.full_name,
    role: parsed.data.role,
    is_active: true,
  });

  if (profErr) {
    return { ok: false, error: profErr.message };
  }

  await logActivity(auth.supabase, auth.user.id, auth.profile.full_name, "create", "profiles", created.user.id, {
    full_name: parsed.data.full_name,
    role: parsed.data.role,
  });
  revalidatePublicPages();
  return { ok: true };
}

export async function toggleAdminActiveAction(
  profileId: string,
  isActive: boolean
): Promise<ActionResult> {
  const auth = await requireActiveAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  if (auth.profile.role !== "super_admin") {
    return { ok: false, error: "Hanya Super Admin yang dapat mengubah status admin." };
  }

  if (profileId === auth.user.id && !isActive) {
    return { ok: false, error: "Tidak dapat menonaktifkan akun Anda sendiri." };
  }

  const { error } = await auth.supabase
    .from("profiles")
    .update({ is_active: isActive })
    .eq("id", profileId);

  if (error) return { ok: false, error: error.message };
  await logActivity(auth.supabase, auth.user.id, auth.profile.full_name, "update", "profiles", profileId, { is_active: isActive });
  revalidatePublicPages();
  return { ok: true };
}
