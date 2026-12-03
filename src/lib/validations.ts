import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(6, "Kata sandi minimal 6 karakter"),
});

export const resetPasswordSchema = z.object({
  email: z.string().email("Format email tidak valid"),
});

export const eventSchema = z.object({
  title: z.string().min(3, "Judul minimal 3 karakter").max(200, "Judul maksimal 200 karakter"),
  description: z.string().max(4000).optional().nullable(),
  category_id: z.string().uuid("Kategori tidak valid").optional().nullable(),
  start_at: z.string().min(1, "Tanggal/waktu mulai wajib diisi"),
  end_at: z.string().optional().nullable(),
  is_all_day: z.boolean().default(false),
  location: z.string().max(255).optional().nullable(),
  status: z.enum(["draft", "published"]).default("published"),
});

export const categorySchema = z.object({
  name: z.string().min(2, "Nama kategori minimal 2 karakter").max(80),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Warna harus format hex (#RRGGBB)"),
});

export const albumSchema = z.object({
  title: z.string().min(3, "Judul album minimal 3 karakter").max(200),
  description: z.string().max(2000).optional().nullable(),
  event_date: z.string().min(1, "Tanggal kegiatan wajib diisi"),
  event_id: z.string().uuid().optional().nullable().or(z.literal("")),
  status: z.enum(["draft", "published"]).default("published"),
});

export const employeeSchema = z.object({
  full_name: z.string().min(2, "Nama lengkap wajib diisi").max(150),
  nip: z.string().max(30).optional().nullable(),
  position: z.string().min(2, "Jabatan wajib diisi").max(150),
  unit: z.string().min(2, "Unit/Bagian wajib diisi").max(150),
  parent_id: z.string().uuid().optional().nullable().or(z.literal("")),
  photo_path: z.string().optional().nullable(),
  sort_order: z.coerce.number().int().min(0).default(0),
  show_nip: z.boolean().default(false),
  is_active: z.boolean().default(true),
});

export const contactPersonSchema = z.object({
  full_name: z.string().min(2, "Nama wajib diisi").max(150),
  position: z.string().min(2, "Jabatan/Bidang wajib diisi").max(150),
  phone_whatsapp: z
    .string()
    .min(9, "Nomor WhatsApp minimal 9 digit")
    .max(20, "Nomor WhatsApp maksimal 20 karakter"),
  email: z.string().email("Format email tidak valid").optional().nullable().or(z.literal("")),
  photo_path: z.string().optional().nullable(),
  sort_order: z.coerce.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
});

export const heroSettingsSchema = z.object({
  badge: z.string().min(2).max(100),
  title: z.string().min(5, "Judul hero minimal 5 karakter").max(200),
  subtitle: z.string().min(10, "Subjudul minimal 10 karakter").max(500),
  image_url: z.string().optional().default(""),
  primary_cta_label: z.string().min(2).max(50),
  primary_cta_href: z.string().min(1).max(200),
  secondary_cta_label: z.string().min(2).max(50),
  secondary_cta_href: z.string().min(1).max(200),
});

export const footerSettingsSchema = z.object({
  office_name: z.string().min(3).max(200),
  address: z.string().min(5).max(400),
  phone: z.string().min(5).max(100),
  email: z.string().email("Format email tidak valid"),
  map_embed_url: z.string().optional().default(""),
  instagram: z.string().optional().default(""),
  youtube: z.string().optional().default(""),
  website: z.string().optional().default(""),
});

export const adminUserSchema = z.object({
  email: z.string().email("Format email tidak valid"),
  full_name: z.string().min(2, "Nama lengkap wajib diisi").max(150),
  password: z.string().min(8, "Kata sandi minimal 8 karakter"),
  role: z.enum(["admin", "super_admin"]).default("admin"),
});
