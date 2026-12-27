"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase";

export default function LogoutPage() {
  const { locale } = useApp();
  const isAr = locale === "ar";

  useEffect(() => {
    const runSignOut = async () => {
      try {
        localStorage.removeItem("garmentplanet_session_v1");
        localStorage.removeItem("stitchplant_session_v1");
        const supabase = getSupabaseBrowserClient();
        if (supabase) {
          await supabase.auth.signOut();
        }
      } catch {
        // ignore
      }
    };
    runSignOut();
  }, []);

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      className="flex min-h-screen items-center justify-center px-4"
      style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-primary)" }}
    >
      <div className="card-industrial w-full max-w-sm space-y-4 p-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
          <LogOut className="h-6 w-6" />
        </div>
        <h1 className="text-lg font-extrabold">
          {isAr ? "تم تسجيل الخروج بأمان" : "Signed Out Safely"}
        </h1>
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          {isAr
            ? "تم إنهاء جلستك وحماية بيانات المصنع. يمكنك تسجيل الدخول مرة أخرى في أي وقت."
            : "Your session has been cleared and tenant data is protected."}
        </p>
        <div className="flex gap-2 pt-2">
          <Link href="/login" className="btn-accent flex-1 rounded-lg py-2 text-xs">
            {isAr ? "تسجيل الدخول مجدداً" : "Sign In Again"}
          </Link>
          <Link
            href="/"
            className="flex-1 rounded-lg border py-2 text-xs font-bold"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            {isAr ? "الصفحة الرئيسية" : "Homepage"}
          </Link>
        </div>
      </div>
    </div>
  );
}
