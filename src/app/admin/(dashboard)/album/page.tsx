import { AlbumManager } from "@/components/admin/AlbumManager";
import { getAdminOverviewData } from "@/lib/admin-data";

export default async function AdminAlbumPage() {
  const data = await getAdminOverviewData();
  return <AlbumManager initialAlbums={data.albums} events={data.events} />;
}
