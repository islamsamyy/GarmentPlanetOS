"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, BookOpen, Clock, Factory, Globe, Moon, Sun, Tag } from "lucide-react";
import { useApp } from "@/components/AppProvider";

interface BlogPost {
  slug: string;
  category: "costing" | "lean" | "quality" | "architecture";
  categoryAr: string;
  categoryEn: string;
  date: string;
  readMin: number;
  titleAr: string;
  titleEn: string;
  excerptAr: string;
  excerptEn: string;
  bodyAr: string[];
  bodyEn: string[];
}

const POSTS: BlogPost[] = [
  {
    slug: "shade-lot-isolation",
    category: "quality",
    categoryAr: "الجودة والأقمشة",
    categoryEn: "Quality & Fabric",
    date: "2026-12-18",
    readMin: 5,
    titleAr: "لماذا يفشل الـ ERP العام في عزل لوط الصباغة (Shade Lot) وكيف يكلفك شحنة كاملة",
    titleEn: "Why generic ERPs fail at Shade Lot isolation and how one mixed roll rejects a shipment",
    excerptAr:
      "خلط كمّ من لوط صباغة A مع صدر من لوط صباغة B لا يظهر في الفاتورة، لكنه يرفض الشحنة بالكامل عند المشتري الأوروبي.",
    excerptEn:
      "Mixing a sleeve from dye lot A with a front panel from dye lot B looks fine in a generic SKU ledger—until the export buyer rejects the entire container.",
    bodyAr: [
      "أنظمة الـ ERP العامة مثل Odoo تتعامل مع القماش كـ SKU واحد (مثلاً: قطن 100% كحلي). هذا النموذج يتجاهل حقيقة أساسية في صناعة الملابس: كل حوض صباغة ينتج درجة لون مختلفة قليلاً لا تُرى إلا عند تجميع القطعة تحت إضاءة الفحص.",
      "في Garment Planet OS، كل ثوب قماش يحصل على QR فريد مرتبط برقم لوط الصباغة (Shade Lot). عند إنشاء خطة القص، يمنع النظام برمجياً دمج ثوبين من لوط مختلف في نفس الباندل.",
      "النتيجة: صفر شحنات مرفوضة بسبب فروق الألوان، وتتبع فوري من الكرتونة النهائية حتى رقم الثوب والمورد.",
    ],
    bodyEn: [
      "Generic ERPs treat fabric as a single SKU (e.g., Navy Cotton 100%). That ignores a fundamental textile reality: every dye bath produces a subtle shade shift that becomes obvious once panels are sewn together.",
      "In Garment Planet OS, every fabric roll receives a QR passport tied to its Shade Lot. During cutting, the system enforces lot isolation so mixed dye lots never enter the same bundle.",
      "The result: zero shade-mismatch rejections and instant traceability from export carton back to the exact supplier roll.",
    ],
  },
  {
    slug: "auto-reject-cost-redistribution",
    category: "costing",
    categoryAr: "التكاليف والمحاسبة",
    categoryEn: "Costing & COGM",
    date: "2026-12-12",
    readMin: 6,
    titleAr: "إعادة توزيع تكلفة الهالك آلياً: كيف تحسب صافي هامش التصدير الحقيقي",
    titleEn: "Auto reject cost redistribution: calculating True Gross Margin on export orders",
    excerptAr:
      "إذا قصصت 1000 قطعة وخرج منها 940 قطعة درجة أولى، فإن تكلفة الـ 60 قطعة التالفة يجب أن تتحملها الـ 940 قطعة السليمة لحظياً.",
    excerptEn:
      "If you cut 1,000 pieces and 940 pass Grade-A, the accumulated cost of the 60 rejects must be absorbed by the surviving 940 pieces immediately.",
    bodyAr: [
      "معظم المصانع تحسب تكلفة القطعة على أساس الكمية المقصوصة (Nominal Cost)، فتفاجأ في نهاية الموسم أن الأرباح الفعلية أقل بكثير من المتوقع.",
      "محرك التكاليف في Garment Planet OS يجمع تكلفة القماش، القص، أجر القطعة، التشغيل الخارجي، والمصروفات الصناعية لكل باندل، ثم يقسمها تلقائياً على عدد القطع السليمة (Grade-A) فقط.",
      "بهذه الطريقة يرى صاحب المصنع نسبة الارتفاع الحقيقية في تكلفة القطعة (Uplift %) وهامش FOB/CM الحقيقي قبل الشحن.",
    ],
    bodyEn: [
      "Most factories calculate unit cost using cut quantity (nominal cost) and only discover margin erosion months later at financial close.",
      "Garment Planet OS accumulates fabric, cutting, piece-rate labor, subcontracting, and overhead per bundle, then divides strictly by surviving Grade-A quantity.",
      "Owners see exact reject cost uplift (%) and locked FOB/CM True Gross Margin before the container leaves the dock.",
    ],
  },
  {
    slug: "sam-line-balancing-80-machines",
    category: "lean",
    categoryAr: "التصنيع الرشيق",
    categoryEn: "Lean & SAM",
    date: "2026-12-05",
    readMin: 4,
    titleAr: "إدارة صالة من 80 ماكينة بـ 3 ضغطات فقط وفصل البصمة عن الإنتاج",
    titleEn: "Running an 80-machine sewing floor with 3-tap logging and separated biometrics",
    excerptAr:
      "لماذا لا يجب أن يضيع عامل الماكينة وقته على الشاشات، وكيف يوازن المشرف خط الإنتاج بدقائق SAM.",
    excerptEn:
      "Why sewing operators should never touch complex forms, and how supervisors balance lines using live SAM minutes.",
    bodyAr: [
      "أكبر سبب لفشل أنظمة الـ MES داخل مصانع الملابس هو تعقيد الشاشات أمام العمال. العامل وظيفته الإنتاج على الماكينة وليس إدخال البيانات.",
      "لذلك يفصل Garment Planet OS جهاز البصمة للحضور والانصراف عن تقفيل الإنتاج آخر الوردية. المشرف يمر على كل عامل بـ 3 ضغطات فقط: أنتج، سليم، هالك.",
      "خلال ثوانٍ يحسب النظام كفاءة SAM، يكشف عنق الزجاجة (Bottleneck)، ويجهز كشف أجور القطعة للمحاسبة.",
    ],
    bodyEn: [
      "The #1 reason MES rollouts fail on sewing floors is screen friction. Operators are paid to sew, not navigate ERP menus.",
      "Garment Planet OS separates biometric attendance from end-of-shift logging. Supervisors close each operator in 3 taps: Produced, Grade-A, and Waste.",
      "Within seconds, the system computes SAM efficiency, flags the bottleneck operation, and feeds piece-rate payroll directly to accounting.",
    ],
  },
  {
    slug: "offline-pwa-factory-floor",
    category: "architecture",
    categoryAr: "البنية التقنية",
    categoryEn: "Architecture",
    date: "2026-11-28",
    readMin: 4,
    titleAr: "تصميم أنظمة Offline-First لصالات الإنتاج: لماذا لا يتوقف Garment Planet عند انقطاع الواي فاي",
    titleEn: "Offline-First PWA architecture: why Garment Planet never stops when factory Wi-Fi drops",
    excerptAr:
      "صالات الإنتاج مليئة بالماكينات المعدنية التي تضعف إشارة الواي فاي. هكذا نضمن عدم ضياع أي مسحة QR.",
    excerptEn:
      "Steel sewing floors kill Wi-Fi signals. Here is how our idempotent offline queue guarantees zero lost QR scans.",
    bodyAr: [
      "عندما ينقطع الإنترنت في صالة الإنتاج، تتوقف الأنظمة السحابية التقليدية فوراً ويتوقف خط الإنتاج عن المسح.",
      "شاشة الأرضية في Garment Planet OS تخزن كل مسحة QR محلياً في طابور ذكي (Idempotent Offline Queue) وتزامنها تلقائياً بدون أي تكرار بمجرد عودة الشبكة.",
    ],
    bodyEn: [
      "When factory Wi-Fi drops, traditional cloud ERPs freeze and operators revert to paper.",
      "Garment Planet's floor terminal writes every QR scan to a local idempotent queue and syncs automatically without duplicates the moment connectivity returns.",
    ],
  },
];

