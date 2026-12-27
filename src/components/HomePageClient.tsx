"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { ShowcaseGallery } from "@/components/ShowcaseGallery";
import { ScrollDrivenSlideshow } from "@/components/ScrollDrivenSlideshow";
import { RoiCalculator } from "@/components/RoiCalculator";
import { QrFlow } from "@/components/QrFlow";
import { StationStepper, type StationStepItem } from "@/components/StationStepper";
import { BrandLogo } from "@/components/brand/Logo";
import { Drawer } from "@/components/ui/Drawer";
import {
  ArrowLeft,
  Box,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Cpu,
  Fingerprint,
  Globe,
  Layers,
  Menu,
  Moon,
  QrCode,
  Scissors,
  ShieldCheck,
  Sliders,
  Sun,
  Truck,
  Users,
  XCircle,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { HOME_FAQS } from "@/lib/home-faqs";

const FactoryScene3D = dynamic(
  () => import("@/components/FactoryScene3D").then((m) => m.FactoryScene3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-72 w-full items-center justify-center rounded-lg border text-xs sm:h-80" style={{
        backgroundColor: "var(--bg-elevated)",
        borderColor: "var(--border-subtle)",
        color: "var(--text-muted)",
      }}>
        جاري تحميل مخطط المصنع ثلاثي الأبعاد...
      </div>
    ),
  }
);

const WorkflowLayers3D = dynamic(
  () => import("@/components/WorkflowLayers3D").then((m) => m.WorkflowLayers3D),
  {
    ssr: false,
    loading: () => (
      <div className="mx-auto my-8 flex h-72 max-w-7xl items-center justify-center rounded-xl border text-xs" style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
        color: "var(--text-muted)",
      }}>
        جاري تحميل طبقات النظام...
      </div>
    ),
  }
);

const ImplementationSteps3D = dynamic(
  () => import("@/components/ImplementationSteps3D").then((m) => m.ImplementationSteps3D),
  {
    ssr: false,
    loading: () => (
      <div className="mx-auto my-8 flex h-64 max-w-7xl items-center justify-center rounded-xl border text-xs" style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
        color: "var(--text-muted)",
      }}>
        جاري تحميل خطوات التطبيق...
      </div>
    ),
  }
);

const LeanOrDiagram3D = dynamic(
  () => import("@/components/LeanOrDiagram3D").then((m) => m.LeanOrDiagram3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-72 w-full items-center justify-center rounded-xl border text-xs" style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
        color: "var(--text-muted)",
      }}>
        جاري تحميل مخطط التصنيع الرشيق وبحوث العمليات 3D...
      </div>
    ),
  }
);

const STAGES_3D: StationStepItem[] = [
  {
    code: "01",
    arTitle: "مخزن الأقمشة والإكسسوار",
    enTitle: "Fabric Roll & Trim Yard",
    arDesc: "تسجيل الأثواب بـ QR وعزل كامل للوط الصباغة (Shade Lot) مع تتبع استهلاك الإكسسوار و BOM.",
    enDesc: "QR-coded fabric rolls with strict Shade Lot isolation and garment-level trim BOM tracking.",
    metric: "329.7m متاح · 4 لوطات معزولة",
    metricEn: "329.7 m in stock · 4 isolated lots",
    href: "/dashboard/fabric-yard",
    icon: Layers,
    tokenVar: "var(--viz-active)",
  },
  {
    code: "02",
    arTitle: "القص وتوليد الباندلات",
    enTitle: "Cutting & QR Bundles",
    arDesc: "مقارنة كفاءة الماركر الفعلية بالمخططة، رصد هالك نهايات الأثواب، وتوليد باندلات QR تلقائياً.",
    enDesc: "Planned vs. actual marker efficiency %, end-bit waste tracking, and auto QR bundle generation.",
    metric: "84.8% كفاءة ماركر · QR جاهز",
    metricEn: "84.8% marker efficiency · QR ready",
    href: "/dashboard/cutting",
    icon: Scissors,
    tokenVar: "var(--chart-2)",
  },
  {
    code: "03",
    arTitle: "خطوط الحياكة و80 ماكينة",
    enTitle: "Sewing Lines & 80 Machines",
    arDesc: "قياس دقائق SAM/SMV، كشف عنق الزجاجة، تسجيل 3 ضغطات آخر اليوم، وفصل البصمة عن الإنتاج.",
    enDesc: "SAM/SMV line balancing, bottleneck detection, 3-tap end-of-shift logging & biometric sync.",
    metric: "80 ماكينة · 3 ضغطات/عامل",
    metricEn: "80 machines · 3 taps per operator",
    href: "/dashboard/operator-check",
    icon: Cpu,
    tokenVar: "var(--chart-3)",
  },
  {
    code: "04",
    arTitle: "الغسيل والتصنيع الخارجي",
    enTitle: "Washing & Subcontracting",
    arDesc: "إرسال الباندلات للمغاسل والتطريز والطباعة وحساب التالف وإضافة التكلفة تلقائياً لرصيد الباندل.",
    enDesc: "Track washing, dyeing, printing & embroidery with automatic cost and damage ledger updates.",
    metric: "تحكم كامل بالتالف والتكلفة",
    metricEn: "Full damage and cost control",
    href: "/dashboard/subcontracting",
    icon: Truck,
    tokenVar: "var(--chart-4)",
  },
  {
    code: "05",
    arTitle: "الجودة و AQL وإعادة التوزيع",
    enTitle: "QC & Auto Cost Redistribution",
    arDesc: "فحص الدرجة الأولى والثانية والهالك مع إعادة توزيع تكلفة المرفوض تلقائياً على القطع السليمة.",
    enDesc: "AQL inspection that automatically redistributes reject & damage costs onto surviving Grade-A pcs.",
    metric: "Zero-Drift SQL Costing",
    metricEn: "Zero-drift SQL costing",
    href: "/dashboard/quality",
    icon: ClipboardCheck,
    tokenVar: "var(--chart-6)",
  },
  {
    code: "06",
    arTitle: "التعبئة وأوامر التصدير والهامش",
    enTitle: "Packing & Export Margin",
    arDesc: "تجهيز كراتين Ratio Pack بملصقات QR وقفل صافي هامش التصدير الحقيقي (FOB / CM).",
    enDesc: "Ratio Pack carton builder with QR shipping labels and locked FOB/CM True Gross Margin %.",
    metric: "هامش تصدير حقيقي 28.3%",
    metricEn: "28.3% true export margin",
    href: "/dashboard/orders",
    icon: Box,
    tokenVar: "var(--chart-1)",
  },
];

