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
import { createClient } from "./supabase/server";
import type {
  ActivityLog,
  Album,
  CalendarEvent,
  ContactPerson,
  Employee,
  EventCategory,
  FooterSettings,
  HeroSettings,
  Photo,
  Profile,
} from "@/types/database";

export async function getCurrentAdminProfile(): Promise<{
  profile: Profile | null;
  email: string | null;
  isDemoMode: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return {
      profile: {
        id: "demo-super-admin",
        full_name: "Admin Pratinjau Biro SDM",
        role: "super_admin",
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      email: "admin.demo@bps.go.id",
      isDemoMode: true,
    };
  }

  const supabase = await createClient();
  if (!supabase) {
    return { profile: null, email: null, isDemoMode: false };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { profile: null, email: null, isDemoMode: false };

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return {
    profile: profile ?? null,
    email: user.email ?? null,
    isDemoMode: false,
  };
}

export async function getAdminOverviewData() {
  if (!isSupabaseConfigured()) {
    const totalPhotos = DEMO_ALBUMS.reduce(
      (sum, a) => sum + (a.photo_count ?? a.photos?.length ?? 0),
      0
    );
    return {
      isDemoMode: true,
      categories: DEMO_CATEGORIES,
      events: DEMO_EVENTS,
      albums: DEMO_ALBUMS,
      employees: DEMO_EMPLOYEES,
      contacts: DEMO_CONTACTS,
      hero: DEFAULT_HERO_SETTINGS,
      footer: DEFAULT_FOOTER_SETTINGS,
      profiles: [] as Profile[],
      logs: [] as ActivityLog[],
      totalPhotos,
    };
  }

  const supabase = await createClient();
  if (!supabase) {
    return {
      isDemoMode: false,
      categories: [] as EventCategory[],
      events: [] as CalendarEvent[],
      albums: [] as Album[],
      employees: [] as Employee[],
      contacts: [] as ContactPerson[],
      hero: DEFAULT_HERO_SETTINGS,
      footer: DEFAULT_FOOTER_SETTINGS,
      profiles: [] as Profile[],
      logs: [] as ActivityLog[],
      totalPhotos: 0,
    };
  }

  const [
    catRes,
    evtRes,
    albRes,
    empRes,
    cpRes,
    setRes,
    profRes,
    logRes,
  ] = await Promise.all([
    supabase.from("event_categories").select("*").order("name"),
    supabase
      .from("events")
      .select("*, category:event_categories(*)")
      .order("start_at", { ascending: false }),
    supabase
      .from("albums")
      .select("*, photos!photos_album_id_fkey(*), event:events(title)")
      .order("event_date", { ascending: false }),
    supabase.from("employees").select("*").order("sort_order"),
    supabase.from("contact_persons").select("*").order("sort_order"),
    supabase.from("site_settings").select("key, value"),
    supabase.from("profiles").select("*").order("created_at"),
    supabase
      .from("activity_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const albums: Album[] = (albRes.data ?? []).map((alb) => {
    const photos = [...((alb.photos as Photo[]) ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order
    );
    const cover =
      photos.find((p) => p.id === alb.cover_photo_id) ?? photos[0] ?? null;

    return {
      ...alb,
      photos: photos.map((p) => ({
        ...p,
        storage_path: getStoragePublicUrl("albums", p.storage_path) ?? p.storage_path,
      })),
      cover_url: cover
        ? getStoragePublicUrl("albums", cover.storage_path) ?? cover.storage_path
        : null,
      photo_count: photos.length,
      event_title: (alb.event as { title?: string } | null)?.title ?? null,
    };
  });

  const employees: Employee[] = (empRes.data ?? []).map((emp) => ({
    ...emp,
    photo_path: getStoragePublicUrl("employees", emp.photo_path),
  }));

  const contacts: ContactPerson[] = (cpRes.data ?? []).map((cp) => ({
    ...cp,
    photo_path: getStoragePublicUrl("site", cp.photo_path),
  }));

  const heroRow = setRes.data?.find((r) => r.key === "hero")?.value as
    | Partial<HeroSettings>
    | undefined;
  const footerRow = setRes.data?.find((r) => r.key === "footer")?.value as
    | Partial<FooterSettings>
    | undefined;

  const totalPhotos = albums.reduce((sum, a) => sum + (a.photo_count ?? 0), 0);

  return {
    isDemoMode: false,
    categories: (catRes.data ?? []) as EventCategory[],
    events: (evtRes.data ?? []) as CalendarEvent[],
    albums,
    employees,
    contacts,
    hero: {
      ...DEFAULT_HERO_SETTINGS,
      ...heroRow,
      image_url: heroRow?.image_url
        ? getStoragePublicUrl("site", heroRow.image_url) ?? heroRow.image_url
        : DEFAULT_HERO_SETTINGS.image_url,
    },
    footer: {
      ...DEFAULT_FOOTER_SETTINGS,
      ...footerRow,
    },
    profiles: (profRes.data ?? []) as Profile[],
    logs: (logRes.data ?? []) as ActivityLog[],
    totalPhotos,
  };
}
