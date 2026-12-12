"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Bell, LogOut, Moon, Search, Sun, UserRound } from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/store/auth-store";
import { useUiStore } from "@/store/ui-store";
import { useThemeStore } from "@/store/theme-store";
import { useNotificationStore, type StockAlertItem } from "@/store/notification-store";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { LanguageToggle } from "@/components/i18n/language-toggle";
import { useTranslation } from "@/lib/i18n";
import { API_URL, apiClient, USE_MOCK } from "@/lib/api-client";
import { mockProducts } from "@/lib/mock-data";

export function Navbar() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const { theme, toggleTheme } = useThemeStore();
  const { alerts, addOrUpdateAlert, mergeAlerts } = useNotificationStore();
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [query, setQuery] = useState("");

  const isDark = theme === "dark";

  const fetchAlerts = useCallback(async () => {
    if (USE_MOCK) {
      mergeAlerts(
        mockProducts
          .filter((p) => p.stock === 10 || p.stock === 5)
          .map((p) => ({
            productId: p.id,
            productName: p.name,
            sku: p.sku,
            stockQuantity: p.stock,
            threshold: p.stock,
          }))
      );
      return;
    }
    try {
      const res = await apiClient.get<StockAlertItem[]>("/notifications/stock-alerts");
      if (Array.isArray(res.data)) {
        mergeAlerts(res.data);
      }
    } catch {
      // Keep persisted alerts if network call fails
    }
  }, [mergeAlerts]);

  useEffect(() => {
    void fetchAlerts();
    if (USE_MOCK) return;

    const timer = setInterval(() => {
      void fetchAlerts();
    }, 15_000);

    let es: EventSource | null = null;
    if (typeof window !== "undefined" && "EventSource" in window) {
      try {
        es = new EventSource(`${API_URL}/notifications/stock-alerts/stream`);
        es.addEventListener("stock-alert", (ev) => {
          try {
            const incoming = JSON.parse((ev as MessageEvent).data) as StockAlertItem;
            addOrUpdateAlert(incoming);
            toast.warning(
              `${incoming.productName}: ${incoming.stockQuantity} left (Alert @ ${incoming.threshold})`
            );
          } catch {
            // ignore malformed event
          }
        });
      } catch {
        // SSE optional; polling fallback remains active
      }
    }

    return () => {
      clearInterval(timer);
      es?.close();
    };
  }, [fetchAlerts, addOrUpdateAlert]);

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
              if (!notifOpen) void fetchAlerts();
            }}
            className="relative rounded-xl p-2 hover:bg-gray-100 dark:hover:bg-slate-800"
            aria-label="Notifications"
          >
            <Bell size={20} />
            {alerts.length > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] text-white">
                {alerts.length}
              </span>
            )}
          </button>
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-border bg-card p-3 shadow-lg">
              <div className="mb-2 flex items-center justify-between border-b border-border/60 pb-2">
                <p className="text-sm font-semibold">{t("navbar.lowStockAlerts", "Low stock alerts")}</p>
                <span className="text-[11px] text-muted">Alert @ 10 / 5</span>
              </div>
              {alerts.length === 0 ? (
                <p className="py-4 text-center text-xs text-muted">No stock alerts</p>
              ) : (
                <ul className="max-h-72 space-y-1.5 overflow-y-auto pr-1 text-sm">
                  {alerts.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border/40 px-2.5 py-2 hover:bg-gray-50 dark:hover:bg-slate-800"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium">{p.productName}</p>
                        <p className="text-[11px] text-muted">
                          Threshold: {p.threshold}
                        </p>
                      </div>
                      <span
                        className={
                          p.threshold <= 5 || p.stockQuantity <= 5
                            ? "shrink-0 rounded-md bg-red-500/10 px-2 py-0.5 text-xs font-semibold text-red-600"
                            : "shrink-0 rounded-md bg-amber-500/10 px-2 py-0.5 text-xs font-semibold text-amber-600"
                        }
                      >
                        {p.stockQuantity} {t("navbar.left", "left")}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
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
