"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Fingerprint, Layers, Save, Sliders } from "lucide-react";
import { useApp } from "@/components/AppProvider";

interface FactorySettingsState {
  factoryName: string;
  logoDataUrl: string;
  currency: "EGP" | "USD" | "EUR";
  machineCount: number;
  workerCount: number;
  departments: string[];
  shiftMinutes: number;
  overheadPerSam: number;
  markerAlertPct: number;
  targetSamEffPct: number;
  maxRejectPct: number;
  aqlLevel: "1.5" | "2.5" | "4.0";
  biometricBrand: "ZKTeco" | "Hikvision" | "ADMS";
  biometricIp: string;
}

const DEFAULT_SETTINGS: FactorySettingsState = {
  factoryName: "Delta Apparel Export Factory",
  logoDataUrl: "",
  currency: "EGP",
  machineCount: 80,
  workerCount: 95,
  departments: ["مخزن الأقمشة", "القص", "الحياكة", "الغسيل والتشطيب", "الجودة AQL", "التعبئة والتصدير"],
  shiftMinutes: 480,
  overheadPerSam: 0.045,
  markerAlertPct: 85.0,
  targetSamEffPct: 82.0,
  maxRejectPct: 2.0,
  aqlLevel: "2.5",
  biometricBrand: "ZKTeco",
  biometricIp: "192.168.1.201",
};

const SETTINGS_KEY = "garmentplanet_factory_settings_v1";
const LEGACY_SETTINGS_KEY = "stitchplant_factory_settings_v1";

