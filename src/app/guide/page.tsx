"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  BookOpen,
  Box,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  Factory,
  Fingerprint,
  Globe,
  HardDrive,
  Layers,
  Moon,
  QrCode,
  Scissors,
  ShieldCheck,
  Sun,
  Truck,
  Users,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";

const ROLLOUT_PHASES = [
  {
    day: "Days 1–3",
    dayAr: "الأيام 1–3",
    titleAr: "تجهيز البنية التحتية وإعداد المصنع",
    titleEn: "Infrastructure & Factory Configuration",
    itemsAr: [
      "إنشاء حساب المصنع (Tenant) وضبط العملة (EGP/USD) ومعدل المصروفات الصناعية لكل دقيقة SAM.",
      "تعريف خطوط الحياكة، عدد الماكينات (مثلاً 80 ماكينة)، وقائمة العمال والمشرفين بصلاحيات RBAC.",
      "توصيل جهاز البصمة أو استيراد ملف الحضور اليومي وتفعيل المحطات المطلوبة فقط من الإعدادات.",
    ],
    itemsEn: [
      "Create your isolated factory tenant, set currency (EGP/USD), and configure overhead rate per SAM minute.",
      "Register sewing lines, machine count (e.g., 80 machines), and staff RBAC roles.",
      "Connect biometric attendance sync and toggle active production stations in Factory Settings.",
    ],
  },
  {
    day: "Days 4–7",
    dayAr: "الأيام 4–7",
    titleAr: "تفعيل مخزن القماش والقص بـ QR",
    titleEn: "Fabric Yard & QR Cutting Rollout",
    itemsAr: [
      "طباعة ولصق باركود QR على كل ثوب قماش مع تسجيل رقم لوط الصباغة (Shade Lot) وعرض القماش.",
      "إدخال أول خطة قص (Cut Plan) ومراقبة كفاءة الماركر الفعلية مقابل المخططة (الهدف ≥ 85%).",
      "توليد تذاكر الباندلات (QR Bundle Tickets) تلقائياً لكل مقاس ولوط صباغة قبل دخول الصالة.",
    ],
    itemsEn: [
      "Print and attach QR labels to every fabric roll with strict Shade Lot and width isolation.",
      "Create your first Cut Plan and track actual vs. planned marker efficiency (target ≥ 85%).",
      "Auto-generate QR Bundle Tickets per size and shade lot before releasing to the sewing floor.",
    ],
  },
  {
    day: "Days 8–11",
    dayAr: "الأيام 8–11",
    titleAr: "تشغيل صالة الحياكة والـ 3 ضغطات",
    titleEn: "Sewing Floor & 3-Tap Operator Terminal",
    itemsAr: [
      "تثبيت تابلت أو موبايل على كل خط حياكة بوضع Offline PWA (يعمل حتى عند انقطاع الإنترنت).",
      "تدريب مشرف الصالة على تقفيل إنتاج العمال آخر اليوم بـ 3 ضغطات فقط: أنتج / سليم / هالك.",
      "مراقبة لوحة عنق الزجاجة (Bottleneck) وكفاءة SAM لحظياً لكل خط.",
    ],
    itemsEn: [
      "Mount tablets/phones per sewing line running Offline PWA mode (zero downtime without Wi-Fi).",
      "Train supervisors on the 3-tap end-of-shift flow: Produced / Grade-A / Reject.",
      "Monitor live SAM efficiency and bottleneck alerts per line.",
    ],
  },
  {
    day: "Days 12–14",
    dayAr: "الأيام 12–14",
    titleAr: "الجودة AQL، التعبئة، وإقفال الهامش الحقيقي",
    titleEn: "AQL Quality, Packing & True Margin Lock",
    itemsAr: [
      "تفعيل محطة فحص الجودة AQL لإعادة توزيع تكلفة المرفوض آلياً على القطع الدرجة الأولى.",
      "بناء كراتين الـ Ratio Pack بملصقات شحن QR وربطها بأمر التصدير (FOB / CM).",
      "مراجعة قائمة الدخل الحقيقية وتكلفة البضاعة المباعة (COGM) في المحاسبة العامة.",
    ],
    itemsEn: [
      "Enable Station 05 AQL inspection to auto-redistribute reject costs onto surviving Grade-A pcs.",
      "Build Ratio Pack cartons with QR shipping labels linked directly to export orders (FOB/CM).",
      "Review real-time COGM and True Gross Margin in Accounting.",
    ],
  },
];

