"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, ShieldCheck, ArrowLeft } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { useApp } from "@/components/AppProvider";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase";

type Role = "owner" | "production_manager" | "floor_supervisor" | "accountant";

const DEMO_EMAIL = "owner@delta-apparel.com";
const DEMO_PASSWORD_PLACEHOLDER = "••••••••••••";

export default function LoginPage() {
  const router = useRouter();
  const { locale } = useApp();
  const isAr = locale === "ar";
  const supabaseConfigured = isSupabaseConfigured();

  const [email, setEmail] = useState(supabaseConfigured ? "" : DEMO_EMAIL);
  const [password, setPassword] = useState(supabaseConfigured ? "" : DEMO_PASSWORD_PLACEHOLDER);
  const [tenantSlug, setTenantSlug] = useState(supabaseConfigured ? "" : "delta-apparel-01");
  const [role, setRole] = useState<Role>("owner");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        // Production mode: a real Supabase session is mandatory.
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) {
          setError(authError.message);
          setLoading(false);
          return;
        }
      } else if (password !== DEMO_PASSWORD_PLACEHOLDER) {
        setError(
          isAr
            ? "وضع العرض التجريبي يعمل بدون Supabase — استخدم كلمة المرور التجريبية أو أضف متغيرات Supabase."
            : "Demo mode is not connected to Supabase — keep the demo placeholder password or configure Supabase env vars."
        );
        setLoading(false);
        return;
      }

      localStorage.setItem(
        "garmentplanet_session_v1",
        JSON.stringify({
          email,
          tenantSlug: tenantSlug || "delta-apparel-01",
          role,
          demo: !supabase,
          loggedInAt: new Date().toISOString(),
        })
      );
      const nextPath = new URLSearchParams(window.location.search).get("next");
      router.push(nextPath && nextPath.startsWith("/dashboard") ? nextPath : "/dashboard");
    } catch {
      setError(isAr ? "تعذر تسجيل الدخول، حاول مرة أخرى." : "Unable to sign in. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      className="flex min-h-screen items-center justify-center px-4 py-10"
      style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-primary)" }}
    >
      <div className="card-industrial w-full max-w-md space-y-6 p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <LogoMark size={40} />
            <div>
              <h1 dir="ltr" className="font-mono-kpi text-base font-semibold">
                Garment Planet OS
              </h1>
              <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                {isAr ? "نظام تشغيل مصانع الملابس الجاهزة" : "Garment Factory Operating System"}
              </p>
            </div>
          </div>
          <Link href="/" className="text-xs font-semibold hover:underline" style={{ color: "var(--text-muted)" }}>
            {isAr ? "الرئيسية" : "Home"}
          </Link>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
              {isAr ? "كود المصنع (Tenant ID)" : "Factory Tenant Workspace"}
            </label>
            <input
              value={tenantSlug}
              onChange={(e) => setTenantSlug(e.target.value)}
              className="font-mono-kpi mt-1 w-full rounded-md border px-3 py-2 text-xs"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            />
          </div>

          <div>
            <label className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
              {isAr ? "البريد الإلكتروني" : "Work Email"}
            </label>
            <div className="relative mt-1">
              <Mail className="pointer-events-none absolute start-3 top-2.5 h-4 w-4" style={{ color: "var(--text-muted)" }} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border py-2 pe-3 ps-9 text-xs"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
              {isAr ? "كلمة المرور" : "Password"}
            </label>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute start-3 top-2.5 h-4 w-4" style={{ color: "var(--text-muted)" }} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border py-2 pe-3 ps-9 text-xs"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
              {isAr ? "الصلاحية (RBAC Role)" : "Access Role (RBAC)"}
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              className="mt-1 w-full rounded-md border px-3 py-2 text-xs"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            >
              <option value="owner">{isAr ? "مالك المصنع (صلاحيات كاملة)" : "Factory Owner (Full Access)"}</option>
              <option value="production_manager">{isAr ? "مدير الإنتاج والخطوط" : "Production Manager"}</option>
              <option value="floor_supervisor">{isAr ? "مشرف صالة الـ 80 ماكينة" : "Floor Supervisor"}</option>
              <option value="accountant">{isAr ? "المحاسب العام والتكاليف" : "Cost Accountant"}</option>
            </select>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border p-2.5 text-xs"
              style={{
                backgroundColor: "var(--danger-soft)",
                borderColor: "var(--danger-border)",
                color: "var(--danger-ink)",
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-accent flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-sm"
          >
            <ShieldCheck className="h-4 w-4" />
            {loading
              ? isAr
                ? "جاري التحقق..."
                : "Signing in..."
              : isAr
              ? "تسجيل الدخول للمصنع"
              : "Sign In to Factory OS"}
            <ArrowLeft className="h-4 w-4" />
          </button>
        </form>

        <div className="border-t pt-4 text-center text-xs" style={{ borderColor: "var(--border-subtle)" }}>
          <span style={{ color: "var(--text-muted)" }}>
            {isAr ? "ليس لديك حساب مصنع؟ " : "New factory? "}
          </span>
          <Link href="/signup" className="font-semibold hover:underline" style={{ color: "var(--accent-ink)" }}>
            {isAr ? "إنشاء حساب مصنع جديد وضبط الإعدادات" : "Create Factory Account & Settings"}
          </Link>
        </div>

        <div className="border-t pt-4 text-center text-[11px]" style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}>
          {isAr
            ? "متوافق مع Supabase Auth + عزل كامل لبيانات كل مصنع عبر Row-Level Security."
            : "Powered by Supabase Auth + PostgreSQL Row-Level Security (tenant_id isolation)."}
        </div>
      </div>
    </div>
  );
}
