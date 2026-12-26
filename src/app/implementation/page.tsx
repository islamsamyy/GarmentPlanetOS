"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Factory } from "lucide-react";
import { useApp } from "@/components/AppProvider";

const DAYS = [
  { days: "اليوم 1 – 2", enDays: "Day 1–2", titleAr: "إعداد المصنع والبيانات الافتتاحية", titleEn: "Factory Setup & Data Migration", detailAr: "رفع شعار المصنع، ضبط العملة والأقسام، واستيراد أرصدة الأقمشة والعمال من Excel/CSV.", detailEn: "Upload logo, configure departments/currency, and import opening fabric stock & operators via CSV." },
  { days: "اليوم 3 – 4", enDays: "Day 3–4", titleAr: "تجهيز طابعة QR وجهاز البصمة", titleEn: "QR Thermal Printer & Biometric Sync", detailAr: "ربط طابعة 50×30mm وماسح الباركود في المخزن، وتوصيل جهاز ZKTeco/Hikvision عبر ADMS.", detailEn: "Connect 50×30mm thermal printer, USB/Bluetooth QR gun, and ZKTeco/Hikvision ADMS webhook." },
  { days: "اليوم 5 – 7", enDays: "Day 5–7", titleAr: "تدريب المخزن والقص والمحاسبة", titleEn: "Warehouse, Cutting & Accounting Training", detailAr: "تدريب أمين المخزن ومخطط القص على لوط الصباغة والماركر، وتدريب المحاسب على COGM وAR/AP.", detailEn: "Train warehouse & cutting leads on shade-lot QR and marker logs, plus accounting COGM/AR/AP." },
  { days: "اليوم 8 – 10", enDays: "Day 8–10", titleAr: "تشغيل تجريبي على خط حياكة واحد", titleEn: "Pilot Run on 1 Sewing Line", detailAr: "تطبيق نظام المسحتين (كارنيه + باندل) وتقفيل آخر اليوم بـ 3 ضغطات وفحص جودة AQL.", detailEn: "Run 2-scan QR tickets, 3-tap end-of-shift logging, and AQL reject redistribution on 1 pilot line." },
  { days: "اليوم 11 – 13", enDays: "Day 11–13", titleAr: "تعميم التشغيل على جميع الماكينات", titleEn: "Full Plant Rollout (All Machines)", detailAr: "تفعيل كل الخطوط، موازنة الـ SAM بمحرك بحوث العمليات (OR)، ومتابعة تنبيهات Andon وWIP.", detailEn: "Scale to all machines, balance lines with the OR engine, and activate Kanban WIP/Andon alerts." },
  { days: "اليوم 14", enDays: "Day 14", titleAr: "قفل أول دورة تصدير وتقارير الإدارة", titleEn: "Go-Live & Executive Sign-Off", detailAr: "استخراج التقارير الـ 20 التنفيذية، مراجعة هامش التصدير الحقيقي، واعتماد التشغيل الكامل.", detailEn: "Generate all 20 executive A4/CSV reports, lock true export margins, and sign off full Go-Live." },
];

export default function ImplementationPage() {
  const { locale } = useApp();
  const isAr = locale === "ar";

  return (
    <div dir={isAr ? "rtl" : "ltr"} className="min-h-screen px-4 py-10 lg:px-8" style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-primary)" }}>
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-5" style={{ borderColor: "var(--border-subtle)" }}>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: "var(--accent)", color: "var(--accent-contrast)" }}>
              <Factory className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold">
                {isAr ? "خطة تطبيق Garment Planet OS في 14 يوماً" : "Garment Planet OS — 14-Day Factory Rollout Plan"}
              </h1>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                {isAr ? "انتقال سلس من الورق والإكسل إلى تشغيل رقمي كامل بدون تعطيل الإنتاج" : "Zero-downtime transition from paper/Excel to full digital MES + ERP"}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href="/" className="rounded-md border px-3 py-2 text-xs font-bold" style={{ borderColor: "var(--border-subtle)" }}>
              {isAr ? "الرئيسية" : "Home"}
            </Link>
            <Link href="/dashboard" className="btn-accent flex items-center gap-1.5 rounded-md px-4 py-2 text-xs">
              {isAr ? "افتح الداشبورد" : "Open Dashboard"}
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {DAYS.map((step) => (
            <div key={step.days} className="card-industrial p-5">
              <div className="flex items-center justify-between">
                <span className="rounded bg-amber-500/15 px-2.5 py-0.5 font-mono-kpi text-xs font-bold text-amber-400">
                  {isAr ? step.days : step.enDays}
                </span>
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              </div>
              <h2 className="mt-3 text-sm font-extrabold">{isAr ? step.titleAr : step.titleEn}</h2>
              <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                {isAr ? step.detailAr : step.detailEn}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
