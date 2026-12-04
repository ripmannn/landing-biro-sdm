-- PRD Website Landing Page Biro SDM BPS
-- Initial PostgreSQL Schema, RLS Policies, Triggers, and Storage Buckets

create extension if not exists "pgcrypto";

-- Helper function for updated_at
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'admin' check (role in ('super_admin', 'admin')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Helper functions for RLS (security definer avoids recursive RLS checks on profiles)
create or replace function public.is_active_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and is_active = true
  );
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'super_admin' and is_active = true
  );
$$;

-- 2. event_categories
create table if not exists public.event_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  color text not null default '#005AA9',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_event_categories_updated_at
  before update on public.event_categories
  for each row execute function public.handle_updated_at();

-- 3. events
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  category_id uuid references public.event_categories(id) on delete set null,
  start_at timestamptz not null,
  end_at timestamptz,
  is_all_day boolean not null default false,
  location text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_events_start_at on public.events (start_at);
create index if not exists idx_events_status on public.events (status);

create trigger set_events_updated_at
  before update on public.events
  for each row execute function public.handle_updated_at();

-- 4. albums
create table if not exists public.albums (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  event_date date not null,
  cover_photo_id uuid,
  event_id uuid references public.events(id) on delete set null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_albums_event_date on public.albums (event_date desc);
create index if not exists idx_albums_status on public.albums (status);

create trigger set_albums_updated_at
  before update on public.albums
  for each row execute function public.handle_updated_at();

-- 5. photos
create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references public.albums(id) on delete cascade,
  storage_path text not null,
  caption text,
  width integer,
  height integer,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_photos_album_sort on public.photos (album_id, sort_order);

create trigger set_photos_updated_at
  before update on public.photos
  for each row execute function public.handle_updated_at();

alter table public.albums
  add constraint fk_albums_cover_photo
  foreign key (cover_photo_id) references public.photos(id) on delete set null;

-- 6. employees (self-referencing hierarchy)
create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  nip text,
  position text not null,
  unit text not null,
  parent_id uuid references public.employees(id) on delete set null,
  photo_path text,
  sort_order integer not null default 0,
  show_nip boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_employees_parent on public.employees (parent_id);
create index if not exists idx_employees_active on public.employees (is_active, sort_order);

create trigger set_employees_updated_at
  before update on public.employees
  for each row execute function public.handle_updated_at();

-- 7. contact_persons
create table if not exists public.contact_persons (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  position text not null,
  phone_whatsapp text not null,
  email text,
  photo_path text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_contact_persons_updated_at
  before update on public.contact_persons
  for each row execute function public.handle_updated_at();

-- 8. site_settings
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.handle_updated_at();

-- 9. activity_logs (F-38)
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  actor_name text not null,
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_activity_logs_created on public.activity_logs (created_at desc);

-- ==========================================
-- ROW LEVEL SECURITY (RLS)
-- ==========================================
alter table public.profiles enable row level security;
alter table public.event_categories enable row level security;
alter table public.events enable row level security;
alter table public.albums enable row level security;
alter table public.photos enable row level security;
alter table public.employees enable row level security;
alter table public.contact_persons enable row level security;
alter table public.site_settings enable row level security;
alter table public.activity_logs enable row level security;

-- profiles policies
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Super admins can view all profiles"
  on public.profiles for select
  using (public.is_super_admin());

create policy "Super admins can insert profiles"
  on public.profiles for insert
  with check (public.is_super_admin());

create policy "Super admins can update profiles"
  on public.profiles for update
  using (public.is_super_admin())
  with check (public.is_super_admin());

create policy "Super admins can delete profiles"
  on public.profiles for delete
  using (public.is_super_admin());

-- event_categories policies
create policy "Public can read event categories"
  on public.event_categories for select
  using (true);

create policy "Admins can manage event categories"
  on public.event_categories for all
  using (public.is_active_admin())
  with check (public.is_active_admin());

-- events policies
create policy "Public can read published events"
  on public.events for select
  using (status = 'published');

create policy "Admins can read all events"
  on public.events for select
  using (public.is_active_admin());

create policy "Admins can insert events"
  on public.events for insert
  with check (public.is_active_admin());

create policy "Admins can update events"
  on public.events for update
  using (public.is_active_admin())
  with check (public.is_active_admin());

create policy "Admins can delete events"
  on public.events for delete
  using (public.is_active_admin());

-- albums policies (US-03: empty albums hidden from public)
create or replace function public.album_has_photos(target_album_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.photos p where p.album_id = target_album_id
  );
$$;

create policy "Public can read non-empty published albums"
  on public.albums for select
  using (
    status = 'published'
    and public.album_has_photos(albums.id)
  );

create policy "Admins can read all albums"
  on public.albums for select
  using (public.is_active_admin());

create policy "Admins can insert albums"
  on public.albums for insert
  with check (public.is_active_admin());

create policy "Admins can update albums"
  on public.albums for update
  using (public.is_active_admin())
  with check (public.is_active_admin());

create policy "Admins can delete albums"
  on public.albums for delete
  using (public.is_active_admin());

-- photos policies
create policy "Public can read photos of published albums"
  on public.photos for select
  using (
    exists (
      select 1 from public.albums a
      where a.id = photos.album_id and a.status = 'published'
    )
  );

create policy "Admins can read all photos"
  on public.photos for select
  using (public.is_active_admin());

create policy "Admins can insert photos"
  on public.photos for insert
  with check (public.is_active_admin());

create policy "Admins can update photos"
  on public.photos for update
  using (public.is_active_admin())
  with check (public.is_active_admin());

create policy "Admins can delete photos"
  on public.photos for delete
  using (public.is_active_admin());

-- employees policies
create policy "Public can read active employees"
  on public.employees for select
  using (is_active = true);

create policy "Admins can read all employees"
  on public.employees for select
  using (public.is_active_admin());

create policy "Admins can insert employees"
  on public.employees for insert
  with check (public.is_active_admin());

create policy "Admins can update employees"
  on public.employees for update
  using (public.is_active_admin())
  with check (public.is_active_admin());

create policy "Admins can delete employees"
  on public.employees for delete
  using (public.is_active_admin());

-- contact_persons policies
create policy "Public can read active contact persons"
  on public.contact_persons for select
  using (is_active = true);

create policy "Admins can read all contact persons"
  on public.contact_persons for select
  using (public.is_active_admin());

create policy "Admins can insert contact persons"
  on public.contact_persons for insert
  with check (public.is_active_admin());

create policy "Admins can update contact persons"
  on public.contact_persons for update
  using (public.is_active_admin())
  with check (public.is_active_admin());

create policy "Admins can delete contact persons"
  on public.contact_persons for delete
  using (public.is_active_admin());

-- site_settings policies
create policy "Public can read site settings"
  on public.site_settings for select
  using (true);

create policy "Admins can manage site settings"
  on public.site_settings for all
  using (public.is_active_admin())
  with check (public.is_active_admin());

-- activity_logs policies
create policy "Admins can read activity logs"
  on public.activity_logs for select
  using (public.is_active_admin());

create policy "Admins can insert activity logs"
  on public.activity_logs for insert
  with check (public.is_active_admin());

-- ==========================================
-- SUPABASE STORAGE BUCKETS & POLICIES
-- ==========================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('albums', 'albums', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('employees', 'employees', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('site', 'site', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "Public read access on public buckets"
  on storage.objects for select
  using (bucket_id in ('albums', 'employees', 'site'));

create policy "Active admins can upload to buckets"
  on storage.objects for insert
  with check (
    bucket_id in ('albums', 'employees', 'site')
    and public.is_active_admin()
  );

create policy "Active admins can update bucket objects"
  on storage.objects for update
  using (
    bucket_id in ('albums', 'employees', 'site')
    and public.is_active_admin()
  );

create policy "Active admins can delete bucket objects"
  on storage.objects for delete
  using (
    bucket_id in ('albums', 'employees', 'site')
    and public.is_active_admin()
  );
