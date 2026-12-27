"use client";

import React, { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Printer, QrCode, ScanLine, ShieldCheck } from "lucide-react";

interface QrStep {
  code: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  img: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  whoAr: string;
  whoEn: string;
  recordsAr: string[];
  recordsEn: string[];
}

const STEPS: QrStep[] = [
  {
    code: "01",
    icon: Printer,
    img: "/showcase/qr-roll-label.jpg",
    titleAr: "طباعة QR عند الاستلام والقص",
    titleEn: "Print QR at intake and cutting",
    descAr: "النظام يطبع ملصقاً حرارياً 50×30mm لكل ثوب قماش ولكل باندل قص، بدون شراء أكواد خارجية.",
    descEn: "The system prints a 50×30mm thermal label for every fabric roll and every cut bundle, no external codes needed.",
    whoAr: "أمين المخزن ومخطط القص",
    whoEn: "Warehouse officer and cutting planner",
    recordsAr: ["رقم الثوب ولوط الصباغة", "الطول والعرض", "المقاس وكمية الباندل"],
    recordsEn: ["Roll ID and shade lot", "Length and width", "Bundle size and quantity"],
  },
  {
    code: "02",
    icon: ScanLine,
    img: "/showcase/qr-scan-floor.jpg",
    titleAr: "مسحتان على الماكينة",
    titleEn: "Two scans at the machine",
    descAr: "العامل يمسح كارنيهه ثم تذكرة الباندل. الإنتاج ودقائق SAM وأجر القطعة تتحدث فوراً بدون كتابة.",
    descEn: "The operator scans their badge, then the bundle ticket. Output, SAM minutes and piece-rate pay update instantly with no typing.",
    whoAr: "عامل الماكينة",
    whoEn: "Machine operator",
    recordsAr: ["هوية العامل والوقت", "الباندل والعملية", "دقائق SAM المكتسبة"],
    recordsEn: ["Operator identity and time", "Bundle and operation", "Earned SAM minutes"],
  },
  {
    code: "03",
    icon: ShieldCheck,
    img: "/showcase/qr-qc-tablet.jpg",
    titleAr: "جودة بضغطة وإعادة توزيع التكلفة",
    titleEn: "One-tap QC and cost redistribution",
    descAr: "مشرف الجودة يمسح نفس الباندل ويضغط الكل سليم أو +1 هالك، فتتحدث تكلفة القطعة السليمة لحظياً.",
    descEn: "The QC inspector scans the same bundle and taps All Good or +1 Reject, and the Grade-A unit cost updates live.",
    whoAr: "مشرف الجودة",
    whoEn: "QC inspector",
    recordsAr: ["سليم / إعادة تشغيل / هالك", "كود العيب", "تكلفة القطعة بعد إعادة التوزيع"],
    recordsEn: ["Pass / rework / reject", "Defect code", "Unit cost after redistribution"],
  },
];

export function QrFlow({ isAr }: { isAr: boolean }) {
  const [active, setActive] = useState(0);
  const step = STEPS[active];
  const Icon = step.icon;

  return (
    <section id="workflow" className="mx-auto max-w-7xl px-4 pb-14 lg:px-8">
      <div className="mb-8 text-center">
        <span
          className="font-mono-kpi inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium"
          style={{
            backgroundColor: "var(--accent-soft)",
            borderColor: "var(--accent-border)",
            color: "var(--accent-ink)",
          }}
        >
          <QrCode className="h-3.5 w-3.5" />
          {isAr ? "كيف يعمل نظام QR" : "How QR tracking works"}
        </span>
        <h2 className="mt-3 text-2xl font-semibold">
          {isAr ? "من الثوب إلى الكرتونة بثلاث مسحات" : "From roll to carton in three scans"}
        </h2>
        <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
          {isAr
            ? "طابعة حرارية اقتصادية (Xprinter / Zebra) + ماسح 2D بـ USB أو Bluetooth، والعامل لا يكتب حرفاً واحداً"
            : "A low-cost thermal printer (Xprinter / Zebra) plus a 2D USB or Bluetooth scanner, and nobody types a thing"}
        </p>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="card-industrial overflow-hidden lg:col-span-7">
          <div className="relative aspect-[16/9] w-full" style={{ backgroundColor: "var(--bg-elevated)" }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={step.code}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="absolute inset-0"
              >
                <Image
                  src={step.img}
                  alt={isAr ? step.titleAr : step.titleEn}
                  fill
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="object-cover"
                />
              </motion.div>
            </AnimatePresence>
            <span
              className="font-mono-kpi absolute start-3 top-3 inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium"
              style={{
                backgroundColor: "var(--bg-glass)",
                borderColor: "var(--border-strong)",
                color: "var(--text-primary)",
              }}
            >
              <Icon className="h-3.5 w-3.5" style={{ color: "var(--accent-ink)" }} />
              {isAr ? `الخطوة ${step.code}` : `Step ${step.code}`}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:col-span-5">
          {STEPS.map((s, idx) => {
            const on = idx === active;
            const SIcon = s.icon;
            return (
              <button
                key={s.code}
                type="button"
                onClick={() => setActive(idx)}
                className="rounded-lg border p-3.5 text-start transition-[background-color,border-color,transform] duration-150 active:scale-[0.99]"
                style={{
                  backgroundColor: on ? "var(--bg-elevated)" : "var(--bg-surface)",
                  borderColor: on ? "var(--accent)" : "var(--border-subtle)",
                }}
                aria-pressed={on}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="font-mono-kpi flex h-6 w-6 shrink-0 items-center justify-center rounded border text-[11px] font-medium"
                    style={{
                      backgroundColor: on ? "var(--accent-soft)" : "var(--bg-canvas)",
                      borderColor: on ? "var(--accent-border)" : "var(--border-subtle)",
                      color: on ? "var(--accent-ink)" : "var(--text-muted)",
                    }}
                  >
                    {s.code}
                  </span>
                  <SIcon className="h-4 w-4 shrink-0" style={{ color: "var(--text-muted)" }} />
                  <span className="text-sm font-semibold">{isAr ? s.titleAr : s.titleEn}</span>
                </div>
                {on && (
                  <div className="mt-3 space-y-3">
                    <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                      {isAr ? s.descAr : s.descEn}
                    </p>
                    <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {isAr ? "المسؤول: " : "Who: "}
                      <span style={{ color: "var(--text-primary)" }}>{isAr ? s.whoAr : s.whoEn}</span>
                    </div>
                    <ul className="space-y-1">
                      {(isAr ? s.recordsAr : s.recordsEn).map((r) => (
                        <li key={r} className="flex items-center gap-2 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                          <span className="h-1 w-1 rounded-full" style={{ backgroundColor: "var(--accent)" }} />
                          {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
