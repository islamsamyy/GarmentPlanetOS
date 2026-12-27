"use client";

import React, { useMemo, useState } from "react";
import { Download, FileBarChart2, Printer, Search } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { printHtmlDocument } from "@/lib/print";
import { computeBundleEconomics } from "@/lib/factory-data";

interface ReportDef {
  id: string;
  code: string;
  category: "materials" | "sewing" | "quality" | "finance" | "lean_or";
  arTitle: string;
  enTitle: string;
  arDesc: string;
  enDesc: string;
  kpiLabel: string;
  kpiValue: string;
}

export default function ReportsCenterPage() {
  const { locale, rolls, trims, cutPlans, bundles, sewingLines, subcontractOrders, salesOrders } = useApp();
  const isAr = locale === "ar";

  const [category, setCategory] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState("RPT-01");
  const [fromDate, setFromDate] = useState("2026-12-01");
  const [toDate, setToDate] = useState("2026-12-31");

  const avgMarker =
    cutPlans.reduce((s, c) => s + c.actual_marker_efficiency_pct, 0) / Math.max(cutPlans.length, 1);
  const totalRemMeters = rolls.reduce((s, r) => s + r.remaining_m, 0);
  const totalPayroll = sewingLines.reduce((s, l) => s + l.piece_rate_payroll, 0);
  const totalEarnedSam = sewingLines.reduce((s, l) => s + l.earned_sam_minutes, 0);
  const totalActualMin = sewingLines.reduce((s, l) => s + l.actual_minutes_spent, 0);
  const samEff = totalActualMin > 0 ? (totalEarnedSam / totalActualMin) * 100 : 0;
  const totalRejects = bundles.reduce((s, b) => s + b.reject_qty + b.subcontract_damaged_qty, 0);
  const totalCutQty = bundles.reduce((s, b) => s + b.cut_qty, 0);
  const totalDefects = bundles.reduce(
    (s, b) => s + b.reject_qty + b.rework_qty + b.grade_b_qty + b.subcontract_damaged_qty,
    0
  );
  const dhuPct = totalCutQty > 0 ? (totalDefects / totalCutQty) * 100 : 0;
  const todayIso = new Date().toISOString().slice(0, 10);
  const onTrackOrders = salesOrders.filter(
    (o) => o.status === "shipped" || o.status === "packed" || o.ship_date >= todayIso
  ).length;
  const otifPct = salesOrders.length > 0 ? (onTrackOrders / salesOrders.length) * 100 : 0;
  const lineBalancePct =
    sewingLines.length > 0
      ? (sewingLines.reduce((s, l) => s + Math.min(l.hourly_actual_pcs / Math.max(l.hourly_target_pcs, 1), 1), 0) /
          sewingLines.length) *
        100
      : 0;

  const reports: ReportDef[] = useMemo(
    () => [
      // Materials & Cutting (1-4)
      { id: "RPT-01", code: "RPT-01", category: "materials", arTitle: "جرد الأقمشة ولوطات الصباغة", enTitle: "Fabric Yard & Shade Lot Stock", arDesc: "تتبع الأرصدة المتبقية لكل رول مع عزل لوطات الصباغة.", enDesc: "Remaining roll length isolated by dye/shade lot.", kpiLabel: "Remaining", kpiValue: `${totalRemMeters.toFixed(1)} m` },
      { id: "RPT-02", code: "RPT-02", category: "materials", arTitle: "تقرير كفاءة الماركر وهدر القص", enTitle: "Marker Efficiency & Cutting Waste", arDesc: "مقارنة الكفاءة الفعلية بالمخططة وهالك نهايات الأثواب.", enDesc: "Planned vs. actual marker efficiency & end-bit waste.", kpiLabel: "Avg Marker", kpiValue: `${avgMarker.toFixed(1)}%` },
      { id: "RPT-03", code: "RPT-03", category: "materials", arTitle: "استهلاك الإكسسوار والـ BOM", enTitle: "Trims & BOM Variance Report", arDesc: "مقارنة استهلاك السوست والأزرار والخيوط بالـ BOM.", enDesc: "Zipper, button, label & thread consumption vs. BOM.", kpiLabel: "Active Trims", kpiValue: `${trims.length} SKUs` },
      { id: "RPT-04", code: "RPT-04", category: "materials", arTitle: "سجل توليد الباندلات (QR)", enTitle: "QR Production Bundles Ledger", arDesc: "جميع الباندلات المولدة حسب الموديل والمقاس واللوط.", enDesc: "All generated QR bundles by style, size & lot.", kpiLabel: "Bundles", kpiValue: `${bundles.length}` },

      // Sewing & Operators (5-8)
      { id: "RPT-05", code: "RPT-05", category: "sewing", arTitle: "كفاءة خطوط الحياكة (SAM %)", enTitle: "Sewing Line SAM Efficiency", arDesc: "مقارنة دقائق SAM المكتسبة بالدقائق الفعلية لكل خط.", enDesc: "Earned SAM vs. actual minutes per sewing line.", kpiLabel: "Plant SAM", kpiValue: `${samEff.toFixed(1)}%` },
      { id: "RPT-06", code: "RPT-06", category: "sewing", arTitle: "الإنتاج الساعي (المستهدف مقابل الفعلي)", enTitle: "Hourly Output Target vs. Actual", arDesc: "رصد فجوات الإنتاج الساعي على مستوى كل خط.", enDesc: "Hourly garment throughput against shift targets.", kpiLabel: "Lines", kpiValue: `${sewingLines.length} Active` },
      { id: "RPT-07", code: "RPT-07", category: "sewing", arTitle: "كشف أجور القطعة للعمال (Piece-Rate)", enTitle: "Operator Piece-Rate Payroll", arDesc: "احتساب مستحقات كل عامل حسب القطع والعمليات المنجزة.", enDesc: "Automated piece-rate earnings per operator.", kpiLabel: "Shift Pay", kpiValue: `$${totalPayroll.toFixed(2)}` },
      { id: "RPT-08", code: "RPT-08", category: "sewing", arTitle: "حضور وانصراف البصمة مقابل الإنتاج", enTitle: "Biometric Attendance vs. Output", arDesc: "ربط ساعات حضور البصمة الفعلي بإنتاجية كل عامل.", enDesc: "Correlates biometric check-ins with operator output.", kpiLabel: "Sync", kpiValue: "ADMS Ready" },

      // Quality & Subcontracting (9-12)
      { id: "RPT-09", code: "RPT-09", category: "quality", arTitle: "إعادة توزيع تكلفة الهالك (Zero-Drift)", enTitle: "Auto Reject Cost Redistribution", arDesc: "أثر الهالك والدرجة الثانية على تكلفة القطعة السليمة.", enDesc: "Nominal vs. redistributed Grade-A unit cost uplift.", kpiLabel: "Losses", kpiValue: `${totalRejects} pcs` },
      { id: "RPT-10", code: "RPT-10", category: "quality", arTitle: "تحليل أكواد العيوب (Pareto AQL)", enTitle: "Defect Codes Pareto (AQL)", arDesc: "أكثر عيوب الحياكة والغسيل تكراراً لمعالجتها جذرياً.", enDesc: "Top recurring sewing & wash defect codes.", kpiLabel: "Standard", kpiValue: "AQL 2.5" },
      { id: "RPT-11", code: "RPT-11", category: "quality", arTitle: "أداء المغاسل والتصنيع الخارجي", enTitle: "Subcontracting & Wash Vendor Audit", arDesc: "مقارنة المرسل والسليم والتالف لكل مغسلة ومورد.", enDesc: "Sent, returned good & damaged qty per vendor.", kpiLabel: "Orders", kpiValue: `${subcontractOrders.length}` },
      { id: "RPT-12", code: "RPT-12", category: "quality", arTitle: "تقرير إعادة التشغيل (Rework Rate)", enTitle: "End-Line Rework & DHU Report", arDesc: "حساب نسبة العيوب لكل 100 وحدة (DHU) وتكلفة الإصلاح.", enDesc: "Defects per Hundred Units (DHU) & rework tracking.", kpiLabel: "DHU", kpiValue: `${dhuPct.toFixed(1)}%` },

      // Finance, Export & CRM (13-16)
      { id: "RPT-13", code: "RPT-13", category: "finance", arTitle: "هامش التصدير الحقيقي (FOB / CM)", enTitle: "True Export Gross Margin", arDesc: "الربح الصافي لكل أمر تصدير بعد كافة التكاليف والهالك.", enDesc: "Locked FOB/CM margin per sales order.", kpiLabel: "Orders", kpiValue: `${salesOrders.length}` },
      { id: "RPT-14", code: "RPT-14", category: "finance", arTitle: "قائمة الدخل وتكلفة التصنيع (COGM)", enTitle: "P&L & Cost of Goods Manufactured", arDesc: "ملخص الإيرادات، الخامات، الأجور، والمصروفات.", enDesc: "Live factory P&L and COGM breakdown.", kpiLabel: "Ledger", kpiValue: "Zero-Drift" },
      { id: "RPT-15", code: "RPT-15", category: "finance", arTitle: "فواتير العملاء والموردين (AR / AP)", enTitle: "Receivables & Payables Aging", arDesc: "متابعة المستحقات لدى عملاء التصدير والموردين.", enDesc: "Export buyer receivables & mill payables.", kpiLabel: "Status", kpiValue: "Balanced" },
      { id: "RPT-16", code: "RPT-16", category: "finance", arTitle: "قائمة التعبئة والكراتين (Packing List)", enTitle: "Export Ratio-Pack & Carton List", arDesc: "تفصيل المقاسات والأوزان وملصقات QR لكل كرتونة.", enDesc: "Assortment ratios, net/gross weights & carton QR.", kpiLabel: "Pack", kpiValue: "Ratio Pack" },

      // Lean & Operations Research (17-20)
      { id: "RPT-17", code: "RPT-17", category: "lean_or", arTitle: "توازن خطوط الإنتاج (OR MILP)", enTitle: "OR Assembly Line Balancing", arDesc: "توزيع العمال الأمثل على العمليات وتقليل وقت الانتظار.", enDesc: "Optimal operator allocation & idle time reduction.", kpiLabel: "Balance", kpiValue: `${lineBalancePct.toFixed(1)}%` },
      { id: "RPT-18", code: "RPT-18", category: "lean_or", arTitle: "رصد عنق الزجاجة وسقف WIP (Andon)", enTitle: "Bottleneck & Kanban WIP Cap", arDesc: "تحديد العمليات المتكدسة قبل توقف الخط الإنتاجي.", enDesc: "Flags stations exceeding Lean Kanban WIP limits.", kpiLabel: "Andon", kpiValue: "Live" },
      { id: "RPT-19", code: "RPT-19", category: "lean_or", arTitle: "وفر بحوث العمليات في القص (Cutting Stock)", enTitle: "Cutting Stock Optimization ROI", arDesc: "تقدير الأمتار والأموال الموفرة عند تحسين نسب المقاسات.", enDesc: "Projected fabric & cash saved via OR nesting.", kpiLabel: "Target", kpiValue: "≥ 88.5%" },
      { id: "RPT-20", code: "RPT-20", category: "lean_or", arTitle: "مؤشر جاهزية الشحن والالتزام (OTIF)", enTitle: "On-Time In-Full (OTIF) Delivery", arDesc: "قياس الالتزام بمواعيد شحن التصدير وتجنب غرامات التأخير.", enDesc: "Tracks shipment readiness against buyer ship dates.", kpiLabel: "OTIF", kpiValue: `${otifPct.toFixed(1)}%` },
    ],
    [avgMarker, bundles.length, dhuPct, lineBalancePct, otifPct, rolls.length, salesOrders.length, samEff, sewingLines.length, subcontractOrders.length, totalPayroll, totalRejects, totalRemMeters, trims.length]
  );

  const filtered = reports.filter((r) => {
    if (category !== "all" && r.category !== category) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const handlePrintSingleReport = () => {
    let factoryName = "Garment Planet OS Factory";
    let logoHtml = "";
    try {
      const raw = localStorage.getItem("garmentplanet_factory_settings_v1");
      if (raw) {
        const s = JSON.parse(raw);
        if (s.factoryName) factoryName = s.factoryName;
        if (s.logoDataUrl) logoHtml = `<img src="${s.logoDataUrl}" style="height:44px;object-fit:contain;" />`;
      }
    } catch {
      // ignore
    }

    let tableHeader = "";
    let rowsHtml = "";

    if (activeReport.category === "materials") {
      tableHeader = "<tr><th>Roll Code</th><th>Fabric</th><th>Shade Lot</th><th>Length (m)</th><th>Remaining (m)</th><th>Cost $/m</th></tr>";
      rowsHtml = rolls
        .map(
          (r) =>
            `<tr><td>${r.roll_code}</td><td>${r.fabric_type}</td><td>${r.shade_lot}</td><td>${r.length_m}</td><td>${r.remaining_m}</td><td>$${r.landed_cost_per_m.toFixed(2)}</td></tr>`
        )
        .join("");
    } else if (activeReport.category === "sewing") {
      tableHeader = "<tr><th>Line</th><th>Name</th><th>Operators</th><th>Target / hr</th><th>Actual / hr</th><th>Piece-Rate Pay</th></tr>";
      rowsHtml = sewingLines
        .map(
          (l) =>
            `<tr><td>${l.line_code}</td><td>${l.line_name}</td><td>${l.operators_count}</td><td>${l.hourly_target_pcs}</td><td>${l.hourly_actual_pcs}</td><td>$${l.piece_rate_payroll.toFixed(2)}</td></tr>`
        )
        .join("");
    } else if (activeReport.category === "finance") {
      tableHeader = "<tr><th>Order</th><th>Buyer</th><th>Style</th><th>Mode</th><th>Unit Price</th><th>Ordered Qty</th><th>Ship Date</th></tr>";
      rowsHtml = salesOrders
        .map(
          (o) =>
            `<tr><td>${o.order_code}</td><td>${o.buyer_name}</td><td>${o.style_code}</td><td>${o.pricing_mode}</td><td>$${o.unit_price.toFixed(2)}</td><td>${o.ordered_qty}</td><td>${o.ship_date}</td></tr>`
        )
        .join("");
    } else if (activeReport.category === "lean_or") {
      tableHeader = "<tr><th>Cut Plan</th><th>Style</th><th>Shade Lot</th><th>Planned Eff %</th><th>Actual Eff %</th><th>End-Bit Waste (m)</th></tr>";
      rowsHtml = cutPlans
        .map(
          (c) =>
            `<tr><td>${c.cut_plan_code}</td><td>${c.style_code}</td><td>${c.shade_lot}</td><td>${c.planned_marker_efficiency_pct}%</td><td>${c.actual_marker_efficiency_pct}%</td><td>${c.end_bit_waste_m}m</td></tr>`
        )
        .join("");
    } else {
      tableHeader = "<tr><th>Bundle</th><th>Style</th><th>Shade Lot</th><th>Cut</th><th>Grade-A</th><th>Total Cost</th><th>Grade-A $/pc</th></tr>";
      rowsHtml = bundles
        .map((b) => {
          const e = computeBundleEconomics(b);
          return `<tr>
            <td>${b.bundle_code}</td>
            <td>${b.style_code}</td>
            <td>${b.shade_lot}</td>
            <td>${b.cut_qty}</td>
            <td>${e.surviving_grade_a_qty}</td>
            <td>$${e.total_accumulated_cost.toFixed(2)}</td>
            <td>$${e.redistributed_grade_a_unit_cost.toFixed(2)}</td>
          </tr>`;
        })
        .join("");
    }

    printHtmlDocument(`
      <html dir="${isAr ? "rtl" : "ltr"}">
        <head>
          <title>${activeReport.code} - ${isAr ? activeReport.arTitle : activeReport.enTitle}</title>
          <style>
            body { font-family: system-ui, sans-serif; padding: 28px; color: #0f172a; }
            .hdr { display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #0f172a; padding-bottom:12px; margin-bottom:20px; }
            .kpi { background:#f8fafc; border:1px solid #cbd5e1; padding:12px 16px; border-radius:8px; margin-bottom:20px; display:flex; justify-content:space-between; }
            table { width:100%; border-collapse:collapse; font-size:12px; }
            th, td { border:1px solid #cbd5e1; padding:8px; text-align:start; }
            th { background:#f1f5f9; }
          </style>
        </head>
        <body>
          <div class="hdr">
            <div>
              <div style="font-size:18px;font-weight:800;">${factoryName}</div>
              <div style="font-size:12px;color:#475569;">${activeReport.code} · ${isAr ? activeReport.arTitle : activeReport.enTitle}</div>
            </div>
            ${logoHtml}
          </div>
          <div class="kpi">
            <div><strong>${isAr ? "الفترة:" : "Period:"}</strong> ${fromDate} → ${toDate}</div>
            <div><strong>${activeReport.kpiLabel}:</strong> ${activeReport.kpiValue}</div>
          </div>
          <table>
            <thead>${tableHeader}</thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </body>
      </html>
    `);
  };

  return (
      r.code.toLowerCase().includes(q) ||
      r.arTitle.toLowerCase().includes(q) ||
      r.enTitle.toLowerCase().includes(q)
    );
  });

  const activeReport = reports.find((r) => r.id === selectedId) ?? reports[0];

  const handleExportCsv = () => {
    const header = "Bundle,Order,Style,CutQty,GradeA,TotalCost,NominalUnitCost,RedistributedGradeACost\n";
    const rows = bundles
      .map((b) => {
        const e = computeBundleEconomics(b);
        return `${b.bundle_code},${b.order_code},${b.style_code},${b.cut_qty},${e.surviving_grade_a_qty},${e.total_accumulated_cost.toFixed(2)},${e.nominal_unit_cost.toFixed(2)},${e.redistributed_grade_a_unit_cost.toFixed(2)}`;
      })
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeReport.code.toLowerCase()}-garmentplanet.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintSingleReport = () => {
    let factoryName = "Garment Planet OS Factory";
    let logoHtml = "";
    try {
      const raw = localStorage.getItem("garmentplanet_factory_settings_v1");
      if (raw) {
        const s = JSON.parse(raw);
        if (s.factoryName) factoryName = s.factoryName;
        if (s.logoDataUrl) logoHtml = `<img src="${s.logoDataUrl}" style="height:44px;object-fit:contain;" />`;
      }
    } catch {
      // ignore
    }

    let tableHeader = "";
    let rowsHtml = "";

    if (activeReport.category === "materials") {
      tableHeader = "<tr><th>Roll Code</th><th>Fabric</th><th>Shade Lot</th><th>Length (m)</th><th>Remaining (m)</th><th>Cost $/m</th></tr>";
      rowsHtml = rolls
        .map(
          (r) =>
            `<tr><td>${r.roll_code}</td><td>${r.fabric_type}</td><td>${r.shade_lot}</td><td>${r.length_m}</td><td>${r.remaining_m}</td><td>$${r.landed_cost_per_m.toFixed(2)}</td></tr>`
        )
        .join("");
    } else if (activeReport.category === "sewing") {
      tableHeader = "<tr><th>Line</th><th>Name</th><th>Operators</th><th>Target / hr</th><th>Actual / hr</th><th>Piece-Rate Pay</th></tr>";
      rowsHtml = sewingLines
        .map(
          (l) =>
            `<tr><td>${l.line_code}</td><td>${l.line_name}</td><td>${l.operators_count}</td><td>${l.hourly_target_pcs}</td><td>${l.hourly_actual_pcs}</td><td>$${l.piece_rate_payroll.toFixed(2)}</td></tr>`
        )
        .join("");
    } else if (activeReport.category === "finance") {
      tableHeader = "<tr><th>Order</th><th>Buyer</th><th>Style</th><th>Mode</th><th>Unit Price</th><th>Ordered Qty</th><th>Ship Date</th></tr>";
      rowsHtml = salesOrders
        .map(
          (o) =>
            `<tr><td>${o.order_code}</td><td>${o.buyer_name}</td><td>${o.style_code}</td><td>${o.pricing_mode}</td><td>$${o.unit_price.toFixed(2)}</td><td>${o.ordered_qty}</td><td>${o.ship_date}</td></tr>`
        )
        .join("");
    } else if (activeReport.category === "lean_or") {
      tableHeader = "<tr><th>Cut Plan</th><th>Style</th><th>Shade Lot</th><th>Planned Eff %</th><th>Actual Eff %</th><th>End-Bit Waste (m)</th></tr>";
      rowsHtml = cutPlans
        .map(
          (c) =>
            `<tr><td>${c.cut_plan_code}</td><td>${c.style_code}</td><td>${c.shade_lot}</td><td>${c.planned_marker_efficiency_pct}%</td><td>${c.actual_marker_efficiency_pct}%</td><td>${c.end_bit_waste_m}m</td></tr>`
        )
        .join("");
    } else {
      tableHeader = "<tr><th>Bundle</th><th>Style</th><th>Shade Lot</th><th>Cut</th><th>Grade-A</th><th>Total Cost</th><th>Grade-A $/pc</th></tr>";
      rowsHtml = bundles
        .map((b) => {
          const e = computeBundleEconomics(b);
          return `<tr>
            <td>${b.bundle_code}</td>
            <td>${b.style_code}</td>
            <td>${b.shade_lot}</td>
            <td>${b.cut_qty}</td>
            <td>${e.surviving_grade_a_qty}</td>
            <td>$${e.total_accumulated_cost.toFixed(2)}</td>
            <td>$${e.redistributed_grade_a_unit_cost.toFixed(2)}</td>
          </tr>`;
        })
        .join("");
    }

    printHtmlDocument(`
      <html dir="${isAr ? "rtl" : "ltr"}">
        <head>
          <title>${activeReport.code} - ${isAr ? activeReport.arTitle : activeReport.enTitle}</title>
          <style>
            body { font-family: system-ui, sans-serif; padding: 28px; color: #0f172a; }
            .hdr { display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #0f172a; padding-bottom:12px; margin-bottom:20px; }
            .kpi { background:#f8fafc; border:1px solid #cbd5e1; padding:12px 16px; border-radius:8px; margin-bottom:20px; display:flex; justify-content:space-between; }
            table { width:100%; border-collapse:collapse; font-size:12px; }
            th, td { border:1px solid #cbd5e1; padding:8px; text-align:start; }
            th { background:#f1f5f9; }
          </style>
        </head>
        <body>
          <div class="hdr">
            <div>
              <div style="font-size:18px;font-weight:800;">${factoryName}</div>
              <div style="font-size:12px;color:#475569;">${activeReport.code} · ${isAr ? activeReport.arTitle : activeReport.enTitle}</div>
            </div>
            ${logoHtml}
          </div>
          <div class="kpi">
            <div><strong>${isAr ? "الفترة:" : "Period:"}</strong> ${fromDate} → ${toDate}</div>
            <div><strong>${activeReport.kpiLabel}:</strong> ${activeReport.kpiValue}</div>
          </div>
          <table>
            <thead>${tableHeader}</thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </body>
      </html>
    `);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">
            {isAr ? "مركز التقارير التنفيذية لصناع القرار (20 تقريراً)" : "Executive Decision-Maker Reporting Center (20 Reports)"}
          </h1>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            {isAr
              ? "تحليل شامل لجميع مراحل الإنتاج، الكفاءة، الهالك، والمالية مع طباعة فورية A4 وتصدير CSV."
              : "20 specialized production, QC, Lean/OR, and financial reports with instant A4 print & CSV export."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrintSingleReport}
            className="flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-bold"
            style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
          >
            <Printer className="h-3.5 w-3.5 text-amber-400" />
            {isAr ? `طباعة ${activeReport.code} فقط (A4)` : `Print ${activeReport.code} Only (A4)`}
          </button>
          <button onClick={handleExportCsv} className="btn-accent flex items-center gap-1.5 rounded-md px-3 py-2 text-xs">
            <Download className="h-3.5 w-3.5" />
            {isAr ? "تصدير CSV" : "Export CSV"}
          </button>
        </div>
      </div>

      {/* Category Filter + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { key: "all", ar: "الكل (20)", en: "All (20)" },
            { key: "materials", ar: "المخزن والقص", en: "Materials & Cut" },
            { key: "sewing", ar: "الحياكة والعمال", en: "Sewing & HR" },
            { key: "quality", ar: "الجودة والغسيل", en: "QC & Wash" },
            { key: "finance", ar: "المالية والتصدير", en: "Finance & Export" },
            { key: "lean_or", ar: "Lean & OR", en: "Lean & OR" },
          ].map((c) => (
            <button
              key={c.key}
              onClick={() => setCategory(c.key)}
              className={`rounded px-3 py-1.5 text-xs font-bold ${
                category === c.key ? "bg-amber-400 text-slate-950" : "border"
              }`}
              style={category !== c.key ? { borderColor: "var(--border-subtle)" } : undefined}
            >
              {isAr ? c.ar : c.en}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="font-mono-kpi rounded border px-2.5 py-1.5 text-xs"
            style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
          />
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>→</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="font-mono-kpi rounded border px-2.5 py-1.5 text-xs"
            style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
          />
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute start-2.5 top-2 h-3.5 w-3.5" style={{ color: "var(--text-muted)" }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isAr ? "ابحث في الـ 20 تقرير..." : "Search 20 reports..."}
              className="w-full rounded border py-1.5 pe-3 ps-8 text-xs"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            />
          </div>
        </div>
      </div>

      {/* Active Report Preview Banner */}
      <div className="card-industrial p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3" style={{ borderColor: "var(--border-subtle)" }}>
          <div className="flex items-center gap-2.5">
            <FileBarChart2 className="h-5 w-5 text-amber-400" />
            <div>
              <div className="font-mono-kpi text-xs font-bold text-amber-400">{activeReport.code}</div>
              <h2 className="text-base font-extrabold">{isAr ? activeReport.arTitle : activeReport.enTitle}</h2>
            </div>
          </div>
          <div className="rounded-lg border px-4 py-2 text-end" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}>
            <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>{activeReport.kpiLabel}</div>
            <div className="font-mono-kpi text-lg font-black text-emerald-400">{activeReport.kpiValue}</div>
          </div>
        </div>
        <p className="mt-3 text-xs" style={{ color: "var(--text-muted)" }}>
          {isAr ? activeReport.arDesc : activeReport.enDesc}
        </p>
      </div>

      {/* 20-Report Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((r) => {
          const active = r.id === activeReport.id;
          const handlePrintSingleReport = () => {
    let factoryName = "Garment Planet OS Factory";
    let logoHtml = "";
    try {
      const raw = localStorage.getItem("garmentplanet_factory_settings_v1");
      if (raw) {
        const s = JSON.parse(raw);
        if (s.factoryName) factoryName = s.factoryName;
        if (s.logoDataUrl) logoHtml = `<img src="${s.logoDataUrl}" style="height:44px;object-fit:contain;" />`;
      }
    } catch {
      // ignore
    }

    let tableHeader = "";
    let rowsHtml = "";

    if (activeReport.category === "materials") {
      tableHeader = "<tr><th>Roll Code</th><th>Fabric</th><th>Shade Lot</th><th>Length (m)</th><th>Remaining (m)</th><th>Cost $/m</th></tr>";
      rowsHtml = rolls
        .map(
          (r) =>
            `<tr><td>${r.roll_code}</td><td>${r.fabric_type}</td><td>${r.shade_lot}</td><td>${r.length_m}</td><td>${r.remaining_m}</td><td>$${r.landed_cost_per_m.toFixed(2)}</td></tr>`
        )
        .join("");
    } else if (activeReport.category === "sewing") {
      tableHeader = "<tr><th>Line</th><th>Name</th><th>Operators</th><th>Target / hr</th><th>Actual / hr</th><th>Piece-Rate Pay</th></tr>";
      rowsHtml = sewingLines
        .map(
          (l) =>
            `<tr><td>${l.line_code}</td><td>${l.line_name}</td><td>${l.operators_count}</td><td>${l.hourly_target_pcs}</td><td>${l.hourly_actual_pcs}</td><td>$${l.piece_rate_payroll.toFixed(2)}</td></tr>`
        )
        .join("");
    } else if (activeReport.category === "finance") {
      tableHeader = "<tr><th>Order</th><th>Buyer</th><th>Style</th><th>Mode</th><th>Unit Price</th><th>Ordered Qty</th><th>Ship Date</th></tr>";
      rowsHtml = salesOrders
        .map(
          (o) =>
            `<tr><td>${o.order_code}</td><td>${o.buyer_name}</td><td>${o.style_code}</td><td>${o.pricing_mode}</td><td>$${o.unit_price.toFixed(2)}</td><td>${o.ordered_qty}</td><td>${o.ship_date}</td></tr>`
        )
        .join("");
    } else if (activeReport.category === "lean_or") {
      tableHeader = "<tr><th>Cut Plan</th><th>Style</th><th>Shade Lot</th><th>Planned Eff %</th><th>Actual Eff %</th><th>End-Bit Waste (m)</th></tr>";
      rowsHtml = cutPlans
        .map(
          (c) =>
            `<tr><td>${c.cut_plan_code}</td><td>${c.style_code}</td><td>${c.shade_lot}</td><td>${c.planned_marker_efficiency_pct}%</td><td>${c.actual_marker_efficiency_pct}%</td><td>${c.end_bit_waste_m}m</td></tr>`
        )
        .join("");
    } else {
      tableHeader = "<tr><th>Bundle</th><th>Style</th><th>Shade Lot</th><th>Cut</th><th>Grade-A</th><th>Total Cost</th><th>Grade-A $/pc</th></tr>";
      rowsHtml = bundles
        .map((b) => {
          const e = computeBundleEconomics(b);
          return `<tr>
            <td>${b.bundle_code}</td>
            <td>${b.style_code}</td>
            <td>${b.shade_lot}</td>
            <td>${b.cut_qty}</td>
            <td>${e.surviving_grade_a_qty}</td>
            <td>$${e.total_accumulated_cost.toFixed(2)}</td>
            <td>$${e.redistributed_grade_a_unit_cost.toFixed(2)}</td>
          </tr>`;
        })
        .join("");
    }

    printHtmlDocument(`
      <html dir="${isAr ? "rtl" : "ltr"}">
        <head>
          <title>${activeReport.code} - ${isAr ? activeReport.arTitle : activeReport.enTitle}</title>
          <style>
            body { font-family: system-ui, sans-serif; padding: 28px; color: #0f172a; }
            .hdr { display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #0f172a; padding-bottom:12px; margin-bottom:20px; }
            .kpi { background:#f8fafc; border:1px solid #cbd5e1; padding:12px 16px; border-radius:8px; margin-bottom:20px; display:flex; justify-content:space-between; }
            table { width:100%; border-collapse:collapse; font-size:12px; }
            th, td { border:1px solid #cbd5e1; padding:8px; text-align:start; }
            th { background:#f1f5f9; }
          </style>
        </head>
        <body>
          <div class="hdr">
            <div>
              <div style="font-size:18px;font-weight:800;">${factoryName}</div>
              <div style="font-size:12px;color:#475569;">${activeReport.code} · ${isAr ? activeReport.arTitle : activeReport.enTitle}</div>
            </div>
            ${logoHtml}
          </div>
          <div class="kpi">
            <div><strong>${isAr ? "الفترة:" : "Period:"}</strong> ${fromDate} → ${toDate}</div>
            <div><strong>${activeReport.kpiLabel}:</strong> ${activeReport.kpiValue}</div>
          </div>
          <table>
            <thead>${tableHeader}</thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </body>
      </html>
    `);
  };

  return (
            <button
              key={r.id}
              onClick={() => setSelectedId(r.id)}
              className="card-industrial p-4 text-start transition-[background-color,border-color,transform] duration-150 active:scale-[0.99]"
              style={{
                borderColor: active ? "var(--viz-active)" : "var(--border-subtle)",
                backgroundColor: active ? "var(--warning-soft)" : "var(--bg-surface)",
              }}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-kpi text-[11px] font-bold text-amber-400">{r.code}</span>
                <span className="font-mono-kpi text-[11px] font-bold text-emerald-400">{r.kpiValue}</span>
              </div>
              <div className="mt-1.5 text-xs font-extrabold leading-snug">
                {isAr ? r.arTitle : r.enTitle}
              </div>
              <div className="mt-1 line-clamp-2 text-[11px]" style={{ color: "var(--text-muted)" }}>
                {isAr ? r.arDesc : r.enDesc}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
