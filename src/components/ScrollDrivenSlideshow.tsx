"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowLeft, ChevronDown, ChevronUp } from "lucide-react";

interface SlideItem {
  id: string;
  code: string;
  src: string;
  href: string;
  tagAr: string;
  tagEn: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  metricAr: string;
  metricEn: string;
  accentVar: string;
}

const SLIDES: SlideItem[] = [
  {
    id: "fabric",
    code: "01",
    src: "/showcase/fabric-yard.jpg",
    href: "/dashboard/fabric-yard",
    tagAr: "مخزن الأقمشة",
    tagEn: "Fabric yard",
    titleAr: "عزل لوط الصباغة قبل أول مقص",
    titleEn: "Shade-lot isolation before the first cut",
    descAr: "كل ثوب قماش يأخذ QR وبطاقة لوط صباغة (Shade Lot)، ورصيد الأمتار يتحدث لحظياً مع كل صرف.",
    descEn: "Every fabric roll gets a QR passport and Shade Lot tag, with meter balances updated live on each issue.",
    metricAr: "329.7m متاح · 4 لوطات معزولة",
    metricEn: "329.7 m in stock · 4 isolated lots",
    accentVar: "var(--viz-active)",
  },
  {
    id: "cutting",
    code: "02",
    src: "/showcase/cutting-room.jpg",
    href: "/dashboard/cutting",
    tagAr: "صالة القص",
    tagEn: "Cutting room",
    titleAr: "كفاءة الماركر وتوليد باندلات QR",
    titleEn: "Marker efficiency & QR bundle generation",
    descAr: "مقارنة كفاءة الماركر الفعلية بالمخططة، رصد هالك نهايات الأثواب، وتوليد باندلات مقاسات جاهزة للخط.",
    descEn: "Compare actual vs. planned Marker Efficiency %, track end-bit waste, and generate size-ratio QR bundles.",
    metricAr: "84.8% كفاءة ماركر · الهدف ≥ 85%",
    metricEn: "84.8% marker efficiency · Target ≥ 85%",
    accentVar: "var(--chart-2)",
  },
  {
    id: "sewing",
    code: "03",
    src: "/showcase/sewing-floor.jpg",
    href: "/dashboard/operator-check",
    tagAr: "خطوط الحياكة",
    tagEn: "Sewing floor",
    titleAr: "80 ماكينة · 3 ضغطات آخر الوردية",
    titleEn: "80 machines · 3 taps at end of shift",
    descAr: "فصل حضور البصمة عن تقفيل الإنتاج، وقياس دقائق SAM/SMV لحظياً مع العمل أوفلاين بالكامل.",
    descEn: "Separate biometric attendance from shift output, with live SAM/SMV efficiency and full offline PWA support.",
    metricAr: "كفاءة SAM لحظية · Offline PWA",
    metricEn: "Live SAM efficiency · Offline PWA",
    accentVar: "var(--chart-3)",
  },
  {
    id: "quality",
    code: "04",
    src: "/showcase/quality-aql.jpg",
    href: "/dashboard/quality",
    tagAr: "فحص الجودة AQL",
    tagEn: "AQL quality",
    titleAr: "إعادة توزيع تكلفة المرفوض تلقائياً",
    titleEn: "Automatic reject cost redistribution",
    descAr: "تسجيل الدرجة الأولى والثانية والهالك، وتوزيع تكلفة المرفوض على القطع السليمة بدون قيود يدوية.",
    descEn: "Log Grade-A, Grade-B and scrap, automatically spreading reject cost onto surviving Grade-A pieces.",
    metricAr: "Zero-Drift SQL Costing",
    metricEn: "Zero-drift SQL costing",
    accentVar: "var(--chart-6)",
  },
  {
    id: "packing",
    code: "05",
    src: "/showcase/packing-export.jpg",
    href: "/dashboard/packing",
    tagAr: "التعبئة والتصدير",
    tagEn: "Packing & export",
    titleAr: "كراتين Ratio Pack وهامش التصدير الحقيقي",
    titleEn: "Ratio-pack cartons & true export margin",
    descAr: "تجهيز كراتين التصدير بملصقات QR مربوطة بأمر الشغل وقفل صافي هامش التصدير (FOB / CM).",
    descEn: "Build Ratio Pack cartons with QR shipping labels linked to the order and locked FOB/CM gross margin.",
    metricAr: "هامش تصدير حقيقي 28.3%",
    metricEn: "28.3% true export margin",
    accentVar: "var(--chart-1)",
  },
  {
    id: "command",
    code: "06",
    src: "/showcase/command-center.jpg",
    href: "/dashboard",
    tagAr: "مركز القيادة",
    tagEn: "Command center",
    titleAr: "لوحة واحدة للإنتاج والجودة والتكلفة",
    titleEn: "One board for output, quality & cost",
    descAr: "متابعة حية لكل مراحل المصنع مع فلاتر تاريخية بالشهر والسنة وربط مباشر بالمحاسبة العامة COGM.",
    descEn: "Live visibility across every factory stage with monthly/yearly history filters and direct COGM accounting.",
    metricAr: "بيانات تاريخية · تقارير فورية",
    metricEn: "Historical filters · Live reports",
    accentVar: "var(--accent)",
  },
];

