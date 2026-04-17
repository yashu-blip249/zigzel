import { redirect } from "next/navigation";
import { requireSeller } from "@/lib/auth";
import { SellerSidebar } from "./sidebar";

export default async function SellerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let data;
  try {
    data = await requireSeller();
  } catch {
    redirect("/sell");
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <SellerSidebar
        storeName={data.seller.storeName}
        user={data.session.user}
      />
      <main className="flex-1 p-6 lg:p-8 ml-64">{children}</main>
    </div>
  );
}
