"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

type Category = "all" | "materials" | "production" | "quality" | "export";

interface ShowcaseItem {
  id: string;
  category: Exclude<Category, "all">;
  src: string;
  href: string;
  code: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  metricAr: string;
  metricEn: string;
}

const ITEMS: ShowcaseItem[] = [
  {
    id: "fabric",
    category: "materials",
    src: "/showcase/fabric-yard.jpg",
    href: "/dashboard/fabric-yard",
    code: "01",
    titleAr: "مخزن الأقمشة وعزل لوط الصباغة",
    titleEn: "Fabric yard & shade-lot isolation",
    descAr: "كل ثوب له QR وبطاقة لوط صباغة، ورصيد الأمتار يتحدث عند كل صرف.",
    descEn: "Every roll carries a QR passport and shade lot; meter balance updates on each issue.",
    metricAr: "منع خلط اللوطات",
    metricEn: "Zero mixed dye lots",
  },
  {
    id: "cutting",
    category: "materials",
    src: "/showcase/cutting-room.jpg",
    href: "/dashboard/cutting",
    code: "02",
    titleAr: "القص وكفاءة الماركر",
    titleEn: "Cutting & marker efficiency",
    descAr: "مقارنة كفاءة الماركر الفعلية بالمخططة وتوليد باندلات QR بالمقاسات.",
    descEn: "Actual vs. planned marker efficiency, with size-ratio QR bundles generated automatically.",
    metricAr: "الهدف ≥ 85%",
    metricEn: "Target ≥ 85%",
  },
  {
    id: "sewing",
    category: "production",
    src: "/showcase/sewing-floor.jpg",
    href: "/dashboard/operator-check",
    code: "03",
    titleAr: "صالة الحياكة وتسجيل IN / OUT",
    titleEn: "Sewing floor & IN / OUT logging",
    descAr: "حضور وانصراف بضغطة، ثم أنتج وسليم وهالك لكل عامل، يعمل أوفلاين.",
    descEn: "One-tap IN/OUT, then produced, pass and reject per operator, working offline.",
    metricAr: "كفاءة SAM لحظية",
    metricEn: "Live SAM efficiency",
  },
  {
    id: "quality",
    category: "quality",
    src: "/showcase/quality-aql.jpg",
    href: "/dashboard/quality",
    code: "05",
    titleAr: "الجودة AQL وإعادة توزيع التكلفة",
    titleEn: "AQL quality & cost redistribution",
    descAr: "تكلفة المرفوض تتوزع تلقائياً على القطع السليمة بدون قيود يدوية.",
    descEn: "Reject cost is redistributed onto surviving Grade-A pieces with no manual journals.",
    metricAr: "تكلفة حقيقية للقطعة",
    metricEn: "True unit cost",
  },
  {
    id: "packing",
    category: "export",
    src: "/showcase/packing-export.jpg",
    href: "/dashboard/packing",
    code: "06",
    titleAr: "التعبئة والتصدير",
    titleEn: "Packing & export",
    descAr: "كراتين Ratio Pack بملصقات QR مربوطة بأمر التصدير والهامش.",
    descEn: "Ratio-pack cartons with QR labels linked to the export order and margin.",
    metricAr: "هامش FOB / CM مقفول",
    metricEn: "Locked FOB / CM margin",
  },
  {
    id: "command",
    category: "export",
    src: "/showcase/command-center.jpg",
    href: "/dashboard",
    code: "00",
    titleAr: "مركز القيادة والتقارير",
    titleEn: "Command center & reports",
    descAr: "لوحة واحدة للإنتاج والجودة والتكلفة مع فلتر تاريخي بالشهر أو السنة.",
    descEn: "One board for output, quality and cost, with month and year history filters.",
    metricAr: "بيانات تاريخية",
    metricEn: "Historical filters",
  },
];

const FILTERS: { id: Category; ar: string; en: string }[] = [
  { id: "all", ar: "الكل", en: "All" },
  { id: "materials", ar: "الخامات والقص", en: "Materials" },
  { id: "production", ar: "الإنتاج", en: "Production" },
  { id: "quality", ar: "الجودة", en: "Quality" },
  { id: "export", ar: "التصدير والقيادة", en: "Export & control" },
];

export function ShowcaseGallery({ isAr }: { isAr: boolean }) {
  const [filter, setFilter] = useState<Category>("all");
  const visible = filter === "all" ? ITEMS : ITEMS.filter((i) => i.category === filter);

  return (
    <section id="showcase" className="border-b px-4 py-16 lg:px-8" style={{ borderColor: "var(--border-subtle)" }}>
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span
              className="font-mono-kpi inline-block rounded-md border px-2.5 py-1 text-[11px] font-medium"
              style={{
                backgroundColor: "var(--accent-soft)",
                borderColor: "var(--accent-border)",
                color: "var(--accent-ink)",
              }}
            >
              {isAr ? "معرض النظام" : "System showcase"}
            </span>
            <h2 className="mt-3 text-2xl font-semibold sm:text-3xl">
              {isAr ? "من أرضية المصنع إلى شاشة التحكم" : "From the factory floor to the control screen"}
            </h2>
            <p className="mt-1 max-w-xl text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
              {isAr
                ? "كل قسم في المصنع له شاشة مقابلة في النظام. اختر قسماً لترى ما يحدث على الأرض وما يسجله النظام."
                : "Every department on the floor has a matching screen in the system. Pick one to see what happens on the floor and what the system records."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className="rounded-md border px-3 py-1.5 text-xs font-medium transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.98]"
                  style={{
                    backgroundColor: active ? "var(--primary-bg)" : "var(--bg-surface)",
                    color: active ? "var(--primary-fg)" : "var(--text-secondary)",
                    borderColor: active ? "transparent" : "var(--border-subtle)",
                  }}
                >
                  {isAr ? f.ar : f.en}
                </button>
              );
            })}
          </div>
        </div>

        <motion.div layout className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((item) => (
              <motion.article
                layout
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="card-industrial group overflow-hidden"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden" style={{ backgroundColor: "var(--bg-elevated)" }}>
                  <Image
                    src={item.src}
                    alt={isAr ? `${item.titleAr} — ${item.descAr}` : `${item.titleEn} — ${item.descEn}`}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-[1.03]"
                  />
                  <span
                    className="font-mono-kpi absolute start-3 top-3 rounded-md border px-2 py-0.5 text-[11px] font-medium"
                    style={{
                      backgroundColor: "var(--bg-glass)",
                      borderColor: "var(--border-strong)",
                      color: "var(--text-primary)",
                    }}
                  >
                    {item.code}
                  </span>
                </div>
                <div className="space-y-2 p-4">
                  <h3 className="text-sm font-semibold">{isAr ? item.titleAr : item.titleEn}</h3>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                    {isAr ? item.descAr : item.descEn}
                  </p>
                  <div
                    className="flex items-center justify-between border-t pt-3 text-[11px]"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    <span className="font-mono-kpi" style={{ color: "var(--accent-ink)" }}>
                      {isAr ? item.metricAr : item.metricEn}
                    </span>
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-1 font-medium hover:underline"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {isAr ? "افتح الشاشة" : "Open screen"}
                      <ArrowLeft className="icon-directional h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
