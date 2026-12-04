-- Fix RLS infinite recursion between albums and photos (42P17)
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

drop policy if exists "Public can read non-empty published albums" on public.albums;

create policy "Public can read non-empty published albums"
  on public.albums for select
  using (
    status = 'published'
    and public.album_has_photos(albums.id)
  );