export default function BlogPage() {
  const { locale, toggleLocale, theme, toggleTheme } = useApp();
  const isAr = locale === "ar";
  const [filter, setFilter] = useState<string>("all");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const visiblePosts = filter === "all" ? POSTS : POSTS.filter((p) => p.category === filter);
  const activePost = POSTS.find((p) => p.slug === selectedSlug) ?? null;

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
            <Link href="/guide" className="hover:text-[var(--text-primary)]">
              {isAr ? "دليل التشغيل" : "Implementation Guide"}
            </Link>
            <Link href="/blog" style={{ color: "var(--accent-ink)" }}>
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

      <main className="mx-auto max-w-6xl space-y-10 px-4 py-12 lg:px-8">
        {/* Header */}
        <section className="space-y-4 border-b pb-8" style={{ borderColor: "var(--border-subtle)" }}>
          <span
            className="font-mono-kpi inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-[11px] font-medium"
            style={{
              backgroundColor: "var(--accent-soft)",
              borderColor: "var(--accent-border)",
              color: "var(--accent-ink)",
            }}
          >
            <BookOpen className="h-3.5 w-3.5" />
            {isAr ? "مدونة هندسة مصانع الملابس" : "Apparel Manufacturing Engineering Blog"}
          </span>
          <h1 className="text-3xl font-semibold sm:text-4xl">
            {isAr ? "مقالات عملية في تشغيل المصانع والتكاليف" : "Field notes on garment MES, costing, and lean floors"}
          </h1>
          <p className="max-w-2xl text-sm" style={{ color: "var(--text-secondary)" }}>
            {isAr
              ? "تحليلات هندسية ومالية حقيقية حول عزل لوط الصباغة، كفاءة الماركر، موازنة الخطوط، وإقفال هوامش التصدير."
              : "Practical engineering and financial guides on Shade Lot isolation, marker efficiency, SAM balancing, and export margin control."}
          </p>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-2 pt-2">
            {[
              { id: "all", ar: "الكل", en: "All" },
              { id: "costing", ar: "التكاليف والمحاسبة", en: "Costing & COGM" },
              { id: "lean", ar: "التصنيع الرشيق", en: "Lean & SAM" },
              { id: "quality", ar: "الجودة والأقمشة", en: "Quality & Fabric" },
              { id: "architecture", ar: "البنية التقنية", en: "Architecture" },
            ].map((cat) => {
              const active = filter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setFilter(cat.id);
                    setSelectedSlug(null);
                  }}
                  className="rounded-md border px-3 py-1.5 text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: active ? "var(--primary-bg)" : "var(--bg-surface)",
                    color: active ? "var(--primary-fg)" : "var(--text-secondary)",
                    borderColor: active ? "transparent" : "var(--border-subtle)",
                  }}
                >
                  {isAr ? cat.ar : cat.en}
                </button>
              );
            })}
          </div>
        </section>

        {/* Article Reader or Grid */}
        {activePost ? (
          <article className="card-industrial mx-auto max-w-3xl space-y-6 p-6 sm:p-8">
            <button
              type="button"
              onClick={() => setSelectedSlug(null)}
              className="btn-secondary inline-flex h-8 items-center gap-1.5 px-3 text-xs"
            >
              {isAr ? "العودة لجميع المقالات" : "Back to all articles"}
            </button>

            <div className="space-y-3 border-b pb-5" style={{ borderColor: "var(--border-subtle)" }}>
              <div className="flex flex-wrap items-center gap-3 text-[11px]" style={{ color: "var(--text-muted)" }}>
                <span
                  className="inline-flex items-center gap-1 rounded border px-2 py-0.5 font-medium"
                  style={{
                    backgroundColor: "var(--accent-soft)",
                    borderColor: "var(--accent-border)",
                    color: "var(--accent-ink)",
                  }}
                >
                  <Tag className="h-3 w-3" />
                  {isAr ? activePost.categoryAr : activePost.categoryEn}
                </span>
                <span className="font-mono-kpi">
                  <bdi dir="ltr">{activePost.date}</bdi>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {isAr ? `${activePost.readMin} دقائق قراءة` : `${activePost.readMin} min read`}
                </span>
              </div>
              <h2 className="text-2xl font-semibold leading-snug">
                {isAr ? activePost.titleAr : activePost.titleEn}
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              {(isAr ? activePost.bodyAr : activePost.bodyEn).map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          </article>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {visiblePosts.map((post, idx) => (
              <motion.article
                key={post.slug}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.28, delay: idx * 0.05 }}
                onClick={() => setSelectedSlug(post.slug)}
                className="card-industrial card-industrial-hover flex cursor-pointer flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px]" style={{ color: "var(--text-muted)" }}>
                    <span style={{ color: "var(--accent-ink)" }} className="font-medium">
                      {isAr ? post.categoryAr : post.categoryEn}
                    </span>
                    <span className="font-mono-kpi">
                      <bdi dir="ltr">{post.date}</bdi> · {post.readMin}m
                    </span>
                  </div>
                  <h2 className="mt-3 text-base font-semibold leading-snug">
                    {isAr ? post.titleAr : post.titleEn}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                    {isAr ? post.excerptAr : post.excerptEn}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t pt-3 text-xs font-medium" style={{ borderColor: "var(--border-subtle)" }}>
                  <span style={{ color: "var(--accent-ink)" }}>
                    {isAr ? "اقرأ المقال" : "Read article"}
                  </span>
                  <ArrowLeft className="icon-directional h-3.5 w-3.5" style={{ color: "var(--text-muted)" }} />
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
