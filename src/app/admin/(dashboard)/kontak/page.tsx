import { KontakManager } from "@/components/admin/KontakManager";
import { getAdminOverviewData } from "@/lib/admin-data";

export default async function AdminKontakPage() {
  const data = await getAdminOverviewData();
  return <KontakManager initialContacts={data.contacts} />;
}
