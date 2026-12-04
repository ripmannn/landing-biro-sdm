import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { getCurrentAdminProfile } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile, email, isDemoMode } = await getCurrentAdminProfile();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 lg:flex-row">
      <AdminSidebar profile={profile} email={email} isDemoMode={isDemoMode} />
      <main className="flex-1 overflow-x-hidden">
        {isDemoMode && (
          <div className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900 sm:px-8">
            <strong>Mode Pratinjau UI:</strong> Variabel{" "}
            <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
            <code className="font-mono">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> (atau{" "}
            <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>) belum diisi pada{" "}
            <code className="font-mono">.env.local</code>. Operasi tulis ke database dinonaktifkan sampai Supabase terhubung.
          </div>
        )}
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">{children}</div>
      </main>
    </div>
  );
}