export default function SettingsPage() {
  const { locale, config, toggleStation, updateBranding } = useApp();
  const isAr = locale === "ar";

  const [settings, setSettings] = useState<FactorySettingsState>(DEFAULT_SETTINGS);
  const [newDept, setNewDept] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      let raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) {
        const legacy = localStorage.getItem(LEGACY_SETTINGS_KEY);
        if (legacy) {
          localStorage.setItem(SETTINGS_KEY, legacy);
          raw = legacy;
        }
      }
      if (raw) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(raw) });
    } catch {
      // ignore
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
    updateBranding(settings.factoryName, settings.logoDataUrl);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight">
          {isAr ? "إعدادات المصنع والخصائص التشغيلية" : "Factory Settings & Platform Configuration"}
        </h1>
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          {isAr
            ? "تحكم كامل في عملة المصنع، عدد الماكينات، معدلات التحميل، تفعيل المراحل الستة، وربط جهاز البصمة."
            : "Configure currency, machine count, SAM overhead rates, active station modules, and biometric terminal sync."}
        </p>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Factory Profile & Costing */}
        <div className="card-industrial space-y-4 p-5">
          <div className="flex items-center gap-2 border-b pb-3" style={{ borderColor: "var(--border-subtle)" }}>
            <Sliders className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-bold">{isAr ? "بيانات المصنع ومعايير التكلفة" : "Facility & Costing Parameters"}</h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                {isAr ? "اسم المصنع / المنشأة" : "Factory Name"}
              </label>
              <input
                value={settings.factoryName}
                onChange={(e) => setSettings({ ...settings, factoryName: e.target.value })}
                className="mt-1 w-full rounded border px-3 py-2 text-xs"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                {isAr ? "شعار المصنع (Logo White-Label)" : "Factory Logo (White-Label)"}
              </label>
              <div className="mt-1 flex items-center gap-3">
                {settings.logoDataUrl ? (
                  <img
                    src={settings.logoDataUrl}
                    alt="Factory Logo"
                    className="h-10 w-10 rounded border object-contain p-1"
                    style={{ borderColor: "var(--border-subtle)" }}
                  />
                ) : (
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded border text-[10px]"
                    style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}
                  >
                    LOGO
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === "string") {
                        setSettings((prev) => ({ ...prev, logoDataUrl: reader.result as string }));
                      }
                    };
                    reader.readAsDataURL(file);
                  }}
                  className="text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                {isAr ? "إجمالي عدد العمال" : "Total Workers"}
              </label>
              <input
                type="number"
                value={settings.workerCount}
                onChange={(e) => setSettings({ ...settings, workerCount: Number(e.target.value) })}
                className="font-mono-kpi mt-1 w-full rounded border px-3 py-2 text-xs"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              />
            </div>

            <div>
              <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                {isAr ? "هدف كفاءة الحياكة SAM %" : "Target SAM Efficiency %"}
              </label>
              <input
                type="number"
                step="0.5"
                value={settings.targetSamEffPct}
                onChange={(e) => setSettings({ ...settings, targetSamEffPct: Number(e.target.value) })}
                className="font-mono-kpi mt-1 w-full rounded border px-3 py-2 text-xs"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              />
            </div>

            <div>
              <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                {isAr ? "أقصى نسبة هالك مقبولة %" : "Max Allowed Reject %"}
              </label>
              <input
                type="number"
                step="0.1"
                value={settings.maxRejectPct}
                onChange={(e) => setSettings({ ...settings, maxRejectPct: Number(e.target.value) })}
                className="font-mono-kpi mt-1 w-full rounded border px-3 py-2 text-xs text-red-400"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                {isAr ? "أقسام المصنع المخصصة" : "Custom Factory Departments"}
              </label>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {settings.departments.map((d) => (
                  <span
                    key={d}
                    className="inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px]"
                    style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
                  >
                    {d}
                    <button
                      type="button"
                      onClick={() =>
                        setSettings((prev) => ({
                          ...prev,
                          departments: prev.departments.filter((x) => x !== d),
                        }))
                      }
                      className="text-red-400"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="mt-2 flex gap-2">
                <input
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value)}
                  placeholder={isAr ? "أضف قسماً جديداً (مثل: التطريز)..." : "Add department..."}
                  className="flex-1 rounded border px-2.5 py-1.5 text-xs"
                  style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newDept.trim()) return;
                    setSettings((prev) => ({ ...prev, departments: [...prev.departments, newDept.trim()] }));
                    setNewDept("");
                  }}
                  className="rounded border px-3 py-1.5 text-xs font-bold"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  {isAr ? "+ إضافة" : "+ Add"}
                </button>
              </div>
            </div>

            <div>
              <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                {isAr ? "العملة الأساسية" : "Base Currency"}
              </label>
              <select
                value={settings.currency}
                onChange={(e) => setSettings({ ...settings, currency: e.target.value as FactorySettingsState["currency"] })}
                className="font-mono-kpi mt-1 w-full rounded border px-3 py-2 text-xs"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              >
                <option value="EGP">EGP (جنيه مصري)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>

            <div>
              <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                {isAr ? "عدد ماكينات الحياكة" : "Total Sewing Machines"}
              </label>
              <input
                type="number"
                value={settings.machineCount}
                onChange={(e) => setSettings({ ...settings, machineCount: Number(e.target.value) })}
                className="font-mono-kpi mt-1 w-full rounded border px-3 py-2 text-xs"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              />
            </div>

            <div>
              <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                {isAr ? "دقائق الوردية اليومية" : "Shift Minutes"}
              </label>
              <input
                type="number"
                value={settings.shiftMinutes}
                onChange={(e) => setSettings({ ...settings, shiftMinutes: Number(e.target.value) })}
                className="font-mono-kpi mt-1 w-full rounded border px-3 py-2 text-xs"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              />
            </div>

            <div>
              <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                {isAr ? "معدل التحميل لكل دقيقة SAM" : "Overhead Rate / SAM Min"}
              </label>
              <input
                type="number"
                step="0.005"
                value={settings.overheadPerSam}
                onChange={(e) => setSettings({ ...settings, overheadPerSam: Number(e.target.value) })}
                className="font-mono-kpi mt-1 w-full rounded border px-3 py-2 text-xs"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              />
            </div>

            <div>
              <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                {isAr ? "حد تنبيه كفاءة الماركر %" : "Marker Alert Threshold %"}
              </label>
              <input
                type="number"
                step="0.5"
                value={settings.markerAlertPct}
                onChange={(e) => setSettings({ ...settings, markerAlertPct: Number(e.target.value) })}
                className="font-mono-kpi mt-1 w-full rounded border px-3 py-2 text-xs"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              />
            </div>

            <div>
              <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                {isAr ? "معيار فحص الجودة AQL" : "AQL Inspection Standard"}
              </label>
              <select
                value={settings.aqlLevel}
                onChange={(e) => setSettings({ ...settings, aqlLevel: e.target.value as FactorySettingsState["aqlLevel"] })}
                className="font-mono-kpi mt-1 w-full rounded border px-3 py-2 text-xs"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              >
                <option value="1.5">AQL 1.5 (Strict Export)</option>
                <option value="2.5">AQL 2.5 (Standard)</option>
                <option value="4.0">AQL 4.0 (Local)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Station Toggles & Biometric Device */}
        <div className="space-y-6">
          <div className="card-industrial space-y-3 p-5">
            <div className="flex items-center gap-2 border-b pb-3" style={{ borderColor: "var(--border-subtle)" }}>
              <Layers className="h-4 w-4 text-amber-400" />
              <h2 className="text-sm font-bold">{isAr ? "تفعيل المراحل التشغيلية (platform_config)" : "Active Station Modules"}</h2>
            </div>
            <div className="space-y-2">
              {stationToggles.map((st) => (
                <label
                  key={st.key}
                  className="flex cursor-pointer items-center justify-between rounded border px-3 py-2 text-xs"
                  style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
                >
                  <span className="font-semibold">{isAr ? st.ar : st.en}</span>
                  <input
                    type="checkbox"
                    checked={config[st.key]}
                    onChange={() => toggleStation(st.key)}
                    className="h-4 w-4 accent-amber-400"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="card-industrial space-y-3 p-5">
            <div className="flex items-center gap-2 border-b pb-3" style={{ borderColor: "var(--border-subtle)" }}>
              <Fingerprint className="h-4 w-4 text-amber-400" />
              <h2 className="text-sm font-bold">{isAr ? "ربط جهاز البصمة (الحضور والانصراف)" : "Biometric Terminal Integration"}</h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>{isAr ? "نوع الجهاز" : "Device Protocol"}</label>
                <select
                  value={settings.biometricBrand}
                  onChange={(e) => setSettings({ ...settings, biometricBrand: e.target.value as FactorySettingsState["biometricBrand"] })}
                  className="font-mono-kpi mt-1 w-full rounded border px-3 py-2 text-xs"
                  style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                >
                  <option value="ZKTeco">ZKTeco (ADMS Push)</option>
                  <option value="Hikvision">Hikvision ISAPI</option>
                  <option value="ADMS">Generic ADMS Webhook</option>
                </select>
              </div>
              <div>
                <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>{isAr ? "عنوان IP الجهاز" : "Terminal IP"}</label>
                <input
                  value={settings.biometricIp}
                  onChange={(e) => setSettings({ ...settings, biometricIp: e.target.value })}
                  className="font-mono-kpi mt-1 w-full rounded border px-3 py-2 text-xs"
                  style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 flex items-center gap-3">
          <button type="submit" className="btn-accent flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm">
            <Save className="h-4 w-4" /> {isAr ? "حفظ إعدادات المصنع" : "Save Factory Settings"}
          </button>
          {saved && (
            <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
              <CheckCircle2 className="h-4 w-4" /> {isAr ? "تم حفظ الإعدادات بنجاح" : "Settings saved"}
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