const COMPARISON_ROWS = [
  {
    feature: "عزل لوط الصباغة (Style × Color × Size × Shade Lot)",
    garmentPlanet: "مدمج أصلياً — يمنع خلط درجتين لون في نفس الشحنة",
    odoo: "يعامل الملابس كـ SKU عام بدون حماية للوط الصباغة",
    featureEn: "Shade-lot isolation (Style × Color × Size × Shade Lot)",
    garmentPlanetEn: "Built in, so two shades can never mix in one shipment",
    odooEn: "Treats garments as a generic SKU with no dye-lot protection",
  },
  {
    feature: "إعادة توزيع تكلفة الهالك والتالف آلياً",
    garmentPlanet: "تلقائي في SQL Views بدون أي انحراف (Zero-Drift)",
    odoo: "يحتاج قيود يدوية معقدة ولا يوزع الهالك على الدرجة الأولى",
    featureEn: "Automatic reject and damage cost redistribution",
    garmentPlanetEn: "Automatic in SQL views with zero drift",
    odooEn: "Needs complex manual journals and does not spread rejects onto Grade-A pieces",
  },
  {
    feature: "كفاءة الماركر وهالك القص (Marker Efficiency %)",
    garmentPlanet: "تنبيه فوري عند هبوط الكفاءة عن 85% وحساب هدر المتر",
    odoo: "غير موجود — يستهلك القماش كمتوسط عام فقط",
    featureEn: "Marker efficiency and cutting waste",
    garmentPlanetEn: "Instant alert when efficiency drops below 85%, with meter waste calculated",
    odooEn: "Not available; fabric is consumed as a general average only",
  },
  {
    feature: "ربط البصمة بدقائق SAM وأجر القطعة (80 ماكينة)",
    garmentPlanet: "فصل الحضور عن تقفيل آخر اليوم + واجهة 3 ضغطات للعمال",
    odoo: "حضور وانصراف عام بدون ربط بكفاءة SAM أو أجر القطعة",
    featureEn: "Biometrics linked to SAM minutes and piece-rate pay (80 machines)",
    garmentPlanetEn: "Attendance separated from end-of-shift closing, with a 3-tap operator screen",
    odooEn: "Generic attendance with no link to SAM efficiency or piece-rate pay",
  },
  {
    feature: "تشغيل أرضية المصنع بدون إنترنت (Offline PWA)",
    garmentPlanet: "يعمل أوفلاين بالكامل مع مزامنة بدون تكرار عند عودة الشبكة",
    odoo: "يتوقف فوراً عند انقطاع الواي فاي داخل صالة الإنتاج",
    featureEn: "Running the factory floor without internet (offline PWA)",
    garmentPlanetEn: "Works fully offline and syncs without duplicates when the network returns",
    odooEn: "Stops immediately when Wi-Fi drops on the production floor",
  },
  {
    feature: "المحاسبة العامة و CRM وإعدادات المصنع",
    garmentPlanet: "مدمجة بالكامل ومربوطة لحظياً بتكلفة التصنيع (COGM)",
    odoo: "موديولات عامة منفصلة عن واقع حسابات مصانع الملابس",
    featureEn: "General accounting, CRM and factory settings",
    garmentPlanetEn: "Fully integrated and linked live to manufacturing cost (COGM)",
    odooEn: "Generic modules disconnected from garment factory accounting",
  },
];

// ---------------------------------------------------------------------------
// Reusable sub-components — shadcn/ui-inspired, design-system tokens only
// ---------------------------------------------------------------------------

function HeroBadge({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="factory-ticket inline-flex items-center gap-2 px-2.5 py-1 text-[11px] font-medium"
      style={{
        backgroundColor: "var(--accent-soft)",
        borderColor: "var(--accent-border)",
        color: "var(--accent-ink)",
      }}
    >
      {children}
    </span>
  );
}

function HeroTitle({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">{children}</h1>
  );
}

function HeroLead({ children }: { children: React.ReactNode }) {
  return (
    <p className="max-w-xl text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
      {children}
    </p>
  );
}

function HeroCtas({ isAr }: { isAr: boolean }) {
  return (
    <div className="flex flex-wrap gap-3 pt-2">
      <Link href="/signup" className="btn-brand flex h-11 items-center gap-2 whitespace-nowrap px-5 text-sm font-medium">
        {isAr ? "إعداد مصنع جديد (أول مرة)" : "First-Time Factory Setup"}
        <ArrowLeft className="icon-directional h-4 w-4" aria-hidden="true" />
      </Link>
      <Link href="/dashboard" className="btn-accent flex h-11 items-center gap-2 whitespace-nowrap px-5 text-sm font-medium">
        {isAr ? "الدخول لمركز القيادة" : "Open Command Center"}
        <ArrowLeft className="icon-directional h-4 w-4" aria-hidden="true" />
      </Link>
      <Link href="/guide" className="btn-secondary flex h-11 items-center gap-2 whitespace-nowrap px-5 text-sm font-medium">
        <Fingerprint className="h-4 w-4" style={{ color: "var(--accent-ink)" }} aria-hidden="true" />
        {isAr ? "دليل تشغيل المصنع (14 يوم)" : "14-Day Factory Guide"}
      </Link>
    </div>
  );
}

function StationPill({ stage, isActive, onClick, isAr }: { stage: StationStepItem; isActive: boolean; onClick: () => void; isAr: boolean }) {
  return (
    <button
      key={stage.code}
      type="button"
      onClick={onClick}
      className="rounded-lg border py-2 font-mono-kpi text-xs font-medium transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.97]"
      style={{
        backgroundColor: isActive ? "var(--primary-bg)" : "var(--bg-elevated)",
        color: isActive ? "var(--primary-fg)" : "var(--text-primary)",
        borderColor: isActive ? stage.tokenVar : "var(--border-subtle)",
      }}
    >
      <bdi dir="ltr">{stage.code}</bdi>
    </button>
  );
}

