"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bell, LogOut, Moon, Search, Sun, UserRound } from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/store/auth-store";
import { useUiStore } from "@/store/ui-store";
import { useThemeStore } from "@/store/theme-store";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { LanguageToggle } from "@/components/i18n/language-toggle";
import { useTranslation } from "@/lib/i18n";
import { mockProducts } from "@/lib/mock-data";

export function Navbar() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const { theme, toggleTheme } = useThemeStore();
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [query, setQuery] = useState("");

  const isDark = theme === "dark";

  const lowStock = mockProducts.filter((p) => p.stock <= p.minStock);

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) router.push(`/products?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-card/90 px-4 backdrop-blur lg:px-6">
      {/* Mobile Shop Icon button to open sidebar */}
      <button
        onClick={toggleSidebar}
        className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-card shadow-xs lg:hidden hover:opacity-90 transition cursor-pointer"
        aria-label="Open sidebar"
        title="Open sidebar"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.jpg" alt="Modern POS Logo" className="h-full w-full object-cover" />
      </button>

      <form onSubmit={onSearch} className="relative max-w-md flex-1">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("navbar.searchPlaceholder", "Search products...")}
          className="h-10 w-full rounded-xl border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-primary"
        />
      </form>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        {/* Language Switcher (EN / ខ្មែរ) */}
        <LanguageToggle />
        {/* Night / Light Mode Toggle Button */}
        <ThemeToggle />

        <div className="relative">
          <button
            onClick={() => {
              setNotifOpen((v) => !v);
              setMenuOpen(false);
            }}
            className="relative rounded-xl p-2 hover:bg-gray-100 dark:hover:bg-slate-800"
            aria-label="Notifications"
          >
            <Bell size={20} />
            {lowStock.length > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] text-white">
                {lowStock.length}
              </span>
            )}
          </button>
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-border bg-card p-3 shadow-lg">
              <p className="mb-2 text-sm font-semibold">{t("navbar.lowStockAlerts", "Low stock alerts")}</p>
              <ul className="max-h-64 space-y-1 overflow-y-auto text-sm">
                {lowStock.map((p) => (
                  <li key={p.id} className="flex justify-between rounded-lg px-2 py-1.5 hover:bg-gray-50 dark:hover:bg-slate-800">
                    <span>{p.name}</span>
                    <span className="text-red-500">{p.stock} {t("navbar.left", "left")}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => {
              setMenuOpen((v) => !v);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-gray-100 dark:hover:bg-slate-800"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
              {user?.name.charAt(0)}
            </span>
            <span className="hidden text-left text-sm leading-tight sm:block">
              <span className="block font-medium">{user?.name}</span>
              <span className="block text-xs capitalize text-muted">{user?.role.toLowerCase()}</span>
            </span>
          </button>
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-border bg-card p-1.5 shadow-lg">
              <button
                onClick={() => {
                  setMenuOpen(false);
                  router.push("/profile");
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-slate-800"
              >
                <UserRound size={16} /> {t("navbar.profile", "Profile")}
              </button>
              <button
                onClick={() => {
                  toggleTheme();
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-slate-800"
              >
                {isDark ? (
                  <Sun size={16} className="text-amber-400" />
                ) : (
                  <Moon size={16} />
                )}
                <span>{isDark ? t("navbar.lightMode", "Light mode") : t("navbar.nightMode", "Night mode")}</span>
              </button>
              <button
                onClick={() => {
                  logout();
                  toast.success(t("navbar.signedOut", "Signed out"));
                  router.replace("/login");
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
              >
                <LogOut size={16} /> {t("navbar.signOut", "Sign out")}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
