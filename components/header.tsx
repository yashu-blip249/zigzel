"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signIn, signOut } from "next-auth/react";
import {
  ShoppingCart,
  Search,
  Menu,
  X,
  LogOut,
  User,
  ChevronDown,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/lib/cart-store";
import { NotificationBell } from "@/components/notification-bell";

const categories = [
  { label: "All Products", href: "/shop" },
  { label: "Therapy Worksheets", href: "/shop?category=therapy-worksheets" },
  { label: "Journals & Workbooks", href: "/shop?category=journals-workbooks" },
  { label: "Meditation & Mindfulness", href: "/shop?category=meditation-mindfulness" },
  { label: "Anxiety & Stress", href: "/shop?category=anxiety-stress" },
  { label: "Depression & Mood", href: "/shop?category=depression-mood" },
  { label: "Trauma & PTSD", href: "/shop?category=trauma-ptsd" },
  { label: "Self-Care & Growth", href: "/shop?category=self-care-growth" },
  { label: "Professional Tools", href: "/shop?category=professional-tools" },
  { label: "Relationship & Social", href: "/shop?category=relationship-social" },
  { label: "Children & Teens", href: "/shop?category=children-teens" },
  { label: "Bundles", href: "/shop?category=bundles" },
  { label: "Deals", href: "/deals" },
];

export function Header() {
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const searchRef = useRef<HTMLInputElement>(null);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  }

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
      {/* Top row */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 items-center gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="h-8 w-8 rounded-lg bg-slate-900 flex items-center justify-center">
              <span className="text-white font-bold text-sm tracking-tighter">ZW</span>
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900 hidden sm:block">
              Zivowan
            </span>
          </Link>

          {/* Search bar - center */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-2xl mx-auto"
          >
            <div className="flex w-full rounded-full border border-slate-300 overflow-hidden focus-within:border-amber-400 focus-within:ring-2 focus-within:ring-amber-100 transition-all">
              <select
                className="bg-slate-50 border-r border-slate-300 px-3 text-xs text-slate-600 font-medium focus:outline-none cursor-pointer"
                defaultValue="all"
              >
                <option value="all">All</option>
                <option value="therapy-worksheets">Therapy Worksheets</option>
                <option value="journals-workbooks">Journals & Workbooks</option>
                <option value="meditation-mindfulness">Meditation</option>
                <option value="anxiety-stress">Anxiety & Stress</option>
                <option value="depression-mood">Depression & Mood</option>
                <option value="professional-tools">Professional Tools</option>
                <option value="children-teens">Children & Teens</option>
              </select>
              <input
                ref={searchRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search therapy worksheets, workbooks, meditation guides..."
                className="flex-1 px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-white"
              />
              <button
                type="submit"
                className="bg-amber-500 hover:bg-amber-600 transition-colors px-4 flex items-center justify-center"
                aria-label="Search"
              >
                <Search className="h-4 w-4 text-white" />
              </button>
            </div>
          </form>

          {/* Right actions */}
          <div className="flex items-center gap-1 shrink-0">
            {session?.user ? (
              <div className="hidden lg:flex items-center gap-1">
                <Link href="/dashboard">
                  <Button variant="ghost" size="sm" className="text-xs">
                    <User className="h-3.5 w-3.5 mr-1" />
                    Account
                  </Button>
                </Link>
                {session.user.role === "ADMIN" && (
                  <Link href="/admin">
                    <Button variant="ghost" size="sm" className="text-xs">
                      Admin
                    </Button>
                  </Link>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => signOut()}
                  className="text-slate-400 hover:text-slate-600 h-8 w-8"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </Button>
              </div>
            ) : (
              <div className="hidden lg:flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => signIn()}
                  className="text-xs"
                >
                  Sign In
                </Button>
                <Button
                  size="sm"
                  onClick={() => signIn()}
                  className="text-xs"
                >
                  Get Started
                </Button>
              </div>
            )}

            {session?.user && <NotificationBell />}

            <Link
              href="/cart"
              className="relative p-2 text-slate-600 hover:text-slate-900 transition-colors"
              aria-label="Cart"
            >
              <ShoppingCart className="h-5 w-5" />
              {items.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4.5 w-4.5 min-w-[18px] rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center px-1">
                  {items.length}
                </span>
              )}
            </Link>

            <button
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 transition-colors"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Menu"
            >
              {menuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile search */}
        <div className="md:hidden pb-2">
          <form onSubmit={handleSearch} className="flex rounded-full border border-slate-300 overflow-hidden">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search therapy worksheets, workbooks, meditation guides..."
              className="flex-1 px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              className="bg-amber-500 hover:bg-amber-600 transition-colors px-4 flex items-center justify-center"
              aria-label="Search"
            >
              <Search className="h-4 w-4 text-white" />
            </button>
          </form>
        </div>
      </div>

      {/* Bottom row: category navigation */}
      <div className="border-t border-slate-100 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="hidden lg:flex items-center gap-0.5 h-10 overflow-x-auto scrollbar-hide">
            {categories.map((cat) => (
              <Link
                key={cat.label}
                href={cat.href}
                className="whitespace-nowrap px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 rounded-md transition-colors"
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white py-3 px-4 space-y-1 shadow-lg">
          {categories.map((cat) => (
            <Link
              key={cat.label}
              href={cat.href}
              className="block px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
              onClick={() => setMenuOpen(false)}
            >
              {cat.label}
            </Link>
          ))}
          <div className="border-t border-slate-100 my-2" />
          {session?.user ? (
            <>
              <Link
                href="/dashboard"
                className="block px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
                onClick={() => setMenuOpen(false)}
              >
                My Account
              </Link>
              <button
                onClick={() => signOut()}
                className="block w-full text-left px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg"
              >
                Sign Out
              </button>
            </>
          ) : (
            <Button className="w-full mt-2" onClick={() => signIn()}>
              Sign In / Get Started
            </Button>
          )}
        </div>
      )}
    </header>
  );
}
