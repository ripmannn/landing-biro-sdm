-- Seed data awal Biro SDM BPS

insert into public.event_categories (name, color) values
  ('Rapat Koordinasi', '#005AA9'),
  ('Pelatihan & Pengembangan', '#6DBE45'),
  ('Seleksi & Asesmen', '#F58220'),
  ('Upacara & Seremonial', '#0F766E')
on conflict (name) do nothing;

insert into public.site_settings (key, value) values
  ('hero', '{
    "badge": "Portal Resmi Biro Sumber Daya Manusia",
    "title": "Mewujudkan Talenta Statistik Unggul dan Berintegritas",
    "subtitle": "Pusat informasi jadwal kegiatan, dokumentasi agenda kepegawaian, serta struktur organisasi Biro Sumber Daya Manusia Badan Pusat Statistik.",
    "image_url": "",
    "primary_cta_label": "Lihat Jadwal",
    "primary_cta_href": "#jadwal",
    "secondary_cta_label": "Bagan Karyawan",
    "secondary_cta_href": "/bagan-karyawan"
  }'::jsonb),
  ('footer', '{
    "office_name": "Biro Sumber Daya Manusia — Badan Pusat Statistik",
    "address": "Jl. Dr. Sutomo No. 6-8, Pasar Baru, Sawah Besar, Jakarta Pusat 10710",
    "phone": "(021) 3841195 / 3842508 ext. 3100",
    "email": "birosdm@bps.go.id",
    "map_embed_url": "https://www.google.com/maps?q=Badan+Pusat+Statistik+Jakarta&output=embed",
    "instagram": "https://www.instagram.com/bps_statistics/",
    "youtube": "https://www.youtube.com/@BPSStatistics",
    "website": "https://www.bps.go.id"
  }'::jsonb)
on conflict (key) do update set value = excluded.value;
