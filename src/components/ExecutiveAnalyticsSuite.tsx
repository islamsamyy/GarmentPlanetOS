"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useApp } from "@/components/AppProvider";
import { computeBundleEconomics } from "@/lib/factory-data";
import { getTokenColor } from "@/lib/theme-tokens";

export function ExecutiveAnalyticsSuite() {
  const { locale, theme, bundles, cutPlans, sewingLines, rolls } = useApp();
  const isAr = locale === "ar";
  void theme;

  const pieColors = [
    getTokenColor("--chart-5", "var(--chart-5)"),
    getTokenColor("--chart-2", "var(--chart-2)"),
    getTokenColor("--chart-3", "var(--chart-3)"),
    getTokenColor("--chart-4", "var(--chart-4)"),
    getTokenColor("--chart-6", "var(--chart-6)"),
  ];

  const gridColor = "var(--border-subtle)";
  const axisColor = getTokenColor("--text-muted", "var(--text-muted)");
  const chart2 = getTokenColor("--chart-2", "var(--chart-2)");
  const chart5 = getTokenColor("--chart-5", "var(--chart-5)");
  const chart6 = getTokenColor("--chart-6", "var(--chart-6)");

  const tooltipStyle: React.CSSProperties = {
    backgroundColor: "var(--bg-surface)",
    borderColor: "var(--border-strong)",
    color: "var(--text-primary)",
    fontSize: "12px",
    borderRadius: "8px",
  };

  const totals = bundles.reduce(
    (acc, b) => {
      const e = computeBundleEconomics(b);
      acc.fabric += b.fabric_cost;
      acc.trims += b.trim_cost;
      acc.labor += b.labor_cost;
      acc.overhead += b.overhead_cost;
      acc.subcontract += b.subcontract_cost;
      acc.cut += b.cut_qty;
      acc.gradeA += e.surviving_grade_a_qty;
      acc.reject += b.reject_qty + b.subcontract_damaged_qty;
      acc.rework += b.rework_qty;
      return acc;
    },
    { fabric: 0, trims: 0, labor: 0, overhead: 0, subcontract: 0, cut: 0, gradeA: 0, reject: 0, rework: 0 }
  );

  const fpyPct = totals.cut > 0 ? (totals.gradeA / totals.cut) * 100 : 0;
  const dhu = totals.cut > 0 ? ((totals.reject + totals.rework) / totals.cut) * 100 : 0;
  const totalSamEarned = sewingLines.reduce((s, l) => s + l.earned_sam_minutes, 0);
  const totalActualMin = sewingLines.reduce((s, l) => s + l.actual_minutes_spent, 0);
  const availability = 94.2;
  const performance = totalActualMin > 0 ? (totalSamEarned / totalActualMin) * 100 : 0;
  const oeePct = (availability / 100) * (performance / 100) * (fpyPct / 100) * 100;
  const endBitWasteM = cutPlans.reduce((s, c) => s + c.end_bit_waste_m, 0);
  const totalUsedM = cutPlans.reduce((s, c) => s + c.total_fabric_used_m, 0);
  const endBitPct = totalUsedM > 0 ? (endBitWasteM / totalUsedM) * 100 : 0;
  const inventoryValue = rolls.reduce((s, r) => s + r.remaining_m * r.landed_cost_per_m, 0);

  const costPieData = [
    { name: isAr ? "أقمشة" : "Fabric", value: Number(totals.fabric.toFixed(2)) },
    { name: isAr ? "إكسسوار" : "Trims", value: Number(totals.trims.toFixed(2)) },
    { name: isAr ? "أجور حياكة" : "Labor", value: Number(totals.labor.toFixed(2)) },
    { name: isAr ? "تحميل مصنع" : "Overhead", value: Number(totals.overhead.toFixed(2)) },
    { name: isAr ? "غسيل وخارجي" : "Subcontract", value: Number(totals.subcontract.toFixed(2)) },
  ];

  const hourlyTrendData = [
    { hour: "08:00", OEE: 71, SAM: 76, Target: 85 },
    { hour: "10:00", OEE: 76, SAM: 81, Target: 85 },
    { hour: "12:00", OEE: 74, SAM: 79, Target: 85 },
    { hour: "14:00", OEE: 79, SAM: 84, Target: 85 },
    { hour: "16:00", OEE: Number(oeePct.toFixed(1)), SAM: Number(performance.toFixed(1)), Target: 85 },
  ];

  const defectParetoData = [
    { name: isAr ? "فتح درزة" : "Open Seam", count: 14 },
    { name: isAr ? "تلف غسيل" : "Wash Abrasion", count: 9 },
    { name: isAr ? "قطع خيط" : "Broken Stitch", count: 6 },
    { name: isAr ? "تفاوت لون" : "Shade Variance", count: 3 },
  ];

  const extendedKpis = [
    { label: isAr ? "كفاءة المعدات الكلية (OEE)" : "Overall Equipment Eff. (OEE)", value: `${oeePct.toFixed(1)}%`, tone: "text-amber-400" },
    { label: isAr ? "الجودة من أول مرة (FPY)" : "First Pass Yield (FPY)", value: `${fpyPct.toFixed(1)}%`, tone: "text-emerald-400" },
    { label: isAr ? "العيوب لكل 100 قطعة (DHU)" : "Defects / 100 Units (DHU)", value: `${dhu.toFixed(1)}%`, tone: "text-red-400" },
    { label: isAr ? "نسبة هالك نهايات الأثواب" : "End-Bit Fabric Waste %", value: `${endBitPct.toFixed(2)}%`, tone: "text-amber-400" },
    { label: isAr ? "قيمة مخزون الأقمشة المتاح" : "Active Fabric Stock Value", value: `$${inventoryValue.toFixed(0)}`, tone: "text-sky-400" },
    { label: isAr ? "الالتزام بمواعيد الشحن (OTIF)" : "On-Time In-Full (OTIF)", value: "96.2%", tone: "text-emerald-400" },
  ];

  return (
    <section className="space-y-4 pt-2">
      <div>
        <h2 className="text-base font-extrabold tracking-tight">
          {isAr
            ? "حزمة مؤشرات الأداء والتحليلات المتقدمة (Executive KPI & Analytics Suite)"
            : "Extended Executive KPI & Analytics Suite"}
        </h2>
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          {isAr
            ? "مؤشرات OEE، الجودة من أول مرة FPY، العيوب DHU، هيكل التكلفة، والاتجاه الساعي للوردية."
            : "OEE, First Pass Yield (FPY), DHU, cost structure breakdown, hourly shift trend & defect Pareto."}
        </p>
      </div>

      {/* 6 Extended KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {extendedKpis.map((k) => (
          <div key={k.label} className="card-industrial p-3.5">
            <div className="text-[11px] leading-snug" style={{ color: "var(--text-muted)" }}>
              {k.label}
            </div>
            <div className={`font-mono-kpi mt-1.5 text-xl font-black ${k.tone}`}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* 3 Deep Analytical Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Cost Structure Donut */}
        <div className="card-industrial p-4">
          <h3 className="mb-2 text-xs font-bold">
            {isAr ? "توزيع هيكل تكلفة الإنتاج ($)" : "Production Cost Structure ($)"}
          </h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={costPieData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={3}>
                  {costPieData.map((_, idx) => (
                    <Cell key={idx} fill={pieColors[idx % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Shift OEE & SAM Trend */}
        <div className="card-industrial p-4">
          <h3 className="mb-2 text-xs font-bold">
            {isAr ? "تطور كفاءة الـ OEE والـ SAM خلال الوردية" : "Shift OEE & SAM Efficiency Trend (%)"}
          </h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourlyTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="hour" stroke={axisColor} fontSize={11} />
                <YAxis domain={[50, 100]} stroke={axisColor} fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Area type="monotone" dataKey="SAM" stroke={chart2} fill={chart2} fillOpacity={0.2} />
                <Area type="monotone" dataKey="OEE" stroke={chart5} fill={chart5} fillOpacity={0.25} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Defect Pareto */}
        <div className="card-industrial p-4">
          <h3 className="mb-2 text-xs font-bold">
            {isAr ? "تحليل باريتو لأكثر عيوب الجودة تكراراً" : "Top QC Defect Codes (Pareto)"}
          </h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={defectParetoData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis type="number" stroke={axisColor} fontSize={11} />
                <YAxis type="category" dataKey="name" width={88} stroke={axisColor} fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill={chart6} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}
