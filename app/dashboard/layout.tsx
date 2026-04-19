import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { DashboardSidebar } from "./sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let session;
  try {
    session = await requireAuth();
  } catch {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar user={session.user} />
      <main className="flex-1 p-4 sm:p-6 lg:p-8 lg:ml-64">{children}</main>
    </div>
  );
}
