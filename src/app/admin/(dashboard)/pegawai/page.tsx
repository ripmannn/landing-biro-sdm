import { PegawaiManager } from "@/components/admin/PegawaiManager";
import { getAdminOverviewData } from "@/lib/admin-data";

export default async function AdminPegawaiPage() {
  const data = await getAdminOverviewData();
  return <PegawaiManager initialEmployees={data.employees} />;
}
