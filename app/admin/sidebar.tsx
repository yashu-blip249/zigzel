"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Package, FolderTree, ShoppingBag, Star, Store, Link2, Mail,
  Boxes, CreditCard, Webhook, Plug, Ticket, ShieldAlert, Layers, Zap, Gift,
  ArrowLeft, ChevronRight, Menu, X, Upload,
} from "lucide-react";

const navGroups = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    ],
  },
  {
    title: "Catalog",
    items: [
      { label: "Products", href: "/admin/products", icon: Package },
      { label: "Bulk Import", href: "/admin/products/bulk", icon: Upload },
      { label: "Categories", href: "/admin/categories", icon: FolderTree },
      { label: "Bundles", href: "/admin/bundles", icon: Boxes },
      { label: "Collections", href: "/admin/collections", icon: Layers },
    ],
  },
  {
    title: "Sales",
    items: [
      { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
      { label: "Coupons", href: "/admin/coupons", icon: Ticket },
      { label: "Flash Sales", href: "/admin/flash-sales", icon: Zap },
      { label: "Gift Cards", href: "/admin/gift-cards", icon: Gift },
      { label: "Memberships", href: "/admin/memberships", icon: CreditCard },
    ],
  },
  {
    title: "Community",
    items: [
      { label: "Reviews", href: "/admin/reviews", icon: Star },
      { label: "Sellers", href: "/admin/sellers", icon: Store },
      { label: "Affiliates", href: "/admin/affiliates", icon: Link2 },
      { label: "Disputes", href: "/admin/disputes", icon: ShieldAlert },
    ],
  },
  {
    title: "Marketing",
    items: [
      { label: "Email", href: "/admin/email/subscribers", icon: Mail },
    ],
  },
  {
    title: "Developer",
    items: [
      { label: "Webhooks", href: "/admin/webhooks", icon: Webhook },
      { label: "Integrations", href: "/admin/integrations", icon: Plug },
    ],
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile toggle button */}
      <button
        onClick={() => setOpen(true)}
        className="fixed top-3 left-3 z-50 lg:hidden flex items-center justify-center h-10 w-10 rounded-lg bg-white border border-slate-200 shadow-sm text-slate-600 hover:text-slate-900 transition-colors"
        aria-label="Open sidebar"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Backdrop for mobile */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-50 flex h-screen w-64 flex-col border-r border-slate-200/60 bg-white transition-transform duration-200 ease-in-out",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-slate-900 flex items-center justify-center">
              <span className="text-white font-bold text-xs tracking-tighter">ZW</span>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 tracking-tight">Zivowan</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Admin</p>
            </div>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="lg:hidden p-1 text-slate-400 hover:text-slate-600"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {navGroups.map((group) => (
            <div key={group.title}>
              <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                {group.title}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive =
                    item.href === "/admin"
                      ? pathname === "/admin"
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition-all duration-150",
                        isActive
                          ? "bg-slate-900 text-white shadow-sm"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      )}
                    >
                      <item.icon className={cn("h-4 w-4", isActive ? "text-amber-400" : "")} />
                      <span className="flex-1">{item.label}</span>
                      {isActive && <ChevronRight className="h-3.5 w-3.5 text-slate-400" />}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Back to store */}
        <div className="border-t border-slate-100 px-3 py-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Store
          </Link>
        </div>
      </aside>
    </>
  );
}
