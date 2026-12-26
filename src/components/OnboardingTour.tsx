"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Box,
  ClipboardCheck,
  Compass,
  Cpu,
  FileSpreadsheet,
  Layers,
  Scissors,
  Truck,
  X,
} from "lucide-react";
import { useApp } from "./AppProvider";

const STORAGE_KEY = "garmentplanet_onboarding_done_v1";
const LEGACY_STORAGE_KEY = "stitchplant_onboarding_done_v1";

interface TourStep {
  code: string;
  href: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  tipAr: string;
  tipEn: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

const TOUR_STEPS: TourStep[] = [
  {
    code: "00",
    href: "/dashboard",
    titleAr: "مركز القيادة اللحظي (Command Center)",
    titleEn: "Live Command Center",
    descAr: "نظرة شاملة على إنتاج اليوم، كفاءة SAM، كفاءة الماركر، نسبة الدرجة الأولى FPY، وصافي هامش التصدير.",
    descEn: "Real-time overview of daily output, SAM efficiency, marker utilization, First Pass Yield, and True Gross Margin.",
    tipAr: "استخدم Ctrl+K في أي وقت للقفز السريع لأي محطة أو رول أو باندل.",
    tipEn: "Press Ctrl+K anytime to jump directly to any station, roll, or bundle.",
    icon: Activity,
  },
  {
    code: "01",
    href: "/dashboard/fabric-yard",
    titleAr: "مخزن الأقمشة وعزل لوط الصباغة",
    titleEn: "Fabric Yard & Shade-Lot Isolation",
    descAr: "تسجيل أثواب القماش بـ QR وعزل كل لوط صباغة لمنع خلط درجات الألوان في الشحنة.",
    descEn: "Register incoming rolls via QR and enforce Shade Lot isolation to prevent dye-lot rejections.",
    tipAr: "يدعم أجهزة ماسح الباركود USB و Bluetooth مباشرة.",
    tipEn: "Works natively with USB and Bluetooth 2D QR scanners.",
    icon: Layers,
  },
  {
    code: "02",
    href: "/dashboard/cutting",
    titleAr: "القص، كفاءة الماركر، وتوليد الباندلات",
    titleEn: "Cutting, Marker Efficiency & Bundles",
    descAr: "قارن كفاءة الماركر الفعلية بالمخططة (الهدف ≥ 85%)، سجل هالك النهايات، واطبع تذاكر QR للباندلات.",
    descEn: "Compare actual vs. planned marker efficiency (target ≥ 85%), log end-bit waste, and print QR bundle tickets.",
    tipAr: "تحسين 2% فقط في كفاءة الماركر يوفر آلاف الدولارات شهرياً.",
    tipEn: "Just a 2% marker efficiency gain saves thousands in fabric spend.",
    icon: Scissors,
  },
  {
    code: "03",
    href: "/dashboard/operator-check",
    titleAr: "صالة الحياكة و80 ماكينة (3 ضغطات)",
    titleEn: "Sewing Floor & 80-Machine 3-Tap Log",
    descAr: "واجهة لمس سريعة لتقفيل إنتاج العمال آخر اليوم (أنتج / سليم / هالك) مع فصل كامل عن جهاز البصمة.",
    descEn: "Fast 3-tap end-of-shift logging (Produced / Grade-A / Waste) kept strictly separate from biometric attendance.",
    tipAr: "تعمل أوفلاين بالكامل (Offline PWA) وتزامن عند عودة الإنترنت.",
    tipEn: "Runs fully offline as a PWA and syncs automatically when Wi-Fi returns.",
    icon: Cpu,
  },
  {
    code: "04",
    href: "/dashboard/subcontracting",
    titleAr: "الغسيل والتشغيل الخارجي",
    titleEn: "Washing & Subcontracting",
    descAr: "تابع الباندلات عند المغاسل والمطابع والتطريز، وسجل التالف لتحديث تكلفة الباندل تلقائياً.",
    descEn: "Track vendor custody across wash, print, and embroidery houses with automatic bundle cost updates.",
    tipAr: "كل قطعة تالفة عند المورد تُخصم من الرصيد وتُحسب تكلفتها لحظياً.",
    tipEn: "Vendor damages automatically reconcile custody and cost ledgers.",
    icon: Truck,
  },
  {
    code: "05",
    href: "/dashboard/quality",
    titleAr: "الجودة AQL وإعادة توزيع تكلفة المرفوض",
    titleEn: "AQL Quality & Auto Cost Redistribution",
    descAr: "فحص الدرجة الأولى والمرفوض مع توزيع تكلفة الهالك آلياً على القطع السليمة بدون قيود يدوية.",
    descEn: "Log Grade-A and rejects while the system auto-redistributes reject cost onto surviving Grade-A pcs.",
    tipAr: "يحمي المصنع من التسعير الخاطئ وكشف الخسارة متأخراً.",
    tipEn: "Eliminates hidden margin erosion before export invoicing.",
    icon: ClipboardCheck,
  },
  {
    code: "06",
    href: "/dashboard/packing",
    titleAr: "التعبئة Ratio Pack وأوامر التصدير",
    titleEn: "Ratio Pack & Export Orders",
    descAr: "بناء كراتين الشحن بملصقات QR وإقفال صافي هامش التصدير الحقيقي (FOB / CM).",
    descEn: "Build QR-labeled Ratio Pack cartons and lock True Gross Margin on FOB/CM export orders.",
    tipAr: "كل كرتونة مربوطة بالباندل ولوط الصباغة الأصلي.",
    tipEn: "Every carton traces back to its exact bundle and fabric shade lot.",
    icon: Box,
  },
  {
    code: "07",
    href: "/dashboard/accounting",
    titleAr: "المحاسبة العامة، الـ CRM، والإعدادات",
    titleEn: "Accounting, CRM & Factory Settings",
    descAr: "قائمة دخل لحظية (COGM)، أجور القطعة، إدارة عملاء التصدير، وتخصيص مراحل المصنع.",
    descEn: "Live P&L (COGM), piece-rate payroll, apparel buyers CRM, and modular factory settings.",
    tipAr: "يمكنك تفعيل أو إيقاف أي محطة حسب طبيعة مصنعك.",
    tipEn: "Enable or disable any station to match your factory workflow.",
    icon: FileSpreadsheet,
  },
];

export function OnboardingTour({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const { locale } = useApp();
  const isAr = locale === "ar";
  const [step, setStep] = useState(0);

  // Auto-open once for brand-new accounts/sessions (with one-time legacy key migration)
  useEffect(() => {
    try {
      let done = localStorage.getItem(STORAGE_KEY);
      if (!done) {
        const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
        if (legacy) {
          localStorage.setItem(STORAGE_KEY, legacy);
          done = legacy;
        }
      }
      if (!done) {
        onOpenChange(true);
      }
    } catch {
      // Ignore storage access errors
    }
  }, [onOpenChange]);

  const finishTour = () => {
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore
    }
    onOpenChange(false);
    setStep(0);
  };

  const current = TOUR_STEPS[step];
  const Icon = current.icon;
  const pct = ((step + 1) / TOUR_STEPS.length) * 100;

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(v) => {
        if (!v) finishTour();
        else onOpenChange(true);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay
          className="fixed inset-0 z-50 backdrop-blur-[2px]"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.65)" }}
        />
        <Dialog.Content
          aria-describedby={undefined}
          dir={isAr ? "rtl" : "ltr"}
          className="fixed start-1/2 top-1/2 z-50 w-[min(92vw,34rem)] -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2 overflow-hidden rounded-xl border"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-strong)",
            boxShadow: "var(--shadow-overlay)",
          }}
        >
          {/* Progress bar */}
          <div className="h-1 w-full" style={{ backgroundColor: "var(--bg-elevated)" }}>
            <div
              className="h-full transition-[width] duration-200"
              style={{ width: `${pct}%`, backgroundColor: "var(--accent)" }}
            />
          </div>

          <div className="p-6">
            <div className="flex items-center justify-between gap-3">
              <span
                className="font-mono-kpi inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium"
                style={{
                  backgroundColor: "var(--accent-soft)",
                  borderColor: "var(--accent-border)",
                  color: "var(--accent-ink)",
                }}
              >
                <Compass className="h-3.5 w-3.5" />
                {isAr
                  ? `جولة تعريفية · ${step + 1} من ${TOUR_STEPS.length}`
                  : `Guided Tour · ${step + 1} of ${TOUR_STEPS.length}`}
              </span>
              <button
                type="button"
                onClick={finishTour}
                aria-label={isAr ? "إغلاق الجولة" : "Close tour"}
                className="rounded-md p-1 transition-colors hover:bg-[var(--bg-elevated)]"
                style={{ color: "var(--text-muted)" }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 flex items-start gap-3.5">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border"
                style={{
                  backgroundColor: "var(--bg-elevated)",
                  borderColor: "var(--border-strong)",
                  color: "var(--accent-ink)",
                }}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <Dialog.Title className="text-base font-semibold leading-snug">
                  <span className="font-mono-kpi me-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
                    {current.code}
                  </span>
                  {isAr ? current.titleAr : current.titleEn}
                </Dialog.Title>
                <p className="mt-1.5 text-xs leading-relaxed sm:text-[13px]" style={{ color: "var(--text-secondary)" }}>
                  {isAr ? current.descAr : current.descEn}
                </p>
              </div>
            </div>

            <div
              className="mt-4 rounded-lg border px-3.5 py-2.5 text-xs"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-muted)",
              }}
            >
              <span className="font-medium" style={{ color: "var(--accent-ink)" }}>
                {isAr ? "نصيحة سريعة: " : "Tip: "}
              </span>
              {isAr ? current.tipAr : current.tipEn}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  router.push(current.href);
                }}
                className="btn-secondary flex h-8 items-center gap-1.5 px-3 text-xs"
              >
                {isAr ? "افتح هذه المحطة" : "Open this module"}
              </button>

              <div className="flex items-center gap-2">
                {step > 0 && (
                  <button
                    type="button"
                    onClick={() => setStep((s) => s - 1)}
                    className="btn-secondary flex h-8 items-center gap-1 px-3 text-xs"
                  >
                    <ArrowRight className="icon-directional h-3.5 w-3.5" />
                    {isAr ? "السابق" : "Back"}
                  </button>
                )}
                {step < TOUR_STEPS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => s + 1)}
                    className="btn-accent flex h-8 items-center gap-1 px-3.5 text-xs"
                  >
                    {isAr ? "التالي" : "Next"}
                    <ArrowLeft className="icon-directional h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={finishTour}
                    className="btn-brand flex h-8 items-center gap-1 px-4 text-xs"
                  >
                    {isAr ? "ابدأ العمل" : "Start using OS"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