const DEPARTMENT_SOPS = [
  {
    code: "01",
    icon: Layers,
    deptAr: "مخزن الأقمشة والإكسسوار",
    deptEn: "Fabric & Trim Yard",
    roleAr: "أمين المخزن",
    roleEn: "Warehouse Keeper",
    stepsAr: [
      "استلام أثواب القماش ومسحها بجهاز QR (USB/Bluetooth) وتسجيل المورد، النوع، الطول، ورقم لوط الصباغة.",
      "منع صرف ثوبين من لوط صباغة مختلف لنفس أمر القص.",
      "تسجيل صرف الإكسسوار (سوست، زراير، تيكت) مربوطاً بالـ BOM لكل موديل.",
    ],
    stepsEn: [
      "Receive rolls via USB/Bluetooth QR scanner and log supplier, fabric type, meters, and Shade Lot.",
      "Enforce strict Shade Lot isolation so mixed dye lots never enter the same cut.",
      "Issue trims (zippers, buttons, labels) against each style's garment BOM.",
    ],
    outputAr: "رصيد لحظي للأمتار + بطاقة QR لكل رول",
    outputEn: "Live meter balance + QR roll passport",
  },
  {
    code: "02",
    icon: Scissors,
    deptAr: "قسم القص والماركر",
    deptEn: "Cutting & Marker Room",
    roleAr: "مهندس الماركر ورئيس القص",
    roleEn: "Marker Planner & Cutter",
    stepsAr: [
      "اختيار الأثواب من نفس لوط الصباغة وإدخال نسبة الماركر المخططة والفعلية.",
      "تسجيل هالك نهايات الأثواب (End-Bit Waste) فور انتهاء الفرش.",
      "ضغطة واحدة لتوليد الباندلات وتوزيعها بالمقاسات وطباعة تذاكر QR.",
    ],
    stepsEn: [
      "Select rolls from one Shade Lot and enter planned vs. actual marker efficiency %.",
      "Log end-bit waste immediately after spreading finishes.",
      "Generate size-ratio bundles and print QR tickets in one click.",
    ],
    outputAr: "تذاكر باندلات QR + تقرير كفاءة الماركر",
    outputEn: "QR bundle tickets + marker efficiency audit",
  },
  {
    code: "03",
    icon: Cpu,
    deptAr: "صالة الحياكة (الـ 80 ماكينة)",
    deptEn: "Sewing Floor (80 Machines)",
    roleAr: "عامل الماكينة ومشرف الخط",
    roleEn: "Machine Operator & Line Supervisor",
    stepsAr: [
      "يسجل العامل حضوره على جهاز البصمة فقط — لا يضيع وقته في إدخال بيانات.",
      "عند تسليم الباندل، يمسح المشرف تذكرة QR على تابلت الصالة (يعمل أوفلاين).",
      "في نهاية الوردية: 3 ضغطات لكل عامل (إجمالي المنتج / السليم / التالف) لحساب أجر القطعة ودقائق SAM.",
    ],
    stepsEn: [
      "Operators clock in on the biometric device only—zero manual data entry at the needle.",
      "Line supervisor scans bundle QR on the offline-ready floor tablet at handoff.",
      "End of shift: 3 taps per operator (Produced / Grade-A / Waste) to compute piece-rate pay and SAM.",
    ],
    outputAr: "كفاءة SAM لحظية + كشف أجر القطعة + كشف الاختناق",
    outputEn: "Live SAM % + piece-rate payroll + bottleneck alert",
  },
  {
    code: "04",
    icon: Truck,
    deptAr: "الغسيل والتصنيع الخارجي",
    deptEn: "Washing & Subcontracting",
    roleAr: "منسق التشغيل الخارجي",
    roleEn: "Subcontract Coordinator",
    stepsAr: [
      "إصدار إذن خروج باندل للمغسلة أو المطبعة أو التطريز بتكلفة متفق عليها للقطعة.",
      "عند الاستلام، تسجيل عدد القطع السليمة والتالفة (Damaged Qty).",
      "النظام يضيف تكلفة التشغيل الخارجي تلقائياً على دفتر تكلفة الباندل.",
    ],
    stepsEn: [
      "Issue dispatch order to wash house, print, or embroidery vendor with agreed unit cost.",
      "On return, log returned Grade-A quantity and any vendor-damaged pieces.",
      "System automatically posts subcontract cost into the bundle ledger.",
    ],
    outputAr: "متابعة عهدة الموردين + تحديث تكلفة الباندل",
    outputEn: "Vendor custody ledger + updated bundle cost",
  },
  {
    code: "05",
    icon: ClipboardCheck,
    deptAr: "الجودة وفحص AQL",
    deptEn: "Quality Control & AQL",
    roleAr: "مفتش الجودة",
    roleEn: "AQL Quality Inspector",
    stepsAr: [
      "فحص الباندل وتسجيل الدرجة الأولى (Grade-A)، إعادة التشغيل (Rework)، والمرفوض (Reject).",
      "اختيار كود العيب (غرزة مفتوحة، بقعة زيت، فرق لون) لتغذية خريطة العيوب.",
      "النظام يعيد توزيع تكلفة القطع المرفوضة تلقائياً على القطع السليمة بدون أي قيود يدوية.",
    ],
    stepsEn: [
      "Inspect bundle and log Grade-A pass, Rework, and Reject quantities.",
      "Tag defect codes (open seam, oil stain, shade mismatch) for root-cause analytics.",
      "System auto-redistributes reject cost onto surviving Grade-A pcs with zero manual journals.",
    ],
    outputAr: "نسبة FPY + التكلفة الحقيقية للقطعة السليمة",
    outputEn: "First Pass Yield + true Grade-A unit cost",
  },
  {
    code: "06",
    icon: Box,
    deptAr: "التعبئة والتصدير والمحاسبة",
    deptEn: "Packing, Export & Accounting",
    roleAr: "مسؤول الشحن والمحاسب العام",
    roleEn: "Packing Clerk & Cost Accountant",
    stepsAr: [
      "تعبئة القطع الدرجة الأولى في كراتين Ratio Pack وطباعة ملصق QR للكرتونة.",
      "ربط الشحنة بأمر التصدير (FOB أو CM) وإصدار الفاتورة.",
      "مراجعة صافي الهامش الحقيقي وقائمة الدخل اللحظية (COGM vs Revenue).",
    ],
    stepsEn: [
      "Pack Grade-A garments into Ratio Pack cartons and print carton QR labels.",
      "Link cartons to the export sales order (FOB or CM) and issue commercial invoice.",
      "Verify locked True Gross Margin and live P&L (COGM vs Revenue).",
    ],
    outputAr: "قائمة تعبئة QR + صافي هامش التصدير الحقيقي",
    outputEn: "QR packing list + locked True Gross Margin",
  },
];

