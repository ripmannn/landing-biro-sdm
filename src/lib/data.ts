import {
  DEFAULT_FOOTER_SETTINGS,
  DEFAULT_HERO_SETTINGS,
  DEMO_ALBUMS,
  DEMO_CATEGORIES,
  DEMO_CONTACTS,
  DEMO_EMPLOYEES,
  DEMO_EVENTS,
} from "./demo-data";
import { getStoragePublicUrl, isSupabaseConfigured } from "./supabase/config";
import { createPublicClient } from "./supabase/server";
import type {
  Album,
  CalendarEvent,
  ContactPerson,
  Employee,
  EmployeeNode,
  EventCategory,
  FooterSettings,
  HeroSettings,
  Photo,
} from "@/types/database";

export function buildEmployeeTree(employees: Employee[]): EmployeeNode[] {
  const map = new Map<string, EmployeeNode>();
  for (const emp of employees) {
    map.set(emp.id, { ...emp, level: 0, children: [] });
  }

  const roots: EmployeeNode[] = [];
  for (const node of map.values()) {
    if (node.parent_id && map.has(node.parent_id)) {
      map.get(node.parent_id)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  const assignLevelsAndSort = (nodes: EmployeeNode[], level: number) => {
    nodes.sort((a, b) => a.sort_order - b.sort_order || a.full_name.localeCompare(b.full_name));
    for (const n of nodes) {
      n.level = level;
      assignLevelsAndSort(n.children, level + 1);
    }
  };

  assignLevelsAndSort(roots, 0);
  return roots;
}

export async function getPublicCategories(): Promise<EventCategory[]> {
  if (!isSupabaseConfigured()) return DEMO_CATEGORIES;
  const supabase = createPublicClient();
  if (!supabase) return DEMO_CATEGORIES;

  const { data, error } = await supabase
    .from("event_categories")
    .select("*")
    .order("name", { ascending: true });

  if (error || !data) return DEMO_CATEGORIES;
  return data;
}

export async function getPublicEvents(): Promise<CalendarEvent[]> {
  if (!isSupabaseConfigured()) return DEMO_EVENTS;
  const supabase = createPublicClient();
  if (!supabase) return DEMO_EVENTS;

  const { data, error } = await supabase
    .from("events")
    .select("*, category:event_categories(*)")
    .eq("status", "published")
    .order("start_at", { ascending: true });

  if (error || !data) return DEMO_EVENTS;

  const { data: albumsData } = await supabase
    .from("albums")
    .select("event_id, slug, photos!photos_album_id_fkey(id)")
    .eq("status", "published")
    .not("event_id", "is", null);

  const eventAlbumMap = new Map<string, string>();
  for (const alb of albumsData ?? []) {
    if (alb.event_id && Array.isArray(alb.photos) && alb.photos.length > 0) {
      eventAlbumMap.set(alb.event_id, alb.slug);
    }
  }

  return data.map((evt) => ({
    ...evt,
    linked_album_slug: eventAlbumMap.get(evt.id) ?? null,
  }));
}

export async function getPublicAlbums(): Promise<Album[]> {
  if (!isSupabaseConfigured()) return DEMO_ALBUMS;
  const supabase = createPublicClient();
  if (!supabase) return DEMO_ALBUMS;

  const { data, error } = await supabase
    .from("albums")
    .select("*, photos!photos_album_id_fkey(*), event:events(title)")
    .eq("status", "published")
    .order("event_date", { ascending: false });

  if (error || !data) return DEMO_ALBUMS;

  return data
    .filter((alb) => Array.isArray(alb.photos) && alb.photos.length > 0)
    .map((alb) => {
      const sortedPhotos = [...(alb.photos as Photo[])].sort(
        (a, b) => a.sort_order - b.sort_order
      );
      const cover =
        sortedPhotos.find((p) => p.id === alb.cover_photo_id) ?? sortedPhotos[0];
      return {
        ...alb,
        photos: sortedPhotos.map((p) => ({
          ...p,
          storage_path: getStoragePublicUrl("albums", p.storage_path) ?? p.storage_path,
        })),
        cover_url: cover
          ? getStoragePublicUrl("albums", cover.storage_path) ?? cover.storage_path
          : null,
        photo_count: sortedPhotos.length,
        event_title: (alb.event as { title?: string } | null)?.title ?? null,
      };
    });
}

export async function getPublicAlbumBySlug(slug: string): Promise<Album | null> {
  if (!isSupabaseConfigured()) {
    return DEMO_ALBUMS.find((a) => a.slug === slug) ?? null;
  }
  const supabase = createPublicClient();
  if (!supabase) {
    return DEMO_ALBUMS.find((a) => a.slug === slug) ?? null;
  }

  const { data, error } = await supabase
    .from("albums")
    .select("*, photos!photos_album_id_fkey(*), event:events(title)")
    .eq("slug", slug)
    .eq("status", "published")
    .single();

  if (error || !data || !Array.isArray(data.photos) || data.photos.length === 0) {
    return null;
  }

  const sortedPhotos = [...(data.photos as Photo[])].sort(
    (a, b) => a.sort_order - b.sort_order
  );
  const cover =
    sortedPhotos.find((p) => p.id === data.cover_photo_id) ?? sortedPhotos[0];

  return {
    ...data,
    photos: sortedPhotos.map((p) => ({
      ...p,
      storage_path: getStoragePublicUrl("albums", p.storage_path) ?? p.storage_path,
    })),
    cover_url: cover
      ? getStoragePublicUrl("albums", cover.storage_path) ?? cover.storage_path
      : null,
    photo_count: sortedPhotos.length,
    event_title: (data.event as { title?: string } | null)?.title ?? null,
  };
}

export async function getPublicEmployees(): Promise<Employee[]> {
  if (!isSupabaseConfigured()) return DEMO_EMPLOYEES;
  const supabase = createPublicClient();
  if (!supabase) return DEMO_EMPLOYEES;

  const { data, error } = await supabase
    .from("employees")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error || !data) return DEMO_EMPLOYEES;

  return data.map((emp) => ({
    ...emp,
    photo_path: getStoragePublicUrl("employees", emp.photo_path),
  }));
}

export async function getPublicContactPersons(): Promise<ContactPerson[]> {
  if (!isSupabaseConfigured()) return DEMO_CONTACTS;
  const supabase = createPublicClient();
  if (!supabase) return DEMO_CONTACTS;

  const { data, error } = await supabase
    .from("contact_persons")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error || !data) return DEMO_CONTACTS;

  return data.map((cp) => ({
    ...cp,
    photo_path: getStoragePublicUrl("site", cp.photo_path),
  }));
}

