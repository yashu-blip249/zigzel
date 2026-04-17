"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { LayoutDashboard, Package, Banknote, Settings, Ticket, MessageSquare } from "lucide-react";

const navItems = [
  { label: "Overview", href: "/sell/dashboard", icon: LayoutDashboard },
  { label: "Products", href: "/sell/dashboard/products", icon: Package },
  { label: "Coupons", href: "/sell/dashboard/coupons", icon: Ticket },
  { label: "Messages", href: "/sell/dashboard/messages", icon: MessageSquare },
  { label: "Payouts", href: "/sell/dashboard/payouts", icon: Banknote },
  { label: "Settings", href: "/sell/dashboard/settings", icon: Settings },
];

interface SellerSidebarProps {
  storeName: string;
  user: {
    name?: string | null;
    image?: string | null;
  };
}

export function SellerSidebar({ storeName, user }: SellerSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r bg-white">
      <div className="flex items-center gap-3 border-b p-6">
        <Avatar className="h-9 w-9">
          <AvatarImage src={user.image ?? undefined} alt={user.name ?? ""} />
          <AvatarFallback>
            {storeName.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{storeName}</p>
          <p className="truncate text-xs text-gray-500">Seller Dashboard</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {navItems.map((item) => {
          const isActive =
            item.href === "/sell/dashboard"
              ? pathname === "/sell/dashboard"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-emerald-50 text-emerald-900"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t p-4">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700"
        >
          Back to user dashboard
        </Link>
      </div>
    </aside>
  );
}
