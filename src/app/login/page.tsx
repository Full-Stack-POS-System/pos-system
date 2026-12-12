"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { LanguageToggle } from "@/components/i18n/language-toggle";
import { useTranslation } from "@/lib/i18n";
import { useAuthStore } from "@/store/auth-store";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(4, "Password must be at least 4 characters"),
});
type FormValues = z.infer<typeof schema>;

function isPosOnlyRole(role?: string) {
  return role === "STAFF" || role === "CASHIER";
}

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const loginWithApi = useAuthStore((s) => s.loginWithApi);
  const loginWithMeakeaSso = useAuthStore((s) => s.loginWithMeakeaSso);
  const { t } = useTranslation();
  const [ssoLoading, setSsoLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "theng.admin@pos.local", password: "password" },
  });

  // Handle Meakea SSO browser launch (?code=mk_sso_...&appId=...)
  useEffect(() => {
    const code = searchParams.get("code");
    const appId = searchParams.get("appId") ?? undefined;
    if (!code) return;

    let cancelled = false;
    setSsoLoading(true);
    void loginWithMeakeaSso(code, appId).then((res) => {
      if (cancelled) return;
      setSsoLoading(false);
      if (!res.ok) {
        toast.error(res.error ?? "Meakea SSO sign-in failed");
        return;
      }
      toast.success("Signed in with MEAKEA");
      const role = useAuthStore.getState().user?.role;
      router.replace(isPosOnlyRole(role) ? "/pos" : "/dashboard");
    });

    return () => {
      cancelled = true;
    };
  }, [searchParams, loginWithMeakeaSso, router]);

  async function onSubmit(values: FormValues) {
    const res = await loginWithApi(values.email, values.password);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success("Welcome back!");
    const role = useAuthStore.getState().user?.role;
    router.replace(isPosOnlyRole(role) ? "/pos" : "/dashboard");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="relative w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-sm">
        <div className="absolute right-4 top-4">
          <LanguageToggle />
        </div>
        <div className="mb-6 flex flex-col items-center gap-2">
          <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.jpg" alt="Modern POS Logo" className="h-full w-full object-cover" />
          </span>
          <h1 className="text-xl font-semibold">{t("auth.signInTitle", "Sign in to Modern POS")}</h1>
          {ssoLoading && (
            <p className="text-xs text-muted">{t("auth.verifyingSso", "Verifying MEAKEA SSO session...")}</p>
          )}
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">{t("auth.email", "Email")}</label>
            <input {...register("email")} className="h-10 w-full rounded-xl border border-border px-3 text-sm outline-none focus:border-primary" />
            {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">{t("auth.password", "Password")}</label>
            <input type="password" {...register("password")} className="h-10 w-full rounded-xl border border-border px-3 text-sm outline-none focus:border-primary" />
            {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
          </div>
          <div className="text-right text-sm">
            <Link href="/forgot-password" className="text-primary hover:underline">{t("auth.forgotPassword", "Forgot password?")}</Link>
          </div>
          <button disabled={isSubmitting || ssoLoading} className="h-10 w-full rounded-xl bg-primary text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50">
            {ssoLoading ? t("auth.signingInSso", "Signing in with MEAKEA...") : t("auth.signIn", "Sign in")}
          </button>
        </form>
        <div className="mt-6 border-t border-border pt-4 text-xs text-muted">
          <p className="mb-2">{t("auth.defaultAccounts", "Default system accounts")} (<code className="font-mono">password</code>):</p>
          <div className="flex flex-wrap gap-2">
            {[
              { label: "theng.admin (Admin)", email: "theng.admin@pos.local" },
              { label: "lip.manager (Manager)", email: "lip.manager@pos.local" },
              { label: "lip.staff (Staff)", email: "lip.staff@pos.local" },
            ].map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => setValue("email", acc.email)}
                className="rounded-lg border border-border px-2.5 py-1 hover:bg-gray-50"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