function ActiveStageCard({ selected, isAr }: { selected: StationStepItem; isAr: boolean }) {
  const SelectedIcon = selected.icon;
  return (
    <motion.div
      key={selected.code}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.2 }}
      className="mt-4 rounded-xl border p-4"
      style={{ borderColor: selected.tokenVar, backgroundColor: "var(--bg-elevated)" }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SelectedIcon className="h-5 w-5" style={{ color: selected.tokenVar }} aria-hidden="true" />
          <h2 className="text-sm font-semibold">
            <bdi dir="ltr">{selected.code}</bdi> · {isAr ? selected.arTitle : selected.enTitle}
          </h2>
        </div>
        <Link
          href={selected.href}
          className="btn-brand px-2.5 py-1 font-mono-kpi text-[11px] font-semibold whitespace-nowrap"
        >
          {isAr ? "افتح المرحلة" : "Open"}
        </Link>
      </div>
      <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
        {isAr ? selected.arDesc : selected.enDesc}
      </p>
      <div className="mt-2 font-mono-kpi text-[11px] font-semibold" style={{ color: "var(--accent-ink)" }}>
        <bdi dir="ltr">{isAr ? selected.metric : selected.metricEn}</bdi>
      </div>
    </motion.div>
  );
}

function SectionHeader({ isAr, kicker, title, desc }: { isAr: boolean; kicker: string; title: string; desc: string }) {
  return (
    <div className="mb-8 text-center">
      <span
        className="factory-ticket inline-block px-2.5 py-1 text-[11px] font-medium"
        style={{
          backgroundColor: "var(--accent-soft)",
          borderColor: "var(--accent-border)",
          color: "var(--accent-ink)",
        }}
      >
        {kicker}
      </span>
      <h2 className="mt-3 text-2xl font-semibold sm:text-3xl">{title}</h2>
      <p className="mx-auto mt-2 max-w-3xl text-xs leading-relaxed sm:text-sm" style={{ color: "var(--text-secondary)" }}>
        {desc}
      </p>
    </div>
  );
}

function ModuleCard({ icon: Icon, title, desc, href, isAr }: { icon: React.ComponentType<any>; title: string; desc: string; href: string; isAr: boolean }) {
  return (
    <Link
      key={href}
      href={href}
      className="card-industrial card-industrial-hover flex flex-col justify-between p-5 group"
    >
      <div>
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg" style={{
          backgroundColor: "var(--accent-soft)",
          borderColor: "var(--accent-border)",
        }}>
          <Icon className="h-5 w-5" style={{ color: "var(--accent-ink)" }} aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
          {title}
        </h3>
        <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
          {desc}
        </p>
      </div>
      <div className="mt-4 font-mono-kpi text-[11px] font-medium" style={{ color: "var(--accent-ink)" }}>
        {isAr ? "استكشف الموديول" : "Explore module"}
        <ArrowLeft className="icon-directional h-3.5 w-3.5 ml-1" aria-hidden="true" />
      </div>
    </Link>
  );
}

function FeatureCard({ title, desc, icon: Icon, colorVar = "var(--accent-ink)", isAr }: { title: string; desc: string; icon: React.ComponentType<any>; colorVar?: string; isAr: boolean }) {
  return (
    <div className="rounded-lg border p-3" style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}>
      <div className="flex items-start gap-2">
        <Icon className="h-4 w-4 shrink-0" style={{ color: colorVar }} aria-hidden="true" />
        <div className="text-xs font-semibold leading-tight" style={{ color: "var(--text-primary)" }}>
          {title}
        </div>
      </div>
      <p className="mt-1.5 text-[11px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
        {desc}
      </p>
    </div>
  );
}

function FAQItem({ faq, isAr }: { faq: { qAr: string; qEn: string; aAr: string; aEn: string }; isAr: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <details
      className="card-industrial group p-4"
      onToggle={() => setOpen(!open)}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold">
        <span style={{ color: open ? "var(--accent-ink)" : "var(--text-primary)" }}>
          {isAr ? faq.qAr : faq.qEn}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          style={{ color: "var(--text-muted)" }}
          aria-hidden="true"
        />
      </summary>
      <p className="mt-3 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
        {isAr ? faq.aAr : faq.aEn}
      </p>
    </details>
  );
}

function RoleCard({ role, task }: { role: string; task: string }) {
  return (
    <div className="card-industrial p-4 group">
      <div className="text-xs font-semibold" style={{ color: "var(--accent-ink)" }}>
        {role}
      </div>
      <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
        {task}
      </p>
    </div>
  );
}