function ScrubbedSlide({
  slide,
  index,
  total,
  progress,
  isAr,
  isActive,
}: {
  slide: SlideItem;
  index: number;
  total: number;
  progress: MotionValue<number>;
  isAr: boolean;
  isActive: boolean;
}) {
  const step = 1 / (total - 1);
  const center = index * step;
  const prev = Math.max(0, center - step);
  const next = Math.min(1, center + step);

  // Direction-aware horizontal travel: in RTL slides enter from left (-x) and exit to right (+x);
  // in LTR slides enter from right (+x) and exit to left (-x).
  const dirSign = isAr ? -1 : 1;

  const opacity = useTransform(
    progress,
    index === 0
      ? [0, next * 0.72, next]
      : index === total - 1
      ? [prev, prev + step * 0.28, 1]
      : [prev, center - step * 0.22, center, center + step * 0.22, next],
    index === 0
      ? [1, 1, 0]
      : index === total - 1
      ? [0, 1, 1]
      : [0, 1, 1, 1, 0]
  );

  const x = useTransform(
    progress,
    index === 0
      ? [0, next]
      : index === total - 1
      ? [prev, 1]
      : [prev, center, next],
    index === 0
      ? ["0%", `${-14 * dirSign}%`]
      : index === total - 1
      ? [`${14 * dirSign}%`, "0%"]
      : [`${14 * dirSign}%`, "0%", `${-14 * dirSign}%`]
  );

  const scale = useTransform(
    progress,
    index === 0
      ? [0, next]
      : index === total - 1
      ? [prev, 1]
      : [prev, center, next],
    index === 0
      ? [1, 0.94]
      : index === total - 1
      ? [0.94, 1]
      : [0.94, 1, 0.94]
  );

  const imgScale = useTransform(
    progress,
    index === 0
      ? [0, next]
      : index === total - 1
      ? [prev, 1]
      : [prev, center, next],
    index === 0
      ? [1.02, 1.1]
      : index === total - 1
      ? [1.1, 1.02]
      : [1.1, 1.02, 1.1]
  );

  return (
    <motion.article
      aria-hidden={!isActive}
      style={{
        opacity,
        x,
        scale,
        pointerEvents: isActive ? "auto" : "none",
      }}
      className="absolute inset-0 grid grid-cols-1 overflow-hidden rounded-xl border lg:grid-cols-12"
      data-slide-id={slide.id}
    >
      {/* Visual panel */}
      <div
        className="relative min-h-[220px] overflow-hidden sm:min-h-[280px] lg:col-span-7 lg:min-h-full"
        style={{ backgroundColor: "var(--bg-elevated)" }}
      >
        <motion.div style={{ scale: imgScale }} className="absolute inset-0">
          <Image
            src={slide.src}
            alt={isAr ? `${slide.titleAr} — ${slide.descAr}` : `${slide.titleEn} — ${slide.descEn}`}
            fill
            priority={index === 0}
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="object-cover"
          />
        </motion.div>
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, var(--bg-canvas) 0%, transparent 45%)",
            opacity: 0.72,
          }}
        />
        <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
          <span
            className="font-mono-kpi rounded-md border px-2.5 py-1 text-xs font-semibold"
            style={{
              backgroundColor: "var(--bg-glass)",
              borderColor: "var(--border-strong)",
              color: "var(--text-primary)",
            }}
          >
            <bdi dir="ltr">{slide.code} / 0{total}</bdi>
          </span>
          <span
            className="rounded-md border px-2.5 py-1 text-[11px] font-medium"
            style={{
              backgroundColor: "var(--bg-glass)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          >
            {isAr ? slide.tagAr : slide.tagEn}
          </span>
        </div>
      </div>

      {/* Content panel */}
      <div
        className="flex flex-col justify-between gap-5 p-5 sm:p-7 lg:col-span-5"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: slide.accentVar }}
            />
            <span
              className="text-xs font-medium"
              style={{ color: "var(--text-muted)" }}
            >
              {isAr ? slide.tagAr : slide.tagEn}
            </span>
          </div>
          <h3 className="text-xl font-semibold leading-snug sm:text-2xl">
            {isAr ? slide.titleAr : slide.titleEn}
          </h3>
          <p
            className="text-sm leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            {isAr ? slide.descAr : slide.descEn}
          </p>
        </div>

        <div className="space-y-4">
          <div
            className="rounded-lg border px-3.5 py-2.5"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              {isAr ? "مؤشر التشغيل" : "Live operational metric"}
            </div>
            <div
              className="font-mono-kpi mt-0.5 text-sm font-semibold"
              style={{ color: "var(--accent-ink)" }}
            >
              <bdi dir="ltr">{isAr ? slide.metricAr : slide.metricEn}</bdi>
            </div>
          </div>

          <Link
            href={slide.href}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-opacity hover:opacity-90"
            style={{
              backgroundColor: "var(--primary-bg)",
              color: "var(--primary-fg)",
            }}
          >
            {isAr ? "افتح الشاشة التفاعلية" : "Open interactive screen"}
            <ArrowLeft className="icon-directional h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

