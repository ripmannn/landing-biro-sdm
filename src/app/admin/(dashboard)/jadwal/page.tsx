import { JadwalManager } from "@/components/admin/JadwalManager";
import { getAdminOverviewData } from "@/lib/admin-data";

export default async function AdminJadwalPage() {
  const data = await getAdminOverviewData();
  return (
    <JadwalManager
      initialEvents={data.events}
      categories={data.categories}
    />
  );
}
