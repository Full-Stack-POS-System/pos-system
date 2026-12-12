"use client";

import { useEffect } from "react";
import { apiClient, USE_MOCK } from "@/lib/api-client";
import { useLanguageStore, type Language } from "@/store/language-store";

export const MESSAGES: Record<Language, Record<string, string>> = {
  en: {
    "app.name": "Modern POS",
    "nav.dashboard": "Dashboard",
    "nav.pos": "POS",
    "nav.products": "Products",
    "nav.categories": "Categories",
    "nav.inventory": "Inventory",
    "nav.orders": "Orders",
    "nav.suppliers": "Suppliers",
    "nav.purchases": "Purchases",
    "nav.employees": "Employees",
    "nav.reports": "Reports",
    "nav.settings": "Settings",
    "nav.collapseSidebar": "Collapse Sidebar",
    "navbar.searchPlaceholder": "Search products...",
    "navbar.lowStockAlerts": "Low stock alerts",
    "navbar.left": "left",
    "navbar.profile": "Profile",
    "navbar.lightMode": "Light mode",
    "navbar.nightMode": "Night mode",
    "navbar.signOut": "Sign out",
    "navbar.signedOut": "Signed out",
    "auth.signInTitle": "Sign in to Modern POS",
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.forgotPassword": "Forgot password?",
    "auth.signIn": "Sign in",
    "auth.signingInSso": "Signing in with MEAKEA...",
    "auth.verifyingSso": "Verifying MEAKEA SSO session...",
    "auth.defaultAccounts": "Default system accounts",
    "pos.currentOrder": "Current order",
    "pos.clearCart": "Clear cart",
    "pos.cartEmpty": "Cart is empty",
    "pos.subtotal": "Subtotal",
    "pos.discount": "Discount",
    "pos.tax": "Tax",
    "pos.total": "Total",
    "pos.payNow": "Pay now",
    "pos.cash": "Cash",
    "pos.card": "Card",
    "pos.qr": "QR",
    "orders.title": "Orders",
    "orders.subtitle": "Order history and receipts",
    "products.title": "Products",
    "products.subtitle": "Manage store catalog",
    "employees.title": "Employees",
    "employees.subtitle": "Manage staff and roles",
    "dashboard.title": "Dashboard",
    "common.loading": "Loading...",
    "common.save": "Save",
    "common.cancel": "Cancel",
    "common.close": "Close",
    "common.print": "Print",
  },
  km: {
    "app.name": "ប្រព័ន្ធលក់ទំនើប",
    "nav.dashboard": "ផ្ទាំងគ្រប់គ្រង",
    "nav.pos": "កន្លែងលក់ (POS)",
    "nav.products": "ផលិតផល",
    "nav.categories": "ប្រភេទទំនិញ",
    "nav.inventory": "ស្តុកទំនិញ",
    "nav.orders": "ការបញ្ជាទិញ",
    "nav.suppliers": "អ្នកផ្គត់ផ្គង់",
    "nav.purchases": "ការទិញចូល",
    "nav.employees": "បុគ្គលិក",
    "nav.reports": "របាយការណ៍",
    "nav.settings": "ការកំណត់",
    "nav.collapseSidebar": "បង្រួមរបារចំហៀង",
    "navbar.searchPlaceholder": "ស្វែងរកផលិតផល...",
    "navbar.lowStockAlerts": "ការជូនដំណឹងស្តុកជិតអស់",
    "navbar.left": "នៅសល់",
    "navbar.profile": "ប្រវត្តិរូប",
    "navbar.lightMode": "ផ្ទៃភ្លឺ",
    "navbar.nightMode": "ផ្ទៃងងឹត",
    "navbar.signOut": "ចាកចេញ",
    "navbar.signedOut": "បានចាកចេញ",
    "auth.signInTitle": "ចូលប្រើប្រាស់ប្រព័ន្ធលក់",
    "auth.email": "អ៊ីមែល",
    "auth.password": "ពាក្យសម្ងាត់",
    "auth.forgotPassword": "ភ្លេចពាក្យសម្ងាត់?",
    "auth.signIn": "ចូលប្រើ",
    "auth.signingInSso": "កំពុងចូលតាម MEAKEA...",
    "auth.verifyingSso": "កំពុងផ្ទៀងផ្ទាត់គណនី MEAKEA...",
    "auth.defaultAccounts": "គណនីលំនាំដើមរបស់ប្រព័ន្ធ",
    "pos.currentOrder": "ការបញ្ជាទិញបច្ចុប្បន្ន",
    "pos.clearCart": "សម្អាតកន្ត្រក",
    "pos.cartEmpty": "កន្ត្រកទទេ",
    "pos.subtotal": "សរុបរង",
    "pos.discount": "បញ្ចុះតម្លៃ",
    "pos.tax": "ពន្ធ",
    "pos.total": "សរុបរួម",
    "pos.payNow": "បង់ប្រាក់ឥឡូវ",
    "pos.cash": "សាច់ប្រាក់",
    "pos.card": "កាត",
    "pos.qr": "ស្កេន QR",
    "orders.title": "ប្រវត្តិការបញ្ជាទិញ",
    "orders.subtitle": "ប្រវត្តិការលក់ និងវិក្កយបត្រ",
    "products.title": "ផលិតផល",
    "products.subtitle": "គ្រប់គ្រងបញ្ជីផលិតផល",
    "employees.title": "បុគ្គលិក",
    "employees.subtitle": "គ្រប់គ្រងបុគ្គលិក និងតួនាទី",
    "dashboard.title": "ផ្ទាំងគ្រប់គ្រង",
    "common.loading": "កំពុងផ្ទុក...",
    "common.save": "រក្សាទុក",
    "common.cancel": "បោះបង់",
    "common.close": "បិទ",
    "common.print": "បោះពុម្ព",
  },
};

const NAV_KEY_MAP: Record<string, string> = {
  Dashboard: "nav.dashboard",
  POS: "nav.pos",
  Products: "nav.products",
  Categories: "nav.categories",
  Inventory: "nav.inventory",
  Orders: "nav.orders",
  Suppliers: "nav.suppliers",
  Purchases: "nav.purchases",
  Employees: "nav.employees",
  Reports: "nav.reports",
  Settings: "nav.settings",
};

export function useTranslation() {
  const { lang, setLang, toggleLang } = useLanguageStore();

  useEffect(() => {
    if (USE_MOCK) return;
    // Optional sync from backend /api/i18n endpoint
    void apiClient
      .get<{ lang: Language; messages: Record<string, string> }>(`/i18n?lang=${lang}`)
      .then((res) => {
        if (res.data?.messages) {
          MESSAGES[lang] = { ...MESSAGES[lang], ...res.data.messages };
        }
      })
      .catch(() => {});
  }, [lang]);

  function t(key: string, fallback?: string): string {
    return MESSAGES[lang]?.[key] ?? MESSAGES.en[key] ?? fallback ?? key;
  }

  function tNav(label: string): string {
    const key = NAV_KEY_MAP[label];
    return key ? t(key, label) : label;
  }

  return { t, tNav, lang, setLang, toggleLang };
}
