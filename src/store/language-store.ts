"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Language = "en" | "km";

interface LanguageState {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
}

function applyHtmlLang(lang: Language) {
  if (typeof document !== "undefined") {
    document.documentElement.lang = lang;
  }
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set, get) => ({
      lang: "en",
      setLang: (lang) => {
        applyHtmlLang(lang);
        set({ lang });
      },
      toggleLang: () => {
        const next: Language = get().lang === "en" ? "km" : "en";
        applyHtmlLang(next);
        set({ lang: next });
      },
    }),
    {
      name: "pos-language",
      onRehydrateStorage: () => (state) => {
        if (state?.lang) applyHtmlLang(state.lang);
      },
    },
  ),
);
