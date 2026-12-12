import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";

// Client-side authenticated layout conditionally renders children after hydration
export const instant = false;

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center text-sm text-muted">
          Loading...
        </div>
      }
    >
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