export async function getSiteSettings(): Promise<{
  hero: HeroSettings;
  footer: FooterSettings;
}> {
  if (!isSupabaseConfigured()) {
    return {
      hero: DEFAULT_HERO_SETTINGS,
      footer: DEFAULT_FOOTER_SETTINGS,
    };
  }
  const supabase = createPublicClient();
  if (!supabase) {
    return {
      hero: DEFAULT_HERO_SETTINGS,
      footer: DEFAULT_FOOTER_SETTINGS,
    };
  }

  const { data, error } = await supabase
    .from("site_settings")
    .select("key, value")
    .in("key", ["hero", "footer"]);

  if (error || !data) {
    return {
      hero: DEFAULT_HERO_SETTINGS,
      footer: DEFAULT_FOOTER_SETTINGS,
    };
  }

  const heroRow = data.find((r) => r.key === "hero")?.value as Partial<HeroSettings> | undefined;
  const footerRow = data.find((r) => r.key === "footer")?.value as Partial<FooterSettings> | undefined;

  const heroImageUrl = heroRow?.image_url
    ? getStoragePublicUrl("site", heroRow.image_url) ?? heroRow.image_url
    : DEFAULT_HERO_SETTINGS.image_url;

  return {
    hero: {
      ...DEFAULT_HERO_SETTINGS,
      ...heroRow,
      image_url: heroImageUrl,
    },
    footer: {
      ...DEFAULT_FOOTER_SETTINGS,
      ...footerRow,
    },
  };
}
