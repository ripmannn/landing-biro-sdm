import { HeroSection } from "@/components/sections/HeroSection";
import { ScheduleSection } from "@/components/sections/ScheduleSection";
import { AlbumPreviewSection } from "@/components/sections/AlbumPreviewSection";
import { ContactSection } from "@/components/sections/ContactSection";
import {
  getPublicAlbums,
  getPublicCategories,
  getPublicContactPersons,
  getPublicEmployees,
  getPublicEvents,
  getSiteSettings,
} from "@/lib/data";

export const revalidate = 60;

export default async function LandingPage() {
  const [{ hero }, categories, events, albums, employees, contacts] =
    await Promise.all([
      getSiteSettings(),
      getPublicCategories(),
      getPublicEvents(),
      getPublicAlbums(),
      getPublicEmployees(),
      getPublicContactPersons(),
    ]);

  return (
    <>
      <HeroSection
        settings={hero}
        stats={{
          eventsCount: events.length,
          albumsCount: albums.length,
          employeesCount: employees.length,
        }}
      />
      <ScheduleSection events={events} categories={categories} />
      <AlbumPreviewSection albums={albums} />
      <ContactSection contacts={contacts} />
    </>
  );
}