export function HomePageClient() {
  const { locale, toggleLocale, theme, toggleTheme } = useApp();
  const isAr = locale === "ar";
  const [activeStage, setActiveStage] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const selected = STAGES_3D[activeStage];
  const SelectedIcon = selected.icon;

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      className="min-h-screen overflow-x-clip"
      style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-primary)" }}
    >
      {/* Skip link (accessibility) */}
      <a href="#main-content" className="skip-link">
        {isAr ? "انتقل إلى المحتوى الرئيسي" : "Skip to main content"}
      </a>

      {/* Top Navbar */}
      <header className="card-glass sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-2.5 sm:px-4 lg:px-8">
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="btn-secondary flex h-9 w-9 shrink-0 items-center justify-center xl:hidden"
              aria-label={isAr ? "القائمة" : "Menu"}
              aria-expanded={mobileMenuOpen}
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <Link href="/" className="shrink-0 rounded-lg py-0.5 transition-opacity hover:opacity-90">
              <span className="hidden sm:inline-flex">
                <BrandLogo
                  size={34}
                  variant="lockup"
                  descriptor={isAr ? "نظام تشغيل مصانع الملابس الجاهزة" : "Garment Factory OS (MES + ERP)"}
                />
              </span>
              <span className="inline-flex sm:hidden">
                <BrandLogo size={28} variant="compact" />
              </span>
            </Link>
          </div>

          <nav
            aria-label={isAr ? "التنقل الرئيسي" : "Primary navigation"}
            className="hidden items-center gap-1 whitespace-nowrap rounded-full border px-2 py-1 text-xs font-medium xl:flex"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-secondary)",
            }}
          >
            <a href="#lean-or" className="rounded-full px-3 py-1 transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]">
              {isAr ? "الرشيق + OR" : "Lean & OR"}
            </a>
            <a href="#layers" className="rounded-full px-3 py-1 transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]">
              {isAr ? "طبقات 3D" : "3D Layers"}
            </a>
            <a href="#showcase" className="rounded-full px-3 py-1 transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]">
              {isAr ? "المعرض" : "Showcase"}
            </a>
            <a href="#modules" className="rounded-full px-3 py-1 transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]">
              {isAr ? "الموديولات" : "Modules"}
            </a>
            <a href="#roi" className="rounded-full px-3 py-1 transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]">
              {isAr ? "التوفير" : "ROI"}
            </a>
            <Link href="/guide" className="rounded-full px-3 py-1 transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]">
              {isAr ? "دليل 14 يوم" : "14-Day Guide"}
            </Link>
            <Link href="/blog" className="rounded-full px-3 py-1 transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]">
              {isAr ? "المدونة" : "Blog"}
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={toggleLocale}
              className="btn-secondary hidden h-8 items-center gap-1.5 whitespace-nowrap px-2.5 text-xs sm:flex"
            >
              <Globe className="h-3.5 w-3.5" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
              {isAr ? "English" : "العربية"}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="btn-secondary hidden h-8 w-8 shrink-0 items-center justify-center sm:flex"
              aria-label={isAr ? "تغيير المظهر" : "Toggle theme"}
            >
              {theme === "dark" ? (
                <Sun className="h-3.5 w-3.5" style={{ color: "var(--accent-ink)" }} aria-hidden="true" />
              ) : (
                <Moon className="h-3.5 w-3.5" style={{ color: "var(--text-secondary)" }} aria-hidden="true" />
              )}
            </button>
            <Link href="/login" className="btn-secondary hidden h-8 items-center whitespace-nowrap px-3 text-xs sm:inline-flex">
              {isAr ? "تسجيل الدخول" : "Sign In"}
            </Link>
            <Link href="/signup" className="btn-brand hidden h-8 items-center whitespace-nowrap px-3 text-xs md:inline-flex">
              {isAr ? "إعداد مصنع جديد" : "New Factory Setup"}
            </Link>
            <Link
              href="/dashboard"
              className="btn-accent flex h-8 items-center gap-1.5 whitespace-nowrap px-3 text-xs sm:px-3.5"
            >
              <span>{isAr ? "افتح النظام" : "Launch OS"}</span>
              <ArrowLeft className="icon-directional h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      {/* Accessible Mobile Navigation Drawer */}
      <Drawer
        open={mobileMenuOpen}
        onOpenChange={setMobileMenuOpen}
        title="Garment Planet OS"
        description={isAr ? "نظام تشغيل مصانع الملابس الجاهزة" : "Garment Factory OS"}
        dir={isAr ? "rtl" : "ltr"}
        side="start"
      >
        <div className="flex flex-col gap-4">
          <nav aria-label={isAr ? "قائمة الجوال" : "Mobile navigation"} className="flex flex-col gap-1.5">
            {[
              { href: "#showcase", label: isAr ? "المعرض" : "Showcase" },
              { href: "#layers", label: isAr ? "طبقات النظام 3D" : "3D Layers" },
              { href: "#modules", label: isAr ? "الموديولات" : "Modules" },
              { href: "#workflow", label: isAr ? "خطوات التشغيل" : "Workflow" },
              { href: "#roi", label: isAr ? "حاسبة التوفير" : "ROI" },
              { href: "#faq", label: isAr ? "الأسئلة الشائعة" : "FAQ" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-[var(--bg-elevated)]"
              >
                {item.label}
              </a>
            ))}
            <div className="stitch-rule my-1" />
            {[
              { href: "/guide", label: isAr ? "دليل تشغيل المصنع (14 يوم)" : "14-Day Factory Guide" },
              { href: "/implementation", label: isAr ? "خطة التطبيق في المصنع" : "Implementation Plan" },
              { href: "/blog", label: isAr ? "مدونة المصانع" : "Factory Blog" },
              { href: "/signup", label: isAr ? "إعداد مصنع جديد" : "New Factory Setup" },
              { href: "/login", label: isAr ? "تسجيل الدخول" : "Sign In" },
              { href: "/dashboard", label: isAr ? "مركز القيادة" : "Command Center" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-[var(--bg-elevated)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="stitch-rule flex items-center gap-2 pt-4">
            <button
              type="button"
              onClick={toggleLocale}
              className="btn-secondary flex h-10 flex-1 items-center justify-center gap-2 text-xs"
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
              {isAr ? "English" : "العربية"}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="btn-secondary flex h-10 w-10 items-center justify-center"
              aria-label={isAr ? "تغيير المظهر" : "Toggle theme"}
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" style={{ color: "var(--accent-ink)" }} aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" style={{ color: "var(--text-secondary)" }} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </Drawer>

      <main id="main-content">
        {/* ====================== HERO SECTION ====================== */}
        <section
          className="relative overflow-hidden border-b px-4 py-14 lg:px-8 lg:py-20"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          {/* Background factory image — safe zone behind gradient */}
          <Image
            src="/images/factory-sewing-floor.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="pointer-events-none object-cover opacity-[0.24]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, color-mix(in srgb, var(--bg-canvas) 62%, transparent) 0%, var(--bg-canvas) 94%)",
            }}
          />
          <div className="relative mx-auto max-w-7xl">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-12">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="space-y-5"
              >
                <HeroBadge>
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {isAr ? "نظام إدارة مصانع الملابس الجاهزة (MES + ERP)" : "Purpose-Built Garment MES + ERP"}
                </HeroBadge>
                <HeroTitle>
                  {isAr ? (
                    <>
                      تحكم في <span style={{ color: "var(--accent-ink)" }}>كل جنيه وكل متر</span> داخل مصنعك من القماش حتى التصدير
                    </>
                  ) : (
                    <>
                      Control <span style={{ color: "var(--accent-ink)" }}>every meter, minute, and margin</span> on your factory floor
                    </>
                  )}
                </HeroTitle>
                <HeroLead>
                  {isAr
                    ? "منظومة تشغيل وإدارة مصانع الملابس الجاهزة: تربط مخزن الأقمشة بلوط الصباغة، كفاءة الماركر، 80 ماكينة حياكة بالبصمة، فحص الجودة AQL وإعادة توزيع تكلفة الهالك آلياً، مع المحاسبة العامة وإدارة العملاء."
                    : "End-to-end Garment MES & ERP: Shade-Lot isolation, marker utilization, 80-machine biometric & SAM tracking, automatic reject cost redistribution, general ledger accounting, and apparel CRM."}
                </HeroLead>
                <HeroCtas isAr={isAr} />
              </motion.div>

              {/* Interactive Three.js 3D Top-Down Factory Floorplan */}
              <div className="relative flex flex-col items-center">
                <div className="card-industrial w-full max-w-xl p-5">
                  <div className="mb-3 flex items-center justify-between text-xs">
                    <span className="font-mono-kpi flex items-center gap-2 font-medium" style={{ color: "var(--accent-ink)" }}>
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--accent)" }} />
                      {isAr ? "مخطط المصنع 3D من الأعلى" : "3D Top-Down Factory Floorplan"}
                    </span>
                    <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {isAr ? "اضغط على أي قسم أو مرّر للأسفل" : "Click any zone or scroll below"}
                    </span>
                  </div>

                  <FactoryScene3D activeStage={activeStage} onSelectStage={setActiveStage} />

                  {/* Stage Selector Pills */}
                  <div className="mt-3 grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {STAGES_3D.map((stage, idx) => (
                      <StationPill
                        key={stage.code}
                        stage={stage}
                        isActive={idx === activeStage}
                        onClick={() => setActiveStage(idx)}
                        isAr={isAr}
                      />
                    ))}
                  </div>

                  {/* Animated Active Stage Card */}
                  <AnimatePresence mode="wait">
                    <ActiveStageCard selected={selected} isAr={isAr} />
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ====================== SCROLL-DRIVEN SLIDESHOW ====================== */}
        <ScrollDrivenSlideshow isAr={isAr} />

        {/* ====================== 3D WORKFLOW LAYERS ====================== */}
        <div id="layers" className="stitch-rule">
          <WorkflowLayers3D isAr={isAr} />
        </div>

        {/* ====================== 3D IMPLEMENTATION STEPS ====================== */}
        <div className="stitch-rule">
          <ImplementationSteps3D isAr={isAr} />
        </div>

        {/* ====================== 3D LEAN + OR DIAGRAM ====================== */}
        <section id="lean-or-3d" className="stitch-rule mx-auto max-w-7xl px-4 py-12 lg:px-8">
          <LeanOrDiagram3D isAr={isAr} />
        </section>

        {/* ====================== LEAN MANUFACTURING + OR ====================== */}
        <section id="lean-or" className="stitch-rule mx-auto max-w-7xl px-4 py-14 lg:px-8">
          <SectionHeader
            isAr={isAr}
            kicker={isAr ? "لماذا Garment Planet OS مختلف؟" : "Why Garment Planet OS is different"}
            title={isAr ? "مبني على التصنيع الرشيق (Lean) وبحوث العمليات (OR)" : "Built on Lean Manufacturing & Operations Research (OR)"}
            desc={isAr
              ? "الخلاصة: التصنيع الرشيق فلسفة تقتل الهدر على أرض المصنع، وبحوث العمليات علم يحوّل قرارات المصنع إلى أرقام وأفضل حل ممكن. الأول يقول لك «ماذا نصلح»، والثاني يقول لك «بكم وبأي ترتيب»."
              : "Lean Manufacturing eliminates floor waste, while Operations Research turns factory constraints into exact numerical decisions. Lean tells you what to fix; OR tells you how much and in what order."}
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Lean Manufacturing */}
            <div className="card-industrial space-y-5 p-5 sm:p-6">
              <div>
                <h3 className="text-base font-semibold" style={{ color: "var(--accent-ink)" }}>
                  {isAr ? "أولاً: التصنيع الرشيق (Lean Manufacturing)" : "1. Lean Manufacturing"}
                </h3>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {isAr
                    ? "بدايته من تويوتا في اليابان، وجوهره: احذف كل شيء لا يضيف قيمة للعميل. الإنتاج ينساب حسب طلب العميل بأقل مخزون وأقل عيوب وبمشاركة العمال."
                    : "Rooted in the Toyota Production System: remove everything that adds no value for the customer, with smooth flow and worker-led improvement."}
                </p>
              </div>

              <div className="overflow-x-auto rounded-lg border" style={{ borderColor: "var(--border-subtle)" }}>
                <table className="table-industrial">
                  <thead>
                    <tr>
                      <th className="text-start">{isAr ? "الهدر (7 Wastes)" : "Waste"}</th>
                      <th className="text-start">{isAr ? "مثال في مصنع ملابس" : "Garment Factory Example"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { w: "الإنتاج الزائد", ex: "قص 10 آلاف قطعة قبل تأكيد الطلب", wEn: "Overproduction", exEn: "Cutting 10,000 pcs before order confirmation" },
                      { w: "الانتظار", ex: "عمال الخياطة واقفون لأن القص تأخر", wEn: "Waiting", exEn: "Sewing operators idle waiting for cut bundles" },
                      { w: "النقل", ex: "تنقل البضاعة بين الأدوار بلا داعٍ", wEn: "Transport", exEn: "Unnecessary bundle movement between floors" },
                      { w: "المعالجة الزائدة", ex: "فحص مزدوج لنفس القطعة", wEn: "Over-processing", exEn: "Duplicate inspection on the same garment" },
                      { w: "المخزون", ex: "رصيد أقمشة مكدس شهوراً", wEn: "Inventory", exEn: "Fabric rolls sitting idle for months" },
                      { w: "الحركة", ex: "الخياط يمد يده بعيداً لكل قطعة", wEn: "Motion", exEn: "Operator reaching far for each cut panel" },
                      { w: "العيوب", ex: "إعادة خياطة أو إتلاف قطعة", wEn: "Defects", exEn: "Rework seams or scrapped garments" },
                    ].map((row) => (
                      <tr key={row.w}>
                        <td className="font-semibold" style={{ color: "var(--text-primary)" }}>
                          {isAr ? row.w : row.wEn}
                        </td>
                        <td style={{ color: "var(--text-secondary)" }}>
                          {isAr ? row.ex : row.exEn}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div>
                <div className="mb-2 text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                  {isAr ? "أهم أدواته المدمجة في النظام:" : "Key Lean Tools:"}
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {[
                    { t: "5S", d: isAr ? "فرز، ترتيب، تنظيف، توحيد، انضباط" : "Sort, Set in order, Shine, Standardize, Sustain" },
                    { t: "Kaizen", d: isAr ? "تحسين صغير مستمر يشارك فيه العمال" : "Continuous worker-led improvements" },
                    { t: "Kanban", d: isAr ? "سحب الإنتاج حسب الاستهلاك الفعلي" : "Pull-based production by actual demand" },
                    { t: "Just-in-Time", d: isAr ? "وصول الخامات لحظة الحاجة فقط" : "Materials arrive only when needed" },
                    { t: "Value Stream Mapping", d: isAr ? "تتبع القطعة من القماش للشحن لكشف الانتظار" : "End-to-end flow map exposing wait time" },
                    { t: "SMED", d: isAr ? "تقليل زمن تغيير الماكينة بين المقاسات" : "Fast changeover between styles/sizes" },
                    { t: "Poka-yoke", d: isAr ? "حمايات تمنع تركيب القطعة مقلوبة" : "Error-proofing jigs and validations" },
                    { t: isAr ? "الموازنة والتدفق" : "Line Balancing", d: isAr ? "توزيع العمل على الخط دون تكدس" : "Smooth flow with zero WIP pile-ups" },
                  ].map((tool) => (
                    <FeatureCard
                      key={tool.t}
                      title={tool.t}
                      desc={tool.d}
                      icon={Layers}
                      colorVar="var(--accent-ink)"
                      isAr={isAr}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Operations Research */}
            <div className="card-industrial flex flex-col justify-between space-y-5 p-5 sm:p-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-semibold" style={{ color: "var(--chart-2)" }}>
                    {isAr ? "ثانياً: بحوث العمليات (Operations Research)" : "2. Operations Research (OR)"}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                    {isAr
                      ? "علم قرار: عندما تكون أمام قيود (وقت، عمال، ماكينات، ميزانية) تريد أفضل نتيجة ممكنة بالأرقام."
                      : "Decision science under real constraints (time, operators, machines, budget) for the mathematically optimal outcome."}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {[
                    {
                      title: isAr ? "البرمجة الخطية" : "Linear Programming",
                      desc: isAr ? "تعظيم الربح وتقليل التكلفة: توزيع مقاسات القص على عرض القماش لتقليل الهالك." : "Optimize cutting size ratios across fabric width to minimize waste.",
                    },
                    {
                      title: isAr ? "بحوث المخزون (EOQ)" : "Inventory Models (EOQ)",
                      desc: isAr ? "متى نطلب وماذا نطلب لموازنة تكلفة التخزين مع تكلفة النقص." : "Balance holding cost against stockout risk.",
                    },
                    {
                      title: isAr ? "نظرية الطوابير" : "Queuing Theory",
                      desc: isAr ? "حساب عدد العمال والماكينات المطلوب دون انتظار طويل أو تكلفة زائدة." : "Right-size machines & operators with minimal wait time.",
                    },
                    {
                      title: isAr ? "المحاكاة (Simulation)" : "Factory Simulation",
                      desc: isAr ? "بناء نموذج حاسوبي للمصنع وتجربة القرارات عليه قبل تطبيقها." : "Test floor decisions digitally before touching live lines.",
                    },
                    {
                      title: isAr ? "الجدولة (Scheduling)" : "Machine Scheduling",
                      desc: isAr ? "ترتيب أوامر التشغيل على الماكينات لتقليل زمن التسليم والتأخر." : "Sequence orders across lines to cut lead time and delays.",
                    },
                    {
                      title: isAr ? "التنبؤ و PERT/CPM" : "Forecasting & PERT/CPM",
                      desc: isAr ? "تقدير الطلب وتخطيط المسار الحرج لمشروعات وأوامر التصدير." : "Demand forecasting and critical-path export planning.",
                    },
                  ].map((m) => (
                    <FeatureCard
                      key={m.title}
                      title={m.title}
                      desc={m.desc}
                      icon={Calculator}
                      colorVar="var(--chart-2)"
                      isAr={isAr}
                    />
                  ))}
                </div>

                <div
                  className="rounded-xl border p-4"
                  style={{ backgroundColor: "var(--accent-soft)", borderColor: "var(--accent-border)" }}
                >
                  <div className="text-xs font-semibold" style={{ color: "var(--accent-ink)" }}>
                    {isAr ? "مثال عملي: خط خياطة فيه 12 ماكينة" : "Practical Example: 12-Machine Sewing Line"}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    {isAr
                      ? "بحوث العمليات تحسب توزيع المهام الأمثل لموازنة الخط وتقليل وقت الانتظار، والتصنيع الرشيق يزيل الحركات والانتظار والهدر حول هذا التوزيع."
                      : "OR computes the optimal task allocation to balance the 12-machine line, while Lean removes motion, waiting, and waste around it."}
                  </p>
                </div>

                <div className="stitch-rule space-y-2 pt-4">
                  <div className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                    {isAr ? "العلاقة بينهما:" : "How they work together:"}
                  </div>
                  <ul className="space-y-1 text-xs" style={{ color: "var(--text-secondary)" }}>
                    <li>• {isAr ? "الرشيق ثقافة وأسلوب عمل يومي يبدأ من العمال وأثره يظهر تدريجياً." : "Lean is a daily floor culture starting with operators."}</li>
                    <li>• {isAr ? "بحوث العمليات أداة حسابية دقيقة تبدأ من البيانات وتعطي قراراً محدداً بالأرقام." : "OR is a data-driven mathematical engine giving exact numerical decisions."}</li>
                    <li>• {isAr ? "الأفضل: استخدم الرشيق لإزالة الهدر الواضح، ثم بحوث العمليات لضبط الأرقام في القرارات المعقدة." : "Best together: Lean clears visible waste; OR optimizes complex constraints."}</li>
                  </ul>
                  <div className="pt-2">
                    <Link href="/dashboard/lean-or" className="btn-brand inline-flex h-9 items-center gap-2 px-4 text-xs font-medium">
                      {isAr ? "جرّب موديول التصنيع الرشيق وبحوث العمليات" : "Open Lean & OR Module"}
                      <ArrowLeft className="icon-directional h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ====================== SHOWCASE GALLERY ====================== */}
        <ShowcaseGallery isAr={isAr} />

        {/* ====================== 6-STATION STEPPER ====================== */}
        <section className="stitch-rule mx-auto max-w-7xl px-4 py-14 lg:px-8">
          <SectionHeader
            isAr={isAr}
            kicker={isAr ? "المراحل الستة داخل المصنع" : "6-station factory architecture"}
            title={isAr ? "تصفح المراحل الستة بالتشغيل التفاعلي" : "Explore the 6-station architecture"}
            desc=""
          />

          <StationStepper
            steps={STAGES_3D}
            activeIndex={activeStage}
            onSelect={setActiveStage}
            isAr={isAr}
            mode="showcase"
          />
        </section>

        {/* ====================== ENTERPRISE ERP MODULES ====================== */}
        <section id="modules" className="stitch-rule mx-auto max-w-7xl px-4 py-14 lg:px-8">
          <SectionHeader
            isAr={isAr}
            kicker=""
            title={isAr ? "منظومة ERP متكاملة تغنيك عن أودو وأي نظام آخر" : "Complete enterprise ERP built for apparel"}
            desc={isAr ? "كل موديول مربوط لحظياً بدفتر التكاليف بدون تكرار بيانات أو إدخال يدوي" : "Every module feeds the same zero-drift financial & operational ledger."}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Cpu,
                title: isAr ? "التصنيع الرشيق وبحوث العمليات (Lean + OR)" : "Lean & Operations Research (OR)",
                desc: isAr ? "موازنة خطوط الإنتاج آلياً لأي عدد ماكينات، تنبيهات Andon وسقف WIP، ومحاكي تقليل هالك القص." : "Dynamic line balancing for any machine scale, Kanban WIP/Andon alerts & cutting stock optimizer.",
                href: "/dashboard/lean-or",
              },
              {
                icon: Fingerprint,
                title: isAr ? "إدارة العمال والبصمة (3 ضغطات)" : "Scalable Operator & Biometric Log",
                desc: isAr ? "فصل كامل بين بصمة الحضور والانصراف وتقفيل الإنتاج آخر اليوم بواجهة لمس مبسطة لأي عدد عمال." : "Strict separation of biometric attendance and 3-tap end-of-shift QC/output logging.",
                href: "/dashboard/operator-check",
              },
              {
                icon: Calculator,
                title: isAr ? "المحاسبة العامة والتكاليف" : "Accounting & COGM",
                desc: isAr ? "شجرة حسابات، فواتير AR/AP، أجور القطعة، وقائمة دخل لحظية." : "General ledger, AR/AP, piece-rate payroll & real-time P&L.",
                href: "/dashboard/accounting",
              },
              {
                icon: Users,
                title: isAr ? "إدارة العملاء والصفقات (CRM)" : "Apparel Buyers CRM",
                desc: isAr ? "متابعة العملاء من طلب العينة حتى تسعير FOB/CM وأمر التصدير." : "Track buyers from sampling to FOB/CM quotes and export orders.",
                href: "/dashboard/crm",
              },
              {
                icon: QrCode,
                title: isAr ? "ماسح QR المخزني وشاشة الأرضية PWA" : "Hardware QR & Offline PWA",
                desc: isAr ? "ربط أجهزة الباركود USB/Bluetooth للجرد والصرف ومسح الباندلات بدون إنترنت." : "USB/Bluetooth 2D QR scanners for warehouse audit plus offline-first floor terminal.",
                href: "/dashboard/fabric-yard",
              },
              {
                icon: Sliders,
                title: isAr ? "تخصيص كامل لكل مصنع (White-Label)" : "Full Factory Customization",
                desc: isAr ? "رفع اللوجو، تخصيص الأقسام، عدد العمال والماكينات، وأهداف كل مرحلة." : "Custom logo, departments, worker/machine scale, per-stage KPIs & biometric config.",
                href: "/dashboard/settings",
              },
            ].map((card) => (
              <ModuleCard key={card.href} icon={card.icon} title={card.title} desc={card.desc} href={card.href} isAr={isAr} />
            ))}
          </div>
        </section>

        {/* ====================== FACTORY PHOTOGRAPHY GALLERY ====================== */}
        <section className="stitch-rule mx-auto max-w-7xl px-4 py-14 lg:px-8">
          <div className="mb-6 text-center">
            <h2 className="text-2xl font-semibold">
              {isAr ? "بيئة المصانع المصرية الكبرى المصمم لها النظام" : "Built for Large-Scale Apparel Manufacturing Floors"}
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="card-industrial overflow-hidden group">
              <div className="relative h-64 w-full">
                <Image
                  src="/images/factory-fabric-cutting.jpg"
                  alt={
                    isAr
                      ? "مخزن الأقمشة بالباركود وغرفة القص مع عزل لوط الصباغة ومراقبة كفاءة الماركر"
                      : "QR fabric warehouse and cutting room with shade-lot isolation and marker efficiency tracking"
                  }
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-4">
                <div className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  {isAr ? "01–02 · مخزن الأقمشة بالـ QR وغرفة القص" : "01–02 · QR Fabric Warehouse & Cutting Room"}
                </div>
                <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                  {isAr
                    ? "عزل كامل للوط الصباغة، طباعة ملصقات QR حرارية، ومراقبة كفاءة الماركر لحظياً."
                    : "Strict Shade Lot isolation, thermal QR roll tags & real-time marker efficiency."}
                </p>
              </div>
            </div>
            <div className="card-industrial overflow-hidden group">
              <div className="relative h-64 w-full">
                <Image
                  src="/images/factory-sewing-floor.jpg"
                  alt={
                    isAr
                      ? "صالة حياكة داخل مصنع ملابس مع ماكينات خياطة وشاشات متابعة الجودة"
                      : "Garment factory sewing floor with sewing machines and digital quality tracking screens"
                  }
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-4">
                <div className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  {isAr ? "03–06 · صالة الماكينات الذكية وتتبع الجودة" : "03–06 · Smart Sewing Floor & Quality Control"}
                </div>
                <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                  {isAr
                    ? "شاشات لمس أوفلاين، بصمة مربوطة بدقائق SAM، وإعادة توزيع تكلفة الهالك آلياً."
                    : "Offline touch terminals, biometric SAM tracking & automatic reject cost redistribution."}
                </p>
              </div>
            </div>
          </div>
        </section>

        <RoiCalculator isAr={isAr} />

        <QrFlow isAr={isAr} />

        {/* ====================== OPERATIONAL TEAM & ROLLOUT ====================== */}
        <section className="stitch-rule mx-auto max-w-7xl px-4 py-14 lg:px-8">
          <SectionHeader
            isAr={isAr}
            kicker={isAr ? "فريق التشغيل وخطة التدريب" : "Operating team & rollout"}
            title={isAr ? "فريق تشغيل بأربع أدوار وخطة تدريب في أسبوعين" : "4-role operating team & 2-week rollout"}
            desc={isAr
              ? "بنية بسيطة تتيح لأي مصنع الانتقال الكامل للنظام بدون تعطيل الإنتاج"
              : "Designed for zero-friction onboarding without halting factory production"}
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                role: isAr ? "1. أمين المخزن" : "1. Warehouse Officer",
                task: isAr ? "إدخال الأثواب بلوط الصباغة ومسح QR عند الصرف والجرد." : "Registers rolls by Shade Lot and scans QR for audits & issues.",
              },
              {
                role: isAr ? "2. مخطط القص" : "2. Cutting Planner",
                task: isAr ? "تسجيل كفاءة الماركر وطباعة باندلات QR للخطوط." : "Logs marker efficiency % and generates QR production bundles.",
              },
              {
                role: isAr ? "3. مشرف الجودة والخط" : "3. QC & Line Supervisor",
                task: isAr ? "تقفيل إنتاج العمال آخر اليوم (3 ضغطات) وتسجيل الهالك." : "Logs 3-tap end-of-shift output and AQL reject counts.",
              },
              {
                role: isAr ? "4. مسؤول البصمة والمحاسب" : "4. HR & Cost Accountant",
                task: isAr ? "مراجعة حضور البصمة، أجور القطعة، وقفل هامش التصدير." : "Reviews biometric attendance, piece-rate payroll & export margin.",
              },
            ].map((item) => (
              <RoleCard key={item.role} role={item.role} task={item.task} />
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/implementation"
              className="btn-secondary inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold"
              style={{ borderColor: "var(--accent-border)", color: "var(--accent-ink)" }}
            >
              {isAr ? "استعرض خطة التطبيق التفصيلية في 14 يوماً" : "View Full 14-Day Factory Rollout Plan"}
            </Link>
            <Link href="/guide" className="btn-secondary inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold">
              {isAr ? "اقرأ دليل تشغيل المصنع" : "Read Factory Operations Guide"}
            </Link>
            <Link href="/blog" className="btn-secondary inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold">
              {isAr ? "تصفح مقالات مدونة المصانع" : "Browse Factory Blog"}
            </Link>
          </div>
        </section>

        {/* ====================== COMPARISON TABLE ====================== */}
        <section
          className="border-t px-4 py-14 lg:px-8"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
        >
          <div className="mx-auto max-w-6xl">
            <div className="mb-8 text-center">
              <h2 className="text-2xl font-semibold">
                {isAr ? "لماذا يتفوق Garment Planet OS على Odoo والأنظمة العامة" : "Why Garment Planet OS beats Odoo & generic ERPs"}
              </h2>
            </div>

            <div className="card-industrial overflow-hidden">
              <div className="overflow-x-auto">
                <table className="table-industrial">
                  <thead>
                    <tr>
                      <th className="text-start">{isAr ? "المعيار التشغيلي" : "Capability"}</th>
                      <th className="text-start" style={{ color: "var(--accent-ink)" }}>Garment Planet OS</th>
                      <th className="text-start">Odoo / Generic ERP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {COMPARISON_ROWS.map((row) => (
                      <tr key={row.feature}>
                        <td className="font-medium">{isAr ? row.feature : row.featureEn}</td>
                        <td>
                          <span className="flex items-start gap-1.5" style={{ color: "var(--success-ink)" }}>
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{isAr ? row.garmentPlanet : row.garmentPlanetEn}</span>
                          </span>
                        </td>
                        <td className="px-4 py-3.5" style={{ color: "var(--text-muted)" }}>
                          <span className="flex items-start gap-1.5">
                            <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: "var(--danger-ink)" }} aria-hidden="true" />
                            <span>{isAr ? row.odoo : row.odooEn}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* ====================== FAQ SECTION ====================== */}
        <section id="faq" className="stitch-rule mx-auto max-w-4xl px-4 py-14 lg:px-8">
          <SectionHeader
            isAr={isAr}
            kicker={isAr ? "الأسئلة الشائعة" : "Frequently Asked Questions"}
            title={isAr ? "الأسئلة الشائعة حول تشغيل النظام في مصانع الملابس" : "Frequently Asked Questions"}
            desc={isAr ? "إجابات مباشرة حول عزل اللوطات، العمل أوفلاين، وحساب التكلفة الحقيقية" : "Direct answers on shade-lot isolation, offline PWA, and true garment costing"}
          />

          <div className="space-y-3">
            {HOME_FAQS.map((faq) => (
              <FAQItem key={faq.qAr} faq={faq} isAr={isAr} />
            ))}
          </div>
        </section>

        {/* ====================== FOOTER ====================== */}
        <footer
          className="border-t px-4 py-10 lg:px-8"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
        >
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 sm:flex-row sm:items-start">
            <div className="flex items-center gap-3">
              <BrandLogo
                size={24}
                variant="lockup"
                descriptor={isAr ? "نظام تشغيل وإدارة مصانع الملابس الجاهزة" : "Garment Factory MES + ERP"}
              />
            </div>
            <nav aria-label={isAr ? "روابط التذييل" : "Footer links"} className="flex flex-wrap items-center justify-center gap-4 text-xs sm:gap-6 lg:gap-8" style={{ color: "var(--text-secondary)" }}>
              <Link href="/guide" className="hover:underline">
                {isAr ? "الدليل" : "Guide"}
              </Link>
              <Link href="/implementation" className="hover:underline">
                {isAr ? "خطة التطبيق" : "Implementation"}
              </Link>
              <Link href="/blog" className="hover:underline">
                {isAr ? "المدونة" : "Blog"}
              </Link>
              <Link href="/login" className="hover:underline">
                {isAr ? "تسجيل الدخول" : "Sign In"}
              </Link>
              <Link href="/dashboard" className="hover:underline" style={{ color: "var(--accent-ink)" }}>
                {isAr ? "مركز القيادة" : "Command Center"}
              </Link>
            </nav>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleLocale}
                className="btn-secondary h-8 w-8 shrink-0 items-center justify-center"
                aria-label={isAr ? "تبديل اللغة" : "Toggle language"}
              >
                <Globe className="h-3.5 w-3.5" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="btn-secondary h-8 w-8 shrink-0 items-center justify-center"
                aria-label={isAr ? "تغيير المظهر" : "Toggle theme"}
              >
                {theme === "dark" ? (
                  <Sun className="h-3.5 w-3.5" style={{ color: "var(--accent-ink)" }} aria-hidden="true" />
                ) : (
                  <Moon className="h-3.5 w-3.5" style={{ color: "var(--text-secondary)" }} aria-hidden="true" />
                )}
              </button>
            </div>
            <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              © {new Date().getFullYear()} Garment Planet OS
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}