export default function ImplementationGuidePage() {
  const { locale, toggleLocale, theme, toggleTheme } = useApp();
  const isAr = locale === "ar";
  const [activeDept, setActiveDept] = useState(0);

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      className="min-h-screen"
      style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-primary)" }}
    >
      {/* Top Navbar */}
      <header className="card-glass sticky top-0 z-30">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg border"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-strong)",
                color: "var(--accent-ink)",
              }}
            >
              <Factory className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold">Garment Planet OS</span>
          </Link>

          <nav className="hidden items-center gap-5 text-xs font-medium md:flex" style={{ color: "var(--text-secondary)" }}>
            <Link href="/" className="hover:text-[var(--text-primary)]">
              {isAr ? "الرئيسية" : "Home"}
            </Link>
            <Link href="/guide" style={{ color: "var(--accent-ink)" }}>
              {isAr ? "دليل التشغيل" : "Implementation Guide"}
            </Link>
            <Link href="/blog" className="hover:text-[var(--text-primary)]">
              {isAr ? "المدونة" : "Blog"}
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLocale}
              className="btn-secondary flex h-8 items-center gap-1.5 px-2.5 text-xs"
            >
              <Globe className="h-3.5 w-3.5" style={{ color: "var(--text-muted)" }} />
              {isAr ? "English" : "العربية"}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="btn-secondary flex h-8 w-8 items-center justify-center"
              aria-label={isAr ? "تغيير المظهر" : "Toggle theme"}
            >
              {theme === "dark" ? (
                <Sun className="h-3.5 w-3.5" style={{ color: "var(--accent-ink)" }} />
              ) : (
                <Moon className="h-3.5 w-3.5" style={{ color: "var(--text-secondary)" }} />
              )}
            </button>
            <Link href="/dashboard" className="btn-accent flex h-8 items-center gap-1.5 px-3 text-xs">
              {isAr ? "افتح النظام" : "Open OS"}
              <ArrowLeft className="icon-directional h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-14 px-4 py-12 lg:px-8">
        {/* Hero */}
        <section className="space-y-4 border-b pb-10" style={{ borderColor: "var(--border-subtle)" }}>
          <span
            className="font-mono-kpi inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-[11px] font-medium"
            style={{
              backgroundColor: "var(--accent-soft)",
              borderColor: "var(--accent-border)",
              color: "var(--accent-ink)",
            }}
          >
            <BookOpen className="h-3.5 w-3.5" />
            {isAr ? "دليل التنفيذ الشامل للمصانع — 14 يوم" : "Complete 14-Day Factory Rollout Playbook"}
          </span>
          <h1 className="text-3xl font-semibold leading-tight sm:text-4xl">
            {isAr
              ? "كيف يبدأ مصنعك تشغيل Garment Planet OS خطوة بخطوة"
              : "How your garment factory launches Garment Planet OS step by step"}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            {isAr
              ? "دليل عملي 100% يوضح المتطلبات الفنية، خطة التشغيل خلال أسبوعين، ومسؤوليات كل عامل وكل قسم يومياً من استلام القماش حتى شحن الكراتين وإقفال الهامش."
              : "A practical, zero-fluff blueprint covering hardware requirements, the 14-day rollout schedule, and exact daily SOPs for every worker and department."}
          </p>
        </section>

        {/* Requirements Strip */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">
            {isAr ? "1. ماذا يحتاج المصنع قبل البداية؟" : "1. What your factory needs to start"}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: HardDrive,
                title: isAr ? "أجهزة الصالة" : "Floor Hardware",
                detail: isAr
                  ? "تابلت واحد لكل خط حياكة + جهاز كمبيوتر لمخزن القماش والقص والمحاسبة."
                  : "1 tablet per sewing line + PCs for fabric yard, cutting, and accounting.",
              },
              {
                icon: QrCode,
                title: isAr ? "ماسح وطابعة QR" : "QR Scanner & Printer",
                detail: isAr
                  ? "ماسح باركود 2D (USB أو Bluetooth) + طابعة حرارية لتذاكر الأثواب والباندلات."
                  : "2D USB/Bluetooth QR scanner + thermal printer for roll and bundle tickets.",
              },
              {
                icon: Fingerprint,
                title: isAr ? "جهاز البصمة (اختياري)" : "Biometric Device (Optional)",
                detail: isAr
                  ? "أي جهاز بصمة قياسي (ZKTeco وغيرها) لتسجيل الحضور منفصلاً عن الإنتاج."
                  : "Standard ZKTeco or CSV attendance sync, kept separate from production logs.",
              },
              {
                icon: ShieldCheck,
                title: isAr ? "الإنترنت والـ Offline" : "Network & Offline PWA",
                detail: isAr
                  ? "اتصال إنترنت عادي — صالة الإنتاج تستمر في العمل أوفلاين وتزامن تلقائياً."
                  : "Standard internet—the sewing floor runs offline-first and syncs automatically.",
              },
            ].map((req) => {
              const Icon = req.icon;
              return (
                <div key={req.title} className="card-industrial p-4">
                  <div
                    className="mb-3 flex h-8 w-8 items-center justify-center rounded-md border"
                    style={{
                      backgroundColor: "var(--bg-elevated)",
                      borderColor: "var(--border-strong)",
                      color: "var(--accent-ink)",
                    }}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-semibold">{req.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                    {req.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 14-Day Rollout Plan */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">
            {isAr ? "2. خطة التنفيذ الزمنية (14 يوم حتى التشغيل الكامل)" : "2. 14-day rollout schedule"}
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {ROLLOUT_PHASES.map((phase, idx) => (
              <motion.div
                key={phase.day}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className="card-industrial p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="font-mono-kpi rounded-md border px-2 py-0.5 text-[11px] font-medium"
                    style={{
                      backgroundColor: "var(--accent-soft)",
                      borderColor: "var(--accent-border)",
                      color: "var(--accent-ink)",
                    }}
                  >
                    {isAr ? phase.dayAr : phase.day}
                  </span>
                  <span className="font-mono-kpi text-xs" style={{ color: "var(--text-muted)" }}>
                    0{idx + 1}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold">{isAr ? phase.titleAr : phase.titleEn}</h3>
                <ul className="mt-3 space-y-2">
                  {(isAr ? phase.itemsAr : phase.itemsEn).map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: "var(--accent-ink)" }} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Department-by-Department & Worker SOPs */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold">
                {isAr ? "3. ماذا يفعل كل قسم وكل عامل يومياً؟" : "3. Daily SOPs by department and role"}
              </h2>
              <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                {isAr ? "اختر أي قسم لاستعراض خطوات العمل اليومية والمخرجات الدقيقة" : "Select a department to inspect daily responsibilities and outputs"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {DEPARTMENT_SOPS.map((d, idx) => {
              const active = idx === activeDept;
              return (
                <button
                  key={d.code}
                  type="button"
                  onClick={() => setActiveDept(idx)}
                  className="flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: active ? "var(--bg-elevated)" : "var(--bg-surface)",
                    borderColor: active ? "var(--accent)" : "var(--border-subtle)",
                    color: active ? "var(--text-primary)" : "var(--text-secondary)",
                  }}
                >
                  <span className="font-mono-kpi text-[11px]" style={{ color: "var(--accent-ink)" }}>
                    {d.code}
                  </span>
                  <span className="truncate">{isAr ? d.deptAr : d.deptEn}</span>
                </button>
              );
            })}
          </div>

          {(() => {
            const dept = DEPARTMENT_SOPS[activeDept];
            const Icon = dept.icon;
            return (
              <div className="card-industrial p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: "var(--border-subtle)" }}>
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-lg border"
                      style={{
                        backgroundColor: "var(--bg-elevated)",
                        borderColor: "var(--border-strong)",
                        color: "var(--accent-ink)",
                      }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold">
                        {dept.code} · {isAr ? dept.deptAr : dept.deptEn}
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
                        <Users className="h-3.5 w-3.5" />
                        <span>{isAr ? `المسؤول: ${dept.roleAr}` : `Role: ${dept.roleEn}`}</span>
                      </div>
                    </div>
                  </div>
                  <span
                    className="font-mono-kpi rounded-md border px-2.5 py-1 text-[11px]"
                    style={{
                      backgroundColor: "var(--accent-soft)",
                      borderColor: "var(--accent-border)",
                      color: "var(--accent-ink)",
                    }}
                  >
                    {isAr ? dept.outputAr : dept.outputEn}
                  </span>
                </div>

                <div className="mt-5 space-y-3">
                  {(isAr ? dept.stepsAr : dept.stepsEn).map((step, i) => (
                    <div
                      key={step}
                      className="flex items-start gap-3 rounded-lg border p-3.5"
                      style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                    >
                      <span
                        className="font-mono-kpi flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-[11px] font-medium"
                        style={{
                          backgroundColor: "var(--bg-surface)",
                          borderColor: "var(--border-strong)",
                          color: "var(--accent-ink)",
                        }}
                      >
                        {i + 1}
                      </span>
                      <p className="text-xs leading-relaxed sm:text-[13px]" style={{ color: "var(--text-primary)" }}>
                        {step}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </section>

        {/* CTA */}
        <section className="card-industrial flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold">
              {isAr ? "جاهز لتطبيق الدليل على مصنعك؟" : "Ready to launch on your factory floor?"}
            </h2>
            <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
              {isAr
                ? "افتح مركز القيادة المباشر وجرّب كل محطة ببيانات حية الآن."
                : "Open the live command center and test every station with real production data."}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Link href="/dashboard/settings" className="btn-secondary flex h-9 items-center gap-1.5 px-3.5 text-xs">
              <Calculator className="h-3.5 w-3.5" />
              {isAr ? "إعدادات المصنع" : "Factory Settings"}
            </Link>
            <Link href="/dashboard" className="btn-accent flex h-9 items-center gap-1.5 px-4 text-xs">
              {isAr ? "ابدأ الآن" : "Launch OS"}
              <ArrowLeft className="icon-directional h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
