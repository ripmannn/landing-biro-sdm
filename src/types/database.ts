export type AdminRole = "super_admin" | "admin";
export type PublishStatus = "draft" | "published";

export interface Profile {
  id: string;
  full_name: string;
  role: AdminRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface EventCategory {
  id: string;
  name: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  category_id: string | null;
  category?: EventCategory | null;
  start_at: string;
  end_at: string | null;
  is_all_day: boolean;
  location: string | null;
  status: PublishStatus;
  created_by: string | null;
  linked_album_slug?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Photo {
  id: string;
  album_id: string;
  storage_path: string;
  caption: string | null;
  width: number | null;
  height: number | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Album {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  event_date: string;
  cover_photo_id: string | null;
  event_id: string | null;
  status: PublishStatus;
  photos?: Photo[];
  cover_url?: string | null;
  photo_count?: number;
  event_title?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Employee {
  id: string;
  full_name: string;
  nip: string | null;
  position: string;
  unit: string;
  parent_id: string | null;
  photo_path: string | null;
  sort_order: number;
  show_nip: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface EmployeeNode extends Employee {
  level: number;
  children: EmployeeNode[];
}

export interface ContactPerson {
  id: string;
  full_name: string;
  position: string;
  phone_whatsapp: string;
  email: string | null;
  photo_path: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface HeroSettings {
  badge: string;
  title: string;
  subtitle: string;
  image_url: string;
  primary_cta_label: string;
  primary_cta_href: string;
  secondary_cta_label: string;
  secondary_cta_href: string;
}

export interface FooterSettings {
  office_name: string;
  address: string;
  phone: string;
  email: string;
  map_embed_url: string;
  instagram: string;
  youtube: string;
  website: string;
}

export interface ActivityLog {
  id: string;
  actor_id: string | null;
  actor_name: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
}
