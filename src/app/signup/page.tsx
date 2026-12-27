"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Fingerprint,
  Layers,
  Lock,
  Mail,
  ShieldCheck,
  Sliders,
  User,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { LogoMark } from "@/components/brand/Logo";
import { getSupabaseBrowserClient } from "@/lib/supabase";

type Role = "owner" | "production_manager" | "floor_supervisor" | "accountant";

export default function SignupPage() {
  const router = useRouter();
  const { locale, config, toggleStation, updateBranding } = useApp();
  const isAr = locale === "ar";

  // Account fields
  const [ownerName, setOwnerName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tenantSlug, setTenantSlug] = useState("delta-apparel-01");
  const [role, setRole] = useState<Role>("owner");

  // Detailed factory settings fields (aligned with /dashboard/settings)
  const [factoryName, setFactoryName] = useState("Delta Apparel Export Factory");
  const [currency, setCurrency] = useState<"EGP" | "USD" | "EUR">("EGP");
  const [machineCount, setMachineCount] = useState(80);
  const [workerCount, setWorkerCount] = useState(95);
  const [shiftMinutes, setShiftMinutes] = useState(480);
  const [overheadPerSam, setOverheadPerSam] = useState(0.045);
  const [markerAlertPct, setMarkerAlertPct] = useState(85.0);
  const [targetSamEffPct, setTargetSamEffPct] = useState(82.0);
  const [maxRejectPct, setMaxRejectPct] = useState(2.0);
  const [aqlLevel, setAqlLevel] = useState<"1.5" | "2.5" | "4.0">("2.5");
  const [biometricBrand, setBiometricBrand] = useState<"ZKTeco" | "Hikvision" | "ADMS">("ZKTeco");
  const [biometricIp, setBiometricIp] = useState("192.168.1.201");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const stationToggles: {
    key: keyof Omit<typeof config, "overhead_rate_per_sam">;
    ar: string;
    en: string;
  }[] = [
    { key: "enable_station_01_fabric_yard", ar: "01 · مخزن الأقمشة والإكسسوار", en: "01 · Fabric & Trim Yard" },
    { key: "enable_station_02_cutting", ar: "02 · القص وتوليد الباندلات", en: "02 · Cutting & QR Bundles" },
    { key: "enable_station_03_sewing", ar: "03 · خطوط الحياكة و80 ماكينة", en: "03 · Sewing Lines & 80 Machines" },
    { key: "enable_station_04_subcontracting", ar: "04 · الغسيل والتصنيع الخارجي", en: "04 · Subcontracting & Wash" },
    { key: "enable_station_05_quality", ar: "05 · الجودة و AQL وإعادة التوزيع", en: "05 · QC & AQL Cost Redistribution" },
    { key: "enable_station_06_packing", ar: "06 · التعبئة وأوامر التصدير", en: "06 · Packing & Export Margin" },
  ];

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        if (!email || password.length < 6) {
          setError(
            isAr
              ? "أدخل بريداً إلكترونياً صحيحاً وكلمة مرور من 6 أحرف على الأقل."
              : "Enter a valid email and a password of at least 6 characters."
          );
          setLoading(false);
          return;
        }
        const { data: signUpData, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: ownerName,
              factory_name: factoryName,
              tenant_slug: tenantSlug,
              role,
            },
          },
        });
        if (authError) {
          setError(authError.message);
          setLoading(false);
          return;
        }
        if (!signUpData.session) {
          setError(
            isAr
              ? "تم إنشاء الحساب. افتح رابط التأكيد المرسل إلى بريدك الإلكتروني ثم سجّل الدخول."
              : "Account created. Open the confirmation link sent to your email, then sign in."
          );
          setLoading(false);
          return;
        }
      }

      const factorySettings = {
        factoryName: factoryName.trim() || "Delta Apparel Export Factory",
        logoDataUrl: "",
        currency,
        machineCount,
        workerCount,
        departments: [
          "مخزن الأقمشة",
          "القص",
          "الحياكة",
          "الغسيل والتشطيب",
          "الجودة AQL",
          "التعبئة والتصدير",
        ],
        shiftMinutes,
        overheadPerSam,
        markerAlertPct,
        targetSamEffPct,
        maxRejectPct,
        aqlLevel,
        biometricBrand,
        biometricIp,
      };

      localStorage.setItem("garmentplanet_factory_settings_v1", JSON.stringify(factorySettings));
      localStorage.setItem(
        "garmentplanet_session_v1",
        JSON.stringify({
          ownerName,
          email: email || "owner@delta-apparel.com",
          tenantSlug,
          role,
          loggedInAt: new Date().toISOString(),
        })
      );

      updateBranding(factorySettings.factoryName, "");
      router.push("/dashboard");
    } catch {
      setError(isAr ? "تعذر إنشاء الحساب، حاول مرة أخرى." : "Unable to create account. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      className="min-h-screen px-4 py-10"
      style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-primary)" }}
    >
      <div className="mx-auto w-full max-w-3xl space-y-6">
        {/* Header Card */}
        <div className="card-industrial flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <LogoMark size={44} />
            <div>
              <h1 dir="ltr" className="font-mono-kpi text-base font-semibold">
                Garment Planet OS
              </h1>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                {isAr
                  ? "إنشاء حساب مصنع جديد وضبط إعدادات التشغيل التفصيلية"
                  : "Create Factory Account & Configure Detailed Plant Settings"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <Link href="/login" className="font-semibold hover:underline" style={{ color: "var(--accent-ink)" }}>
              {isAr ? "تسجيل الدخول" : "Sign In"}
            </Link>
            <Link href="/" className="font-semibold hover:underline" style={{ color: "var(--text-muted)" }}>
              {isAr ? "الرئيسية" : "Home"}
            </Link>
          </div>
        </div>

        <form onSubmit={handleSignup} className="space-y-6">
          {/* 1. Account & Workspace */}
          <section className="card-industrial space-y-4 p-5 sm:p-6">
            <div className="flex items-center gap-2 border-b pb-3" style={{ borderColor: "var(--border-subtle)" }}>
              <ShieldCheck className="h-4 w-4" style={{ color: "var(--accent-ink)" }} aria-hidden="true" />
              <h2 className="text-sm font-semibold">
                {isAr ? "1. بيانات الحساب والمصنع" : "1. Account & Workspace Details"}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-control">{isAr ? "اسم المصنع" : "Factory Name"}</label>
                <input
                  required
                  value={factoryName}
                  onChange={(e) => setFactoryName(e.target.value)}
                  className="input-control w-full px-3 py-2 text-xs"
                  placeholder={isAr ? "مثال: مصنع دلتا للملابس" : "e.g. Delta Apparel"}
                />
              </div>
              <div>
                <label className="label-control">{isAr ? "كود المصنع (Tenant ID)" : "Factory Tenant ID"}</label>
                <input
                  required
                  value={tenantSlug}
                  onChange={(e) => setTenantSlug(e.target.value)}
                  className="input-control font-mono-kpi w-full px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="label-control">{isAr ? "اسم المسؤول" : "Full Name"}</label>
                <div className="relative">
                  <User className="pointer-events-none absolute start-3 top-2.5 h-3.5 w-3.5" style={{ color: "var(--text-muted)" }} />
                  <input
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder={isAr ? "م. أحمد محمود" : "Factory Owner"}
                    className="input-control w-full py-2 pe-3 ps-9 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="label-control">{isAr ? "الدور الوظيفي" : "Role"}</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as Role)}
                  className="input-control w-full px-3 py-2 text-xs"
                >
                  <option value="owner">{isAr ? "صاحب المصنع / المدير العام" : "Factory Owner / GM"}</option>
                  <option value="production_manager">{isAr ? "مدير الإنتاج" : "Production Manager"}</option>
                  <option value="floor_supervisor">{isAr ? "مشرف صالة الحياكة والـ QC" : "Floor & QC Supervisor"}</option>
                  <option value="accountant">{isAr ? "محاسب التكاليف" : "Cost Accountant"}</option>
                </select>
              </div>
              <div>
                <label className="label-control">{isAr ? "البريد الإلكتروني" : "Work Email"}</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute start-3 top-2.5 h-3.5 w-3.5" style={{ color: "var(--text-muted)" }} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@factory.com"
                    className="input-control w-full py-2 pe-3 ps-9 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="label-control">{isAr ? "كلمة المرور" : "Password"}</label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute start-3 top-2.5 h-3.5 w-3.5" style={{ color: "var(--text-muted)" }} />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="input-control w-full py-2 pe-3 ps-9 text-xs"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 2. Detailed Factory Capacity, Costing & Targets */}
          <section className="card-industrial space-y-4 p-5 sm:p-6">
            <div className="flex items-center gap-2 border-b pb-3" style={{ borderColor: "var(--border-subtle)" }}>
              <Sliders className="h-4 w-4" style={{ color: "var(--accent-ink)" }} aria-hidden="true" />
              <h2 className="text-sm font-semibold">
                {isAr ? "2. إعدادات المصنع التفصيلية (الطاقة، التكلفة، وأهداف الجودة)" : "2. Detailed Factory Capacity, Costing & Quality Targets"}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="label-control">{isAr ? "العملة الافتراضية" : "Currency"}</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as "EGP" | "USD" | "EUR")}
                  className="input-control font-mono-kpi w-full px-3 py-2 text-xs"
                >
                  <option value="EGP">EGP (جنيه مصري)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                </select>
              </div>
              <div>
                <label className="label-control">{isAr ? "عدد ماكينات الحياكة" : "Sewing Machines"}</label>
                <input
                  type="number"
                  min={1}
                  value={machineCount}
                  onChange={(e) => setMachineCount(Number(e.target.value))}
                  className="input-control font-mono-kpi w-full px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="label-control">{isAr ? "عدد العمال" : "Operators / Workers"}</label>
                <input
                  type="number"
                  min={1}
                  value={workerCount}
                  onChange={(e) => setWorkerCount(Number(e.target.value))}
                  className="input-control font-mono-kpi w-full px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="label-control">{isAr ? "مدة الوردية (دقيقة)" : "Shift Minutes"}</label>
                <input
                  type="number"
                  min={60}
                  value={shiftMinutes}
                  onChange={(e) => setShiftMinutes(Number(e.target.value))}
                  className="input-control font-mono-kpi w-full px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="label-control">{isAr ? "معدل التحميل / دقيقة SAM" : "Overhead / SAM min"}</label>
                <input
                  type="number"
                  step="0.001"
                  min={0}
                  value={overheadPerSam}
                  onChange={(e) => setOverheadPerSam(Number(e.target.value))}
                  className="input-control font-mono-kpi w-full px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="label-control">{isAr ? "تنبيه كفاءة الماركر (%)" : "Marker Alert (%)"}</label>
                <input
                  type="number"
                  step="0.5"
                  min={50}
                  max={100}
                  value={markerAlertPct}
                  onChange={(e) => setMarkerAlertPct(Number(e.target.value))}
                  className="input-control font-mono-kpi w-full px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="label-control">{isAr ? "مستهدف كفاءة SAM (%)" : "Target SAM Eff (%)"}</label>
                <input
                  type="number"
                  step="0.5"
                  min={40}
                  max={120}
                  value={targetSamEffPct}
                  onChange={(e) => setTargetSamEffPct(Number(e.target.value))}
                  className="input-control font-mono-kpi w-full px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="label-control">{isAr ? "أقصى نسبة مرفوض (%)" : "Max Reject (%)"}</label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={25}
                  value={maxRejectPct}
                  onChange={(e) => setMaxRejectPct(Number(e.target.value))}
                  className="input-control font-mono-kpi w-full px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="label-control">{isAr ? "مستوى فحص الجودة AQL" : "AQL Inspection Level"}</label>
                <select
                  value={aqlLevel}
                  onChange={(e) => setAqlLevel(e.target.value as "1.5" | "2.5" | "4.0")}
                  className="input-control font-mono-kpi w-full px-3 py-2 text-xs"
                >
                  <option value="1.5">AQL 1.5</option>
                  <option value="2.5">AQL 2.5</option>
                  <option value="4.0">AQL 4.0</option>
                </select>
              </div>
            </div>
          </section>

          {/* 3. Biometric & Stations */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="card-industrial space-y-4 p-5 sm:p-6">
              <div className="flex items-center gap-2 border-b pb-3" style={{ borderColor: "var(--border-subtle)" }}>
                <Fingerprint className="h-4 w-4" style={{ color: "var(--accent-ink)" }} aria-hidden="true" />
                <h2 className="text-sm font-semibold">
                  {isAr ? "3. إعدادات جهاز البصمة" : "3. Biometric Terminal"}
                </h2>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="label-control">{isAr ? "نوع جهاز البصمة" : "Biometric Brand"}</label>
                  <select
                    value={biometricBrand}
                    onChange={(e) => setBiometricBrand(e.target.value as "ZKTeco" | "Hikvision" | "ADMS")}
                    className="input-control font-mono-kpi w-full px-3 py-2 text-xs"
                  >
                    <option value="ZKTeco">ZKTeco</option>
                    <option value="Hikvision">Hikvision</option>
                    <option value="ADMS">ADMS Cloud</option>
                  </select>
                </div>
                <div>
                  <label className="label-control">{isAr ? "عنوان IP للجهاز" : "Terminal IP"}</label>
                  <input
                    value={biometricIp}
                    onChange={(e) => setBiometricIp(e.target.value)}
                    className="input-control font-mono-kpi w-full px-3 py-2 text-xs"
                  />
                </div>
              </div>
            </section>

            <section className="card-industrial space-y-4 p-5 sm:p-6">
              <div className="flex items-center gap-2 border-b pb-3" style={{ borderColor: "var(--border-subtle)" }}>
                <Layers className="h-4 w-4" style={{ color: "var(--accent-ink)" }} aria-hidden="true" />
                <h2 className="text-sm font-semibold">
                  {isAr ? "4. تفعيل محطات المصنع (01–06)" : "4. Active Factory Stations (01–06)"}
                </h2>
              </div>
              <div className="space-y-2">
                {stationToggles.map((st) => {
                  const active = config[st.key];
                  return (
                    <label
                      key={st.key}
                      className="flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-xs"
                      style={{
                        backgroundColor: active ? "var(--accent-soft)" : "var(--bg-elevated)",
                        borderColor: active ? "var(--accent-border)" : "var(--border-subtle)",
                      }}
                    >
                      <span>{isAr ? st.ar : st.en}</span>
                      <input
                        type="checkbox"
                        checked={active}
                        onChange={() => toggleStation(st.key)}
                        className="h-4 w-4 accent-[var(--accent)]"
                      />
                    </label>
                  );
                })}
              </div>
            </section>
          </div>

          {error && (
            <div
              className="rounded-lg border px-4 py-3 text-xs font-medium"
              style={{
                backgroundColor: "var(--danger-soft)",
                borderColor: "var(--danger-border)",
                color: "var(--danger-ink)",
              }}
            >
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link href="/login" className="text-xs font-medium hover:underline" style={{ color: "var(--text-secondary)" }}>
              {isAr ? "لديك حساب بالفعل؟ تسجيل الدخول" : "Already have an account? Sign In"}
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="btn-brand flex h-11 items-center gap-2 px-6 text-xs font-semibold"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>
                {loading
                  ? isAr
                    ? "جاري إنشاء المصنع..."
                    : "Creating Factory..."
                  : isAr
                  ? "إنشاء الحساب وحفظ إعدادات المصنع"
                  : "Create Account & Save Factory Settings"}
              </span>
              <ArrowLeft className="icon-directional h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
