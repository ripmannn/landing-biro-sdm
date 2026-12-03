import { PengaturanManager } from "@/components/admin/PengaturanManager";
import { getAdminOverviewData, getCurrentAdminProfile } from "@/lib/admin-data";

export default async function AdminPengaturanPage() {
  const [data, { profile }] = await Promise.all([
    getAdminOverviewData(),
    getCurrentAdminProfile(),
  ]);

  return (
    <PengaturanManager
      initialHero={data.hero}
      initialFooter={data.footer}
      profiles={data.profiles}
      currentProfile={profile}
      logs={data.logs}
    />
  );
}
