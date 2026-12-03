# Portal Landing Page Biro SDM BPS

Website resmi Biro Sumber Daya Manusia (SDM) Badan Pusat Statistik (BPS) yang dibangun menggunakan **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, dan **Supabase** (PostgreSQL, Auth, Storage) sesuai dokumen PRD.

## Fitur Utama

### Halaman Publik
- **Beranda (`/`)**: Navbar responsif, Hero dinamis, Kalender Jadwal Kegiatan (FullCalendar desktop & daftar agenda mobile) + daftar kegiatan mendatang, Album Foto per kalender dengan filter tahun/bulan, Narahubung (WhatsApp & Email), dan Footer dengan peta lokasi.
- **Bagan Karyawan (`/bagan-karyawan`)**: Struktur organisasi berjenjang (`Kepala Biro -> Kepala Bagian -> Ketua Tim -> Staf`) dengan garis penghubung di desktop, daftar bertingkat buka-tutup di mobile, pencarian nama/jabatan, filter bagian, dan avatar inisial otomatis.
- **Album Foto (`/album` & `/album/[slug]`)**: Daftar album dengan filter tahun/bulan, paginasi 12 album per halaman, galeri foto dengan lightbox zoom/swipe/keyboard (`yet-another-react-lightbox`), dan tombol unduh foto.

### Panel Admin (`/admin`)
- **Autentikasi (`/admin/login`)**: Login email & password via Supabase Auth + reset password via email, dilindungi middleware & Row Level Security (RLS).
- **Dashboard (`/admin`)**: Ringkasan kegiatan bulan ini, album, foto, pegawai aktif, pengingat jika jadwal bulan depan masih kosong, serta log aktivitas.
- **Kelola Jadwal (`/admin/jadwal`)**: Kalender interaktif (klik tanggal untuk menambah kegiatan), CRUD kegiatan & kategori warna, status `draft` / `published`.
- **Kelola Album (`/admin/album`)**: CRUD album, tautan opsional ke kegiatan kalender, unggah banyak foto sekaligus (drag & drop, validasi JPG/PNG/WebP maks. 5 MB, kompresi otomatis ke WebP maks. lebar 1920 px), keterangan foto, urutan foto, dan sampul album.
- **Kelola Bagan Karyawan (`/admin/pegawai`)**: CRUD pegawai, relasi atasan langsung, visibilitas NIP, status aktif, dan pratinjau bagan sebelum terbit.
- **Kelola Contact Person (`/admin/kontak`)**: CRUD narahubung WhatsApp & Email.
- **Pengaturan (`/admin/pengaturan`)**: Edit konten Hero & Footer, kelola akun admin (`super_admin`), dan log aktivitas.

## Menjalankan Secara Lokal

1. Instal dependensi:
   ```bash
   npm install
   ```
2. Salin `.env.example` menjadi `.env.local` dan isi kredensial proyek Supabase Anda:
   ```bash
   cp .env.example .env.local
   ```
   *(Jika `.env.local` belum diisi, aplikasi tetap dapat dijalankan dalam **Mode Pratinjau** dengan data contoh Biro SDM BPS.)*
3. Jalankan skema database & RLS pada Supabase SQL Editor atau Supabase CLI:
   - `supabase/migrations/20261203000001_initial_schema.sql`
   - `supabase/seed.sql`
4. Buat akun pertama di **Supabase Auth -> Users**, lalu daftarkan ke tabel `public.profiles` dengan `role = 'super_admin'` dan `is_active = true`:
   ```sql
   insert into public.profiles (id, full_name, role, is_active)
   values ('<AUTH_USER_UUID>', 'Super Admin Biro SDM', 'super_admin', true);
   ```
5. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
