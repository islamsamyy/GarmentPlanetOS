export type Locale = "en" | "ar";

/**
 * Normalizes Arabic-Indic (٠-٩) and Eastern Arabic-Indic (۰-۹) digits to Western ASCII digits (0-9).
 * Also normalizes Arabic decimal/thousands separators for mixed Excel/CSV ingestion.
 */
export function normalizeArabicNumerals(input: string): string {
  return input
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/\u066B/g, ".")
    .replace(/\u066C/g, ",");
}

export function parseLocalizedNumber(raw: string): number {
  const cleaned = normalizeArabicNumerals(raw).replace(/,/g, "").trim();
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

export const translations = {
  en: {
    brand: "Garment Planet OS",
    subtitle: "Garment Factory MES + ERP",
    navGroups: {
      executive: "Executive",
      materials: "Materials & Prep",
      production: "Shop Floor",
      finishing: "Finishing & Quality",
      export: "Packing & Export",
    },
    nav: {
      overview: "Command Center",
      overviewDesc: "Live KPIs, telemetry & alerts",
      fabricYard: "Fabric & Trim Yard",
      fabricYardDesc: "Rolls, shade lots & BOM trims",
      cutting: "Cutting & Bundles",
      cuttingDesc: "Marker efficiency & QR bundles",
      sewingLines: "Sewing Lines & SAM",
      sewingLinesDesc: "Line balance & piece-rate pay",
      floorTerminal: "Floor QR Terminal",
      floorTerminalDesc: "Offline PWA scan console",
      subcontracting: "Wash & Subcontract",
      subcontractingDesc: "Laundry, dye, print & vendors",
      quality: "QC & AQL Ledger",
      qualityDesc: "Defects & reject cost uplift",
      packing: "Packing & Cartons",
      packingDesc: "Ratio packs & shipping labels",
      orders: "Export Orders & Margin",
      ordersDesc: "FOB/CM unit economics & P&L",
    },
    status: {
      online: "Online · Synced",
      offline: "Offline · Queuing",
      pendingSync: "Pending Mutations",
      syncNow: "Sync Queue",
      shiftLive: "Shift A · Live",
    },
    kpi: {
      markerEfficiency: "Avg Marker Efficiency",
      samEfficiency: "Plant SAM Efficiency",
      rejectRedistribution: "Reject Cost Uplift",
      trueGrossMargin: "True Export Margin",
      pieceRatePayroll: "Shift Piece-Rate Pay",
      activeBundles: "Active Floor Bundles",
      dailyOutput: "Hourly Line Output",
      firstPassYield: "First-Pass Yield (FPY)",
    },
    dashboard: {
      heroTitle: "Factory Command Center",
      heroSub: "6-station garment MES telemetry with real-time unit economics",
      pipelineTitle: "6-Station Production Pipeline",
      pipelineSub: "Active bundles distributed across each manufacturing stage",
      hourlyChartTitle: "Hourly Output & SAM Efficiency",
      hourlyChartSub: "Shift A target vs. actual garments across 5 sewing lines",
      weeklyChartTitle: "7-Day Throughput & Grade-A Yield",
      weeklyChartSub: "Daily production volume vs. Grade-A passed pieces",
      defectChartTitle: "QC Defect Breakdown",
      defectChartSub: "Top root causes driving reject cost redistribution",
      alertsTitle: "Active Alerts",
      feedTitle: "Shop-Floor Operations Feed",
      feedSub: "Recent scans, dispatches, QC audits, and marker alerts",
      linesTitle: "Sewing Line Balance Matrix",
      linesSub: "Output, SAM efficiency, and bottleneck monitoring",
      ordersTitle: "Export Orders & True Margin",
      ordersSub: "FOB / CM profitability after reject cost redistribution",
      configTitle: "Station Modules",
      configSub: "Enable or disable factory stations per workflow",
    },
    common: {
      shadeLot: "Shade Lot",
      style: "Style",
      color: "Color",
      size: "Size",
      status: "Status",
      actions: "Actions",
      search: "Search",
      themeToggle: "Theme",
      langToggle: "العربية",
      viewAll: "Open Module",
      pcs: "pcs",
      bundles: "bundles",
      operators: "ops",
    },
  },
  ar: {
    brand: "جارمنت بلانيت OS",
    subtitle: "نظام إدارة مصانع الملابس الجاهزة",
    navGroups: {
      executive: "الإدارة والقيادة",
      materials: "الخامات والتجهيز",
      production: "صالة الإنتاج",
      finishing: "التشطيب والجودة",
      export: "التعبئة والتصدير",
    },
    nav: {
      overview: "مركز القيادة",
      overviewDesc: "المؤشرات الحية والتنبيهات",
      fabricYard: "مخزن الأقمشة والإكسسوار",
      fabricYardDesc: "الرولات ولوط الصباغة و BOM",
      cutting: "القص وتوليد الباندلات",
      cuttingDesc: "كفاءة الماركر وملصقات QR",
      sewingLines: "خطوط الحياكة و SAM",
      sewingLinesDesc: "توازن الخطوط وأجور القطعة",
      floorTerminal: "شاشة الأرضية (QR)",
      floorTerminalDesc: "مسح أوفلاين وحفظ محلي",
      subcontracting: "الغسيل والتصنيع الخارجي",
      subcontractingDesc: "المغاسل والطباعة والتطريز",
      quality: "الجودة وفحص AQL",
      qualityDesc: "العيوب وإعادة توزيع الهالك",
      packing: "التعبئة والكراتين",
      packingDesc: "كراتين راتيو باك وملصقات الشحن",
      orders: "أوامر التصدير والهامش",
      ordersDesc: "الربحية الحقيقية FOB / CM",
    },
    status: {
      online: "متصل · متزامن",
      offline: "أوفلاين · حفظ محلي",
      pendingSync: "عمليات بانتظار المزامنة",
      syncNow: "مزامنة الآن",
      shiftLive: "الوردية أ · مباشر",
    },
    kpi: {
      markerEfficiency: "كفاءة الماركر",
      samEfficiency: "كفاءة SAM بالمصنع",
      rejectRedistribution: "أثر إعادة توزيع الهالك",
      trueGrossMargin: "هامش التصدير الحقيقي",
      pieceRatePayroll: "أجور القطعة للوردية",
      activeBundles: "الباندلات النشطة",
      dailyOutput: "إنتاج الخطوط بالساعة",
      firstPassYield: "معدل النجاح من أول مرة",
    },
    dashboard: {
      heroTitle: "مركز القيادة للمصنع",
      heroSub: "مراقبة فورية لـ 6 محطات إنتاج وحساب التكلفة الحقيقية للقطعة",
      pipelineTitle: "مسار الإنتاج (6 محطات)",
      pipelineSub: "توزيع الباندلات النشطة حالياً عبر مراحل التصنيع",
      hourlyChartTitle: "الإنتاج بالساعة وكفاءة SAM",
      hourlyChartSub: "مقارنة المستهدف بالإنتاج الفعلي عبر 5 خطوط حياكة",
      weeklyChartTitle: "إنتاج آخر 7 أيام والدرجة الأولى",
      weeklyChartSub: "إجمالي الإنتاج اليومي مقارنة بالقطع السليمة للتصدير",
      defectChartTitle: "تحليل عيوب الجودة",
      defectChartSub: "أكثر العيوب تسبباً في إعادة توزيع تكلفة الهالك",
      alertsTitle: "التنبيهات النشطة",
      feedTitle: "سجل عمليات صالة الإنتاج",
      feedSub: "آخر حركات المسح، المغاسل، فحص الجودة، والماركر",
      linesTitle: "مصفوفة توازن خطوط الحياكة",
      linesSub: "متابعة الإنتاجية، كفاءة SAM، ونقاط الاختناق",
      ordersTitle: "أوامر التصدير والهامش الحقيقي",
      ordersSub: "صافي ربحية أوامر FOB / CM بعد الهالك والغسيل",
      configTitle: "موديولز المحطات",
      configSub: "تشغيل أو إيقاف المحطات حسب نظام المصنع",
    },
    common: {
      shadeLot: "لوط الصباغة",
      style: "الموديل",
      color: "اللون",
      size: "المقاس",
      status: "الحالة",
      actions: "إجراءات",
      search: "بحث",
      themeToggle: "المظهر",
      langToggle: "EN",
      viewAll: "فتح القسم",
      pcs: "قطعة",
      bundles: "باندل",
      operators: "عامل",
    },
  },
} as const;

export type TranslationDict = (typeof translations)[Locale];
