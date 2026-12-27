"use client";

import React from "react";
import Link from "next/link";
import * as Switch from "@radix-ui/react-switch";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  ClipboardCheck,
  Cpu,
  Layers,
  QrCode,
  Scissors,
  Truck,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { getTokenColor } from "@/lib/theme-tokens";
import { ExecutiveAnalyticsSuite } from "@/components/ExecutiveAnalyticsSuite";
import {
  KpiCard,
  PageHeader,
  StatusBadge,
  Tone,
} from "@/components/ui/primitives";
import {
  computeBundleEconomics,
  defectBreakdown,
  factoryAlerts,
  hourlyProductionTrend,
  weeklyThroughput,
} from "@/lib/factory-data";

export default function CommandCenterPage() {
  const {
    t,
    locale,
    theme,
    rolls,
    cutPlans,
    bundles,
    sewingLines,
    subcontractOrders,
    cartons,
    salesOrders,
    operations,
    config,
    toggleStation,
  } = useApp();

  const isAr = locale === "ar";
  void theme;
  const gridColor = "var(--border-subtle)";
  const axisColor = getTokenColor("--text-muted", "var(--text-muted)");
  const baselineColor = getTokenColor("--viz-baseline", "var(--viz-baseline)");
  const accentColor = getTokenColor("--chart-1", "var(--chart-1)");
  const infoColor = getTokenColor("--chart-2", "var(--chart-2)");
  const tooltipStyle: React.CSSProperties = {
    backgroundColor: "var(--bg-surface)",
    borderColor: "var(--border-strong)",
    color: "var(--text-primary)",
    borderRadius: "8px",
    fontSize: "12px",
    boxShadow: "var(--shadow-overlay)",
  };

  // --- Computed live KPIs ---
  const avgMarkerEff =
    cutPlans.reduce((acc, cp) => acc + cp.actual_marker_efficiency_pct, 0) /
    Math.max(cutPlans.length, 1);

  const totalEarnedSam = sewingLines.reduce((acc, l) => acc + l.earned_sam_minutes, 0);
  const totalActualMin = sewingLines.reduce((acc, l) => acc + l.actual_minutes_spent, 0);
  const plantSamEff = totalActualMin > 0 ? (totalEarnedSam / totalActualMin) * 100 : 0;

  const totalHourlyTarget = sewingLines.reduce((acc, l) => acc + l.hourly_target_pcs, 0);
  const totalHourlyActual = sewingLines.reduce((acc, l) => acc + l.hourly_actual_pcs, 0);
  const totalPayroll = sewingLines.reduce((acc, l) => acc + l.piece_rate_payroll, 0);

  const totalCutPcs = bundles.reduce((acc, b) => acc + b.cut_qty, 0);
  const totalGradeAPcs = bundles.reduce((acc, b) => acc + b.grade_a_pass_qty, 0);
  const fpyPct = totalCutPcs > 0 ? (totalGradeAPcs / totalCutPcs) * 100 : 0;

  const bundleEcons = bundles.map((b) => ({ bundle: b, econ: computeBundleEconomics(b) }));
  const avgRejectUplift =
    bundleEcons.reduce((acc, x) => acc + x.econ.uplift_pct, 0) / Math.max(bundleEcons.length, 1);

  const orderMargins = salesOrders.map((order) => {
    const orderBundles = bundleEcons.filter((x) => x.bundle.order_code === order.order_code);
    const gradeA = orderBundles.reduce((s, x) => s + x.econ.surviving_grade_a_qty, 0);
    const totalCost = orderBundles.reduce((s, x) => s + x.econ.total_accumulated_cost, 0);
    const revenue = gradeA * order.unit_price;
    const profit = revenue - totalCost;
    const marginPct = revenue > 0 ? (profit / revenue) * 100 : 0;
    return { order, gradeA, totalCost, revenue, profit, marginPct };
  });

  const avgMargin =
    orderMargins.reduce((acc, o) => acc + o.marginPct, 0) / Math.max(orderMargins.length, 1);

  const totalDefects = defectBreakdown.reduce((a, d) => a + d.count, 0);
  const maxDefect = Math.max(...defectBreakdown.map((d) => d.count), 1);

  const weeklyChartData = weeklyThroughput.map((w) => ({
    ...w,
    day: isAr ? w.dayAr : w.dayEn,
  }));

  const pipelineStations = [
    {
      code: "01",
      href: "/dashboard/fabric-yard",
      title: isAr ? "مخزن الأقمشة" : "Fabric Yard",
      count: rolls.length,
      unit: isAr ? "رول" : "rolls",
      icon: Layers,
    },
    {
      code: "02",
      href: "/dashboard/cutting",
      title: isAr ? "القص والماركر" : "Cutting Room",
      count: bundles.filter((b) => b.current_station <= 2).length,
      unit: t.common.bundles,
      icon: Scissors,
    },
    {
      code: "03",
      href: "/dashboard/sewing-lines",
      title: isAr ? "خطوط الحياكة" : "Sewing Lines",
      count: bundles.filter((b) => b.current_station === 3).length,
      unit: t.common.bundles,
      icon: Cpu,
    },
    {
      code: "04",
      href: "/dashboard/subcontracting",
      title: isAr ? "الغسيل والتشطيب" : "Wash & Sub.",
      count: subcontractOrders.length,
      unit: isAr ? "عملية" : "jobs",
      icon: Truck,
    },
    {
      code: "05",
      href: "/dashboard/quality",
      title: isAr ? "الجودة و AQL" : "Quality / AQL",
      count: bundles.filter((b) => b.current_station === 5).length,
      unit: t.common.bundles,
      icon: ClipboardCheck,
    },
    {
      code: "06",
      href: "/dashboard/packing",
      title: isAr ? "التعبئة والشحن" : "Packing & Ship",
      count: cartons.length,
      unit: isAr ? "كرتونة" : "cartons",
      icon: Box,
    },
  ];

  const stationToggles: {
    key: keyof Omit<typeof config, "overhead_rate_per_sam">;
    code: string;
    label: string;
  }[] = [
    { key: "enable_station_01_fabric_yard", code: "01", label: isAr ? "مخزن الأقمشة والإكسسوار" : "Fabric & Trim Yard" },
    { key: "enable_station_02_cutting", code: "02", label: isAr ? "القص وتوليد الباندلات" : "Cutting & Bundles" },
    { key: "enable_station_03_sewing", code: "03", label: isAr ? "خطوط الحياكة و QR" : "Sewing & Terminal" },
    { key: "enable_station_04_subcontracting", code: "04", label: isAr ? "الغسيل والتصنيع الخارجي" : "Subcontract & Wash" },
    { key: "enable_station_05_quality", code: "05", label: isAr ? "الجودة وفحص AQL" : "QC & AQL" },
    { key: "enable_station_06_packing", code: "06", label: isAr ? "التعبئة وأوامر التصدير" : "Packing & Margin" },
  ];

  const orderStatusMeta = (status: "in_production" | "packed" | "shipped"): { label: string; tone: Tone } => {
    if (status === "shipped") return { label: isAr ? "تم الشحن" : "Shipped", tone: "success" };
    if (status === "packed") return { label: isAr ? "تم التعبئة" : "Packed", tone: "info" };
    return { label: isAr ? "تحت التشغيل" : "In Production", tone: "accent" };
  };

  const opToneDot: Record<string, string> = {
    success: "var(--success)",
    warning: "var(--accent)",
    danger: "var(--danger)",
    info: "var(--info)",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title={t.dashboard.heroTitle}
        description={t.dashboard.heroSub}
        actions={
          <>
            <Link
              href="/dashboard/quality"
              className="btn-secondary inline-flex h-9 items-center gap-2 px-3.5 text-xs"
            >
              <ClipboardCheck className="h-4 w-4" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
              {isAr ? "فحص جودة AQL" : "Log AQL Check"}
            </Link>
            <Link
              href="/dashboard/cutting"
              className="btn-secondary inline-flex h-9 items-center gap-2 px-3.5 text-xs"
            >
              <Scissors className="h-4 w-4" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
              {isAr ? "خطة قص جديدة" : "New Cut Plan"}
            </Link>
            <Link
              href="/dashboard/floor-terminal"
              className="btn-accent inline-flex h-9 items-center gap-2 px-3.5 text-xs"
            >
              <QrCode className="h-4 w-4" aria-hidden="true" />
              {isAr ? "شاشة مسح QR" : "Floor QR Terminal"}
            </Link>
          </>
        }
      />

      {/* 6-KPI Strip — pure figures, one quiet format */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 2xl:grid-cols-6">
        <KpiCard
          label={t.kpi.dailyOutput}
          value={totalHourlyActual}
          suffix={`/ ${totalHourlyTarget} ${isAr ? "قطعة" : "pcs"}`}
          meta={
            <>
              <bdi dir="ltr">{((totalHourlyActual / Math.max(totalHourlyTarget, 1)) * 100).toFixed(1)}%</bdi>{" "}
              {isAr ? "من مستهدف الساعة (5 خطوط)" : "of hourly target (5 lines)"}
            </>
          }
        />
        <KpiCard
          label={t.kpi.samEfficiency}
          value={`${plantSamEff.toFixed(1)}%`}
          meta={
            <>
              {isAr ? "أجور القطعة" : "Payroll"}{" "}
              <span className="font-mono-kpi">
                <bdi dir="ltr">${totalPayroll.toFixed(0)}</bdi>
              </span>
            </>
          }
        />
        <KpiCard
          label={t.kpi.markerEfficiency}
          value={`${avgMarkerEff.toFixed(1)}%`}
          meta={
            <>
              {isAr ? "المستهدف" : "Target"}{" "}
              <span className="font-mono-kpi">
                <bdi dir="ltr">≥ 85.0%</bdi>
              </span>
            </>
          }
        />
        <KpiCard
          label={t.kpi.firstPassYield}
          value={`${fpyPct.toFixed(1)}%`}
          tone="success"
          meta={
            <span className="font-mono-kpi">
              <bdi dir="ltr">
                {totalGradeAPcs} / {totalCutPcs}
              </bdi>{" "}
              {t.common.pcs}
            </span>
          }
        />
        <KpiCard
          label={t.kpi.rejectRedistribution}
          value={`+${avgRejectUplift.toFixed(2)}%`}
          tone="neutral"
          meta={isAr ? "تحميل تكلفة المرفوض على الدرجة الأولى" : "Reject cost uplift on Grade-A pcs"}
        />
        <KpiCard
          label={t.kpi.trueGrossMargin}
          value={`${avgMargin.toFixed(1)}%`}
          tone="success"
          meta={
            <>
              <bdi dir="ltr">{salesOrders.length}</bdi> {isAr ? "أوامر تصدير نشطة" : "active orders"}
            </>
          }
        />
      </div>

      {/* 6-Station Production Pipeline */}
      <section className="card-industrial p-4 lg:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold">{t.dashboard.pipelineTitle}</h2>
            <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
              {t.dashboard.pipelineSub}
            </p>
          </div>
          <StatusBadge tone="neutral">
            {isAr ? "6 محطات متصلة" : "6 connected stations"}
          </StatusBadge>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {pipelineStations.map((st) => {
            const Icon = st.icon;
            return (
              <Link
                key={st.code}
                href={st.href}
                className="group flex flex-col justify-between rounded-lg border p-3.5 transition-[background-color,border-color,transform] duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] active:scale-[0.99]"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--bg-elevated)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="font-mono-kpi text-[11px] font-medium"
                    style={{ color: "var(--accent-ink)" }}
                  >
                    <bdi dir="ltr">{st.code}</bdi>
                  </span>
                  <ArrowUpRight
                    className="icon-directional h-3.5 w-3.5 opacity-40 transition-opacity duration-150 group-hover:opacity-100"
                    style={{ color: "var(--text-secondary)" }}
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <Icon className="h-4 w-4 shrink-0" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
                  <span className="truncate text-xs font-medium">{st.title}</span>
                </div>
                <div className="font-mono-kpi mt-2 text-lg font-semibold leading-none">
                  <bdi dir="ltr">{st.count}</bdi>{" "}
                  <span className="text-[11px] font-normal" style={{ color: "var(--text-muted)" }}>
                    {st.unit}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Primary Chart (2/3) + Ranked Defect Breakdown (1/3) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <section className="card-industrial p-4 lg:col-span-2 lg:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">{t.dashboard.hourlyChartTitle}</h2>
              <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
                {t.dashboard.hourlyChartSub}
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11px]" style={{ color: "var(--text-muted)" }}>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: "var(--viz-baseline)" }} />
                {isAr ? "المستهدف" : "Target"}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: "var(--chart-1)" }} />
                {isAr ? "الفعلي" : "Actual"}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--chart-2)" }} />
                {isAr ? "كفاءة SAM %" : "SAM Eff %"}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2" dir="ltr">
            <div className="h-64 w-full">
              <div className="mb-1 text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
                {isAr ? "الإنتاج بالساعة (قطعة)" : "Hourly Output (pcs)"}
              </div>
              <ResponsiveContainer width="100%" height="90%">
                <BarChart data={hourlyProductionTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="hour" stroke={axisColor} fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke={axisColor} fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar
                    dataKey="target"
                    name={isAr ? "المستهدف" : "Target"}
                    fill={baselineColor}
                    radius={[4, 4, 0, 0]}
                    barSize={14}
                  />
                  <Bar
                    dataKey="actual"
                    name={isAr ? "الإنتاج الفعلي" : "Actual"}
                    fill={accentColor}
                    radius={[4, 4, 0, 0]}
                    barSize={14}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="h-64 w-full">
              <div className="mb-1 text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
                {isAr ? "كفاءة SAM بالساعة (%)" : "Hourly SAM Efficiency (%)"}
              </div>
              <ResponsiveContainer width="100%" height="90%">
                <AreaChart data={hourlyProductionTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="hour" stroke={axisColor} fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis domain={[60, 100]} stroke={axisColor} fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area
                    type="monotone"
                    dataKey="efficiency"
                    name={isAr ? "كفاءة SAM %" : "SAM Eff %"}
                    stroke={infoColor}
                    fill={infoColor}
                    fillOpacity={0.18}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Ranked defect list — faster to scan than a multi-color donut */}
        <section className="card-industrial flex flex-col p-4 lg:p-5">
          <div className="mb-4 flex items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">{t.dashboard.defectChartTitle}</h2>
              <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
                {t.dashboard.defectChartSub}
              </p>
            </div>
            <div className="font-mono-kpi text-end">
              <div className="text-lg font-semibold leading-none">
                <bdi dir="ltr">{totalDefects}</bdi>
              </div>
              <div className="mt-1 text-[10px]" style={{ color: "var(--text-muted)" }}>
                {isAr ? "عيب" : "defects"}
              </div>
            </div>
          </div>

          <div className="flex-1 space-y-3.5">
            {defectBreakdown.map((d, idx) => {
              const barPct = (d.count / maxDefect) * 100;
              return (
                <div key={d.code} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-medium" style={{ color: "var(--text-secondary)" }}>
                      {isAr ? d.labelAr : d.labelEn}
                    </span>
                    <span className="font-mono-kpi shrink-0 text-[11px]" style={{ color: "var(--text-muted)" }}>
                      <bdi dir="ltr">
                        {d.count} ({d.pct}%)
                      </bdi>
                    </span>
                  </div>
                  <div
                    className="h-1.5 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: "var(--bg-elevated)" }}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${barPct}%`,
                        backgroundColor: idx === 0 ? "var(--danger)" : idx === 1 ? "var(--accent)" : "var(--text-muted)",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Weekly Throughput + Alerts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <section className="card-industrial p-4 lg:col-span-2 lg:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">{t.dashboard.weeklyChartTitle}</h2>
              <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
                {t.dashboard.weeklyChartSub}
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11px]" style={{ color: "var(--text-muted)" }}>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--text-muted)" }} />
                {isAr ? "إجمالي الإنتاج" : "Total Output"}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--success)" }} />
                {isAr ? "درجة أولى" : "Grade-A Pass"}
              </span>
            </div>
          </div>
          <div className="h-60 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyChartData}>
                <defs>
                  <linearGradient id="gradGradeA" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={accentColor} stopOpacity={0.22} />
                    <stop offset="95%" stopColor={accentColor} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="day" stroke={axisColor} fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke={axisColor} fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="output"
                  name={isAr ? "إجمالي الإنتاج" : "Total Output"}
                  stroke={axisColor}
                  strokeWidth={1.75}
                  fill="transparent"
                />
                <Area
                  type="monotone"
                  dataKey="gradeA"
                  name={isAr ? "درجة أولى سليم" : "Grade-A Pass"}
                  stroke={accentColor}
                  strokeWidth={2}
                  fill="url(#gradGradeA)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card-industrial p-4 lg:p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold">{t.dashboard.alertsTitle}</h2>
            <StatusBadge tone="danger">
              <bdi dir="ltr">{factoryAlerts.length}</bdi>
            </StatusBadge>
          </div>
          <div className="space-y-2.5">
            {factoryAlerts.map((alt) => {
              const isCrit = alt.severity === "critical";
              return (
                <div
                  key={alt.id}
                  className="rounded-lg border p-3"
                  style={{
                    borderColor: isCrit ? "var(--danger-border)" : "var(--accent-border)",
                    backgroundColor: isCrit ? "var(--danger-soft)" : "var(--accent-soft)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono-kpi text-[10px] font-medium"
                      style={{ color: isCrit ? "var(--danger-ink)" : "var(--accent-ink)" }}
                    >
                      <bdi dir="ltr">ST-{alt.station}</bdi>
                    </span>
                    <span
                      className="font-mono-kpi text-xs font-semibold"
                      style={{ color: isCrit ? "var(--danger-ink)" : "var(--accent-ink)" }}
                    >
                      <bdi dir="ltr">{alt.metric}</bdi>
                    </span>
                  </div>
                  <div className="mt-1.5 text-xs font-medium" style={{ color: "var(--text-primary)" }}>
                    {isAr ? alt.titleAr : alt.titleEn}
                  </div>
                  <div className="mt-0.5 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {isAr ? alt.descAr : alt.descEn}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Sewing Line Balance Matrix */}
      <section className="card-industrial p-4 lg:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold">{t.dashboard.linesTitle}</h2>
            <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
              {t.dashboard.linesSub}
            </p>
          </div>
          <Link
            href="/dashboard/sewing-lines"
            className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
            style={{ color: "var(--accent-ink)" }}
          >
            {t.common.viewAll}
            <ArrowRight className="icon-directional h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
          {sewingLines.map((line) => {
            const eff = (line.earned_sam_minutes / Math.max(line.actual_minutes_spent, 1)) * 100;
            const pctTarget = Math.min(
              100,
              (line.hourly_actual_pcs / Math.max(line.hourly_target_pcs, 1)) * 100
            );
            const barColor =
              line.status === "optimal"
                ? "var(--success)"
                : line.status === "warning"
                ? "var(--accent)"
                : "var(--danger)";
            const inkColor =
              line.status === "optimal"
                ? "var(--success-ink)"
                : line.status === "warning"
                ? "var(--accent-ink)"
                : "var(--danger-ink)";
            return (
              <div
                key={line.line_code}
                className="rounded-lg border p-3.5"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--bg-elevated)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-kpi text-[11px] font-medium" style={{ color: inkColor }}>
                    <bdi dir="ltr">{line.line_code}</bdi>
                  </span>
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: barColor }} />
                </div>
                <div className="mt-1 truncate text-xs font-medium">{line.line_name}</div>
                <div className="mt-3 flex items-baseline justify-between">
                  <span className="font-mono-kpi text-lg font-semibold leading-none">
                    <bdi dir="ltr">
                      {line.hourly_actual_pcs}
                      <span className="text-[11px] font-normal" style={{ color: "var(--text-muted)" }}>
                        /{line.hourly_target_pcs}
                      </span>
                    </bdi>
                  </span>
                  <span className="font-mono-kpi text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
                    <bdi dir="ltr">{eff.toFixed(1)}%</bdi>
                  </span>
                </div>
                <div
                  className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: "var(--bg-surface)" }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${pctTarget}%`, backgroundColor: barColor }}
                  />
                </div>
                <div className="mt-2 truncate text-[11px]" style={{ color: "var(--text-muted)" }}>
                  {isAr ? "الاختناق:" : "Bottleneck:"} {line.bottleneck_op}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Live Operations Feed + Module Config */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <section className="card-industrial p-4 lg:col-span-2 lg:p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold">{t.dashboard.feedTitle}</h2>
              <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
                {t.dashboard.feedSub}
              </p>
            </div>
            <span className="font-mono-kpi text-[11px]" style={{ color: "var(--text-muted)" }}>
              <bdi dir="ltr">{operations.length}</bdi> {isAr ? "حركة" : "events"}
            </span>
          </div>

          <div className="divide-y" style={{ borderColor: "var(--border-subtle)" }}>
            {operations.slice(0, 7).map((op) => {
              const dot = opToneDot[op.tone] ?? "var(--info)";
              return (
                <div key={op.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      className="font-mono-kpi mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-[11px] font-medium"
                      style={{
                        backgroundColor: "var(--bg-elevated)",
                        borderColor: "var(--border-subtle)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      0{op.station}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-medium">{isAr ? op.titleAr : op.titleEn}</span>
                        <span
                          className="font-mono-kpi rounded px-1.5 py-0.5 text-[10px]"
                          style={{ backgroundColor: "var(--bg-elevated)", color: "var(--text-muted)" }}
                        >
                          <bdi dir="ltr">{op.refCode}</bdi>
                        </span>
                      </div>
                      <div className="mt-0.5 text-[11px]" style={{ color: "var(--text-muted)" }}>
                        {isAr ? op.detailAr : op.detailEn}
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 text-end">
                    <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {isAr ? op.timeAgoAr : op.timeAgoEn}
                    </div>
                    <div className="mt-0.5 flex items-center justify-end gap-1.5 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: dot }} />
                      <span>{op.actor}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card-industrial p-4 lg:p-5">
          <div className="mb-1">
            <h2 className="text-sm font-semibold">{t.dashboard.configTitle}</h2>
          </div>
          <p className="mb-4 text-xs" style={{ color: "var(--text-muted)" }}>
            {t.dashboard.configSub}
          </p>
          <div className="space-y-2">
            {stationToggles.map((st) => {
              const checked = config[st.key];
              return (
                <div
                  key={st.key}
                  className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5"
                  style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
                >
                  <div className="flex min-w-0 items-center gap-2 text-xs">
                    <span className="font-mono-kpi text-[10px]" style={{ color: "var(--text-muted)" }}>
                      {st.code}
                    </span>
                    <span className="truncate font-medium">{st.label}</span>
                  </div>
                  <Switch.Root
                    checked={checked}
                    onCheckedChange={() => toggleStation(st.key)}
                    aria-label={st.label}
                    className="relative h-5 w-9 shrink-0 cursor-pointer rounded-full border transition-colors"
                    style={{
                      backgroundColor: checked ? "var(--accent)" : "var(--bg-surface)",
                      borderColor: checked ? "var(--accent)" : "var(--border-strong)",
                    }}
                  >
                    <Switch.Thumb
                      className="block h-3.5 w-3.5 rounded-full transition-transform data-[state=checked]:translate-x-[17px] rtl:data-[state=checked]:-translate-x-[17px] data-[state=unchecked]:translate-x-[2px] rtl:data-[state=unchecked]:-translate-x-[2px]"
                      style={{ backgroundColor: checked ? "var(--accent-contrast)" : "var(--text-muted)" }}
                    />
                  </Switch.Root>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Export Orders & True Margin Table */}
      <section className="card-industrial overflow-hidden">
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-4"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div>
            <h2 className="text-sm font-semibold">{t.dashboard.ordersTitle}</h2>
            <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
              {t.dashboard.ordersSub}
            </p>
          </div>
          <Link
            href="/dashboard/orders"
            className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
            style={{ color: "var(--accent-ink)" }}
          >
            {t.common.viewAll}
            <ArrowRight className="icon-directional h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="table-industrial">
            <thead>
              <tr>
                <th className="text-start">{isAr ? "الأمر" : "Order"}</th>
                <th className="text-start">{isAr ? "العميل والموديل" : "Buyer & Style"}</th>
                <th className="text-start">{isAr ? "التسعير" : "Mode"}</th>
                <th className="text-start">{t.common.status}</th>
                <th className="text-end">{isAr ? "درجة أولى" : "Grade-A"}</th>
                <th className="text-end">{isAr ? "التكلفة" : "Total Cost"}</th>
                <th className="text-end">{isAr ? "الإيراد" : "Revenue"}</th>
                <th className="text-end">{isAr ? "الهامش الحقيقي" : "True Margin %"}</th>
              </tr>
            </thead>
            <tbody>
              {orderMargins.map(({ order, gradeA, totalCost, revenue, marginPct }) => {
                const st = orderStatusMeta(order.status);
                return (
                  <tr key={order.order_code}>
                    <td className="font-mono-kpi font-medium">
                      <bdi dir="ltr">{order.order_code}</bdi>
                    </td>
                    <td>
                      <div className="font-medium">{order.buyer_name}</div>
                      <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                        <bdi>{order.style_code} · {order.style_name}</bdi>
                      </div>
                    </td>
                    <td>
                      <StatusBadge tone="accent">
                        <span className="font-mono-kpi">
                          <bdi dir="ltr">
                            {order.pricing_mode} ${order.unit_price.toFixed(2)}
                          </bdi>
                        </span>
                      </StatusBadge>
                    </td>
                    <td>
                      <StatusBadge tone={st.tone}>{st.label}</StatusBadge>
                    </td>
                    <td className="font-mono-kpi text-end">
                      <bdi dir="ltr">
                        {gradeA} / {order.ordered_qty}
                      </bdi>
                    </td>
                    <td className="font-mono-kpi text-end">
                      <bdi dir="ltr">${totalCost.toFixed(2)}</bdi>
                    </td>
                    <td className="font-mono-kpi text-end">
                      <bdi dir="ltr">${revenue.toFixed(2)}</bdi>
                    </td>
                    <td
                      className="font-mono-kpi text-end font-semibold"
                      style={{ color: marginPct >= 0 ? "var(--success-ink)" : "var(--danger-ink)" }}
                    >
                      <bdi dir="ltr">{marginPct.toFixed(1)}%</bdi>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <ExecutiveAnalyticsSuite />
    </div>
  );
}
