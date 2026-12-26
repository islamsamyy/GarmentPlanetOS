"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import { useApp } from "@/components/AppProvider";
import { getTokenColor } from "@/lib/theme-tokens";
import {
  CutPlan,
  FabricRoll,
  ProductionBundle,
  SalesOrder,
  SewingLineMetric,
  SubcontractOrder,
  computeBundleEconomics,
} from "@/lib/factory-data";

function useChartTheme() {
  const { theme } = useApp();
  void theme;
  return {
    grid: "var(--border-subtle)",
    axis: getTokenColor("--text-muted", "var(--text-muted)"),
    neutral: getTokenColor("--viz-baseline", "var(--viz-baseline)"),
    emerald: getTokenColor("--chart-1", "var(--chart-1)"),
    danger: getTokenColor("--chart-6", "var(--chart-6)"),
    warning: getTokenColor("--chart-5", "var(--chart-5)"),
    info: getTokenColor("--chart-2", "var(--chart-2)"),
    tooltipStyle: {
      backgroundColor: "var(--bg-surface)",
      borderColor: "var(--border-strong)",
      color: "var(--text-primary)",
      borderRadius: "8px",
      fontSize: "12px",
      boxShadow: "var(--shadow-overlay)",
    } as React.CSSProperties,
  };
}