export function ScrollDrivenSlideshow({ isAr }: { isAr: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<"down" | "up">("down");

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    mass: 0.35,
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const prev = scrollYProgress.getPrevious() ?? latest;
    if (latest > prev) setDirection("down");
    else if (latest < prev) setDirection("up");

    const nextIdx = Math.min(
      SLIDES.length - 1,
      Math.max(0, Math.round(latest * (SLIDES.length - 1)))
    );
    setActiveIndex((curr) => (curr === nextIdx ? curr : nextIdx));
  });

  const progressScaleX = useTransform(smoothProgress, [0, 1], [0, 1]);

  const scrollToSlide = (index: number) => {
    if (prefersReducedMotion) {
      setActiveIndex(index);
      return;
    }
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const maxScroll = Math.max(0, el.offsetHeight - window.innerHeight);
    const targetY = docTop + (index / (SLIDES.length - 1)) * maxScroll;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  // Reduced-motion fallback: accessible static carousel without scroll pinning
  if (prefersReducedMotion) {
    const active = SLIDES[activeIndex];
    return (
      <section
        id="scroll-slideshow"
        className="stitch-rule border-b px-4 py-14 lg:px-8"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span
                className="font-mono-kpi inline-block rounded-md border px-2.5 py-1 text-[11px] font-medium"
                style={{
                  backgroundColor: "var(--accent-soft)",
                  borderColor: "var(--accent-border)",
                  color: "var(--accent-ink)",
                }}
              >
                {isAr ? "جولة المصنع التفاعلية" : "Interactive factory tour"}
              </span>
              <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">
                {isAr ? "رحلة أمر الشغل من القماش حتى التصدير" : "Order journey from fabric to export"}
              </h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className="font-mono-kpi rounded-md border px-2.5 py-1 text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: idx === activeIndex ? "var(--primary-bg)" : "var(--bg-surface)",
                    color: idx === activeIndex ? "var(--primary-fg)" : "var(--text-secondary)",
                    borderColor: idx === activeIndex ? "transparent" : "var(--border-subtle)",
                  }}
                >
                  {s.code}
                </button>
              ))}
            </div>
          </div>

          <div
            className="grid grid-cols-1 overflow-hidden rounded-xl border lg:grid-cols-12"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <div className="relative min-h-[260px] lg:col-span-7">
              <Image
                src={active.src}
                alt={isAr ? active.titleAr : active.titleEn}
                fill
                sizes="(min-width: 1024px) 58vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-col justify-between gap-4 p-6 lg:col-span-5">
              <div className="space-y-2">
                <span className="text-xs font-medium" style={{ color: "var(--accent-ink)" }}>
                  {isAr ? active.tagAr : active.tagEn}
                </span>
                <h3 className="text-xl font-semibold">{isAr ? active.titleAr : active.titleEn}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  {isAr ? active.descAr : active.descEn}
                </p>
              </div>
              <Link
                href={active.href}
                className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--primary-bg)",
                  color: "var(--primary-fg)",
                }}
              >
                {isAr ? "افتح الشاشة التفاعلية" : "Open interactive screen"}
                <ArrowLeft className="icon-directional h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="scroll-slideshow"
      ref={containerRef}
      aria-label={isAr ? "عرض شرائح مرتبط بالتمرير" : "Scroll-driven slideshow"}
      className="stitch-rule relative border-b"
      style={{
        borderColor: "var(--border-subtle)",
        height: `${SLIDES.length * 75}vh`,
      }}
    >
      <div className="sticky top-14 flex h-[calc(100vh-3.5rem)] items-center overflow-hidden px-4 py-6 lg:px-8">
        <div className="mx-auto flex h-full max-h-[680px] w-full max-w-7xl flex-col justify-between gap-4">
          {/* Header & direction indicator */}
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span
                className="font-mono-kpi inline-block rounded-md border px-2.5 py-1 text-[11px] font-medium"
                style={{
                  backgroundColor: "var(--accent-soft)",
                  borderColor: "var(--accent-border)",
                  color: "var(--accent-ink)",
                }}
              >
                {isAr ? "عرض مرتبط بالتمرير · Scroll-Scrubbed" : "Scroll-driven slideshow"}
              </span>
              <h2 className="mt-2 text-xl font-semibold sm:text-2xl lg:text-3xl">
                {isAr
                  ? "مرّر لتتبع أمر الشغل من القماش حتى التصدير"
                  : "Scroll to follow the order from fabric to export"}
              </h2>
            </div>

            <div
              className="flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-secondary)",
              }}
            >
              {direction === "down" ? (
                <ChevronDown className="h-3.5 w-3.5" style={{ color: "var(--accent-ink)" }} />
              ) : (
                <ChevronUp className="h-3.5 w-3.5" style={{ color: "var(--accent-ink)" }} />
              )}
              <span>
                {isAr
                  ? direction === "down"
                    ? "تمرير للأمام"
                    : "تمرير للخلف"
                  : direction === "down"
                  ? "Scrolling forward"
                  : "Scrolling backward"}
              </span>
              <span className="font-mono-kpi font-semibold" style={{ color: "var(--text-primary)" }}>
                <bdi dir="ltr">
                  0{activeIndex + 1} / 0{SLIDES.length}
                </bdi>
              </span>
            </div>
          </div>

          {/* Scrubbed Slide Stage */}
          <div
            className="relative flex-1 min-h-[380px] w-full"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            {SLIDES.map((slide, idx) => (
              <ScrubbedSlide
                key={slide.id}
                slide={slide}
                index={idx}
                total={SLIDES.length}
                progress={smoothProgress}
                isAr={isAr}
                isActive={idx === activeIndex}
              />
            ))}
          </div>

          {/* Scrubbed progress bar + clickable slide rail */}
          <div className="space-y-2.5">
            <div
              className="h-1 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: "var(--bg-elevated)" }}
            >
              <motion.div
                className="h-full w-full origin-right rounded-full"
                style={{
                  scaleX: progressScaleX,
                  transformOrigin: isAr ? "right" : "left",
                  backgroundColor: "var(--accent)",
                }}
              />
            </div>

            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
              {SLIDES.map((s, idx) => {
                const isCurrent = idx === activeIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => scrollToSlide(idx)}
                    aria-current={isCurrent ? "step" : undefined}
                    className="flex items-center justify-between gap-1.5 rounded-lg border px-2.5 py-2 text-start text-[11px] font-medium transition-colors"
                    style={{
                      backgroundColor: isCurrent ? "var(--accent-soft)" : "var(--bg-surface)",
                      borderColor: isCurrent ? "var(--accent-border)" : "var(--border-subtle)",
                      color: isCurrent ? "var(--accent-ink)" : "var(--text-muted)",
                    }}
                  >
                    <span className="truncate">{isAr ? s.tagAr : s.tagEn}</span>
                    <span className="font-mono-kpi shrink-0 text-[10px]">{s.code}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
