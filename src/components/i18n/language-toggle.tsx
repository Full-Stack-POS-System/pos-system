"use client";

import { useEffect, useState } from "react";
import { Languages } from "lucide-react";
import { useLanguageStore } from "@/store/language-store";
import { cn } from "@/lib/utils";

interface LanguageToggleProps {
  className?: string;
}

export function LanguageToggle({ className }: LanguageToggleProps) {
  const { lang, toggleLang } = useLanguageStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const isKhmer = mounted && lang === "km";

  return (
    <button
      type="button"
      onClick={toggleLang}
      className={cn(
        "relative flex items-center gap-1.5 rounded-xl border border-border/70 px-2.5 py-1.5 text-xs font-semibold transition-all duration-200 cursor-pointer",
        "text-foreground hover:bg-gray-100 dark:hover:bg-slate-800",
        "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
        className
      )}
      aria-label={isKhmer ? "Switch to English" : "ប្តូរទៅភាសាខ្មែរ"}
      title={isKhmer ? "Switch to English" : "ប្តូរទៅភាសាខ្មែរ"}
    >
      <Languages size={15} className="text-primary shrink-0" />
      <span>{isKhmer ? "ខ្មែរ" : "EN"}</span>
    </button>
  );
}