export function FabricYardChart({ rolls }: { rolls: FabricRoll[] }) {
  const c = useChartTheme();
  const data = rolls.map((r) => ({
    name: r.shade_lot,
    Remaining: Number(r.remaining_m.toFixed(1)),
    Consumed: Number(Math.max(r.length_m - r.remaining_m, 0).toFixed(1)),
  }));

  return (
    <div className="card-industrial p-4 lg:p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Shade lot inventory utilization (m)</h2>
        <span className="font-mono-kpi text-[11px]" style={{ color: "var(--text-muted)" }}>
          Remaining vs. consumed
        </span>
      </div>
      <div className="h-56 w-full" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke={c.grid} vertical={false} />
            <XAxis dataKey="name" stroke={c.axis} fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke={c.axis} fontSize={11} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={c.tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: "11px" }} />
            <Bar dataKey="Remaining" stackId="a" fill={c.emerald} radius={[0, 0, 0, 0]} />
            <Bar dataKey="Consumed" stackId="a" fill={c.neutral} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function CuttingEfficiencyChart({ cutPlans }: { cutPlans: CutPlan[] }) {
  const c = useChartTheme();
  const data = cutPlans.map((cp) => ({
    name: cp.cut_plan_code,
    Planned: cp.planned_marker_efficiency_pct,
    Actual: cp.actual_marker_efficiency_pct,
  }));

  return (
    <div className="card-industrial p-4 lg:p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Marker efficiency % (planned vs. actual)</h2>
        <span className="font-mono-kpi text-[11px]" style={{ color: "var(--accent-ink)" }}>
          Target ≥ 85.0%
        </span>
      </div>
      <div className="h-56 w-full" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke={c.grid} vertical={false} />
            <XAxis dataKey="name" stroke={c.axis} fontSize={11} tickLine={false} axisLine={false} />
            <YAxis domain={[60, 100]} stroke={c.axis} fontSize={11} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={c.tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: "11px" }} />
            <Bar dataKey="Planned" fill={c.neutral} radius={[4, 4, 0, 0]} />
            <Bar dataKey="Actual" fill={c.emerald} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function SewingLinesChart({ sewingLines }: { sewingLines: SewingLineMetric[] }) {
  const c = useChartTheme();
  const data = sewingLines.map((l) => ({
    name: l.line_code,
    Target: l.hourly_target_pcs,
    Actual: l.hourly_actual_pcs,
  }));

  return (
    <div className="card-industrial p-4 lg:p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Hourly line output (target vs. actual pcs)</h2>
        <span className="font-mono-kpi text-[11px]" style={{ color: "var(--text-muted)" }}>
          SAM balancing
        </span>
      </div>
      <div className="h-56 w-full" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke={c.grid} vertical={false} />
            <XAxis dataKey="name" stroke={c.axis} fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke={c.axis} fontSize={11} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={c.tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: "11px" }} />
            <Bar dataKey="Target" fill={c.neutral} radius={[4, 4, 0, 0]} />
            <Bar dataKey="Actual" fill={c.emerald} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function SubcontractChart({ orders }: { orders: SubcontractOrder[] }) {
  const c = useChartTheme();
  const data = orders.map((o) => ({
    name: o.bundle_code,
    Good: o.returned_good_qty,
    Damaged: o.damaged_qty,
    Pending: Math.max(o.sent_qty - o.returned_good_qty - o.damaged_qty, 0),
  }));

  return (
    <div className="card-industrial p-4 lg:p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Vendor yield and damage breakdown (pcs)</h2>
        <span className="font-mono-kpi text-[11px]" style={{ color: "var(--text-muted)" }}>
          Good / damaged / in-process
        </span>
      </div>
      <div className="h-56 w-full" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke={c.grid} vertical={false} />
            <XAxis dataKey="name" stroke={c.axis} fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke={c.axis} fontSize={11} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={c.tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: "11px" }} />
            <Bar dataKey="Good" stackId="a" fill={c.emerald} />
            <Bar dataKey="Damaged" stackId="a" fill={c.danger} />
            <Bar dataKey="Pending" stackId="a" fill={c.neutral} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function QualityRedistributionChart({ bundles }: { bundles: ProductionBundle[] }) {
  const c = useChartTheme();
  const data = bundles.map((b) => {
    const econ = computeBundleEconomics(b);
    return {
      name: b.bundle_code,
      Nominal: Number(econ.nominal_unit_cost.toFixed(2)),
      Redistributed: Number(econ.redistributed_grade_a_unit_cost.toFixed(2)),
    };
  });

  return (
    <div className="card-industrial p-4 lg:p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Reject cost redistribution (nominal vs. Grade-A $/pc)</h2>
        <span className="font-mono-kpi text-[11px]" style={{ color: "var(--danger-ink)" }}>
          Auto cost uplift
        </span>
      </div>
      <div className="h-56 w-full" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke={c.grid} vertical={false} />
            <XAxis dataKey="name" stroke={c.axis} fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke={c.axis} fontSize={11} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={c.tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: "11px" }} />
            <Bar dataKey="Nominal" fill={c.neutral} radius={[4, 4, 0, 0]} />
            <Bar dataKey="Redistributed" fill={c.danger} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function ExportMarginChart({
  salesOrders,
  bundles,
}: {
  salesOrders: SalesOrder[];
  bundles: ProductionBundle[];
}) {
  const c = useChartTheme();
  const data = salesOrders.map((so) => {
    const orderBundles = bundles.filter((b) => b.order_code === so.order_code);
    const econs = orderBundles.map((b) => computeBundleEconomics(b));
    const gradeA = econs.reduce((s, e) => s + e.surviving_grade_a_qty, 0);
    const totalCost = econs.reduce((s, e) => s + e.total_accumulated_cost, 0);
    const revenue = gradeA * so.unit_price;
    return {
      name: so.order_code,
      Cost: Number(totalCost.toFixed(2)),
      Revenue: Number(revenue.toFixed(2)),
      Profit: Number(Math.max(revenue - totalCost, 0).toFixed(2)),
    };
  });

  return (
    <div className="card-industrial p-4 lg:p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Export order cost vs. revenue and gross profit ($)</h2>
        <span className="font-mono-kpi text-[11px]" style={{ color: "var(--success-ink)" }}>
          True FOB / CM margin
        </span>
      </div>
      <div className="h-56 w-full" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke={c.grid} vertical={false} />
            <XAxis dataKey="name" stroke={c.axis} fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke={c.axis} fontSize={11} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={c.tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: "11px" }} />
            <Bar dataKey="Cost" fill={c.neutral} radius={[4, 4, 0, 0]} />
            <Bar dataKey="Revenue" fill={c.info} radius={[4, 4, 0, 0]} />
            <Bar dataKey="Profit" fill={c.emerald} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
