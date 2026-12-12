"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";

export default function CustomersPage() {
  const router = useRouter();
  const role = useAuthStore((s) => s.user?.role);

  useEffect(() => {
    router.replace(role === "STAFF" || role === "CASHIER" ? "/pos" : "/dashboard");
  }, [router, role]);

  return null;
}
