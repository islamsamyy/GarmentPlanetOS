"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Cpu,
  Gauge,
  Scissors,
  Sliders,
  Sparkles,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useApp } from "@/components/AppProvider";
import { styleOperations } from "@/lib/factory-data";

const SETTINGS_KEY = "stitchplant_factory_settings_v1";

export default function LeanOrPage() {
  const { locale } = useApp();
  const isAr = locale === "ar";

  // Fully adjustable capacity (not hardcoded to 80)
  const [machineCount, setMachineCount] = useState(80);
  const [presentOperators, setPresentOperators] = useState(76);
  const [shiftMinutes, setShiftMinutes] = useState(480);
  const [dailyTargetPcs, setDailyTargetPcs] = useState(950);
  const [wipCapPerStation, setWipCapPerStation] = useState(30);

  // Cutting Stock OR inputs
  const [currentMarkerEff, setCurrentMarkerEff] = useState(81.7);
  const [targetMarkerEff, setTargetMarkerEff] = useState(88.5);
  const [monthlyFabricMeters, setMonthlyFabricMeters] = useState(18000);
  const [costPerMeter, setCostPerMeter] = useState(5.2);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.machineCount === "number" && parsed.machineCount > 0) {
          setMachineCount(parsed.machineCount);
          setPresentOperators(Math.max(1, Math.round(parsed.machineCount * 0.95)));
        }
        if (typeof parsed.shiftMinutes === "number" && parsed.shiftMinutes > 0) {
          setShiftMinutes(parsed.shiftMinutes);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // OR: Assembly Line Balancing (proportional SAM allocation across presentOperators)
  const lineBalance = useMemo(() => {
    const totalSam = styleOperations.reduce((s, op) => s + op.sam_minutes, 0);
    const taktTime = dailyTargetPcs > 0 ? shiftMinutes / dailyTargetPcs : 0;

    const allocations = styleOperations.map((op) => {
      const idealMachines = (op.sam_minutes / totalSam) * presentOperators;
      const assigned = Math.max(1, Math.round(idealMachines));
      const cycleTime = op.sam_minutes / assigned;
      const hourlyCapacity = cycleTime > 0 ? Math.floor(60 / cycleTime) : 0;
      const simulatedWip = Math.round(cycleTime * 38);
      const andonStatus: "green" | "amber" | "red" =
        simulatedWip > wipCapPerStation ? "red" : simulatedWip > wipCapPerStation * 0.75 ? "amber" : "green";

      return {
        ...op,
        assigned,
        cycleTime: Number(cycleTime.toFixed(3)),
        hourlyCapacity,
        simulatedWip,
        andonStatus,
      };
    });

    const maxCycle = Math.max(...allocations.map((a) => a.cycleTime), 0.001);
    const totalAssigned = allocations.reduce((s, a) => s + a.assigned, 0);
    const lineBalanceEff = (totalSam / (totalAssigned * maxCycle)) * 100;
    const idleTimePct = Math.max(0, 100 - lineBalanceEff);
    const bottleneck = allocations.reduce((prev, cur) => (cur.cycleTime > prev.cycleTime ? cur : prev), allocations[0]);
    const maxDailyOutput = Math.floor(shiftMinutes / maxCycle);

    return {
      totalSam,
      taktTime,
      allocations,
      lineBalanceEff,
      idleTimePct,
      bottleneck,
      maxDailyOutput,
    };
  }, [presentOperators, shiftMinutes, dailyTargetPcs, wipCapPerStation]);

  // OR: Cutting Stock Savings
  const cuttingSavings = useMemo(() => {
    const gainPct = Math.max(0, targetMarkerEff - currentMarkerEff);
    const metersSaved = monthlyFabricMeters * (gainPct / 100);
    const moneySaved = metersSaved * costPerMeter;
    return { gainPct, metersSaved, moneySaved };
  }, [currentMarkerEff, targetMarkerEff, monthlyFabricMeters, costPerMeter]);

  const chartData = lineBalance.allocations.map((a) => ({
    name: a.op_code,
    Capacity: a.hourlyCapacity,
    WIP: a.simulatedWip,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight">
          {isAr
            ? "محرك التصنيع الرشيق وبحوث العمليات (Lean + OR)"
            : "Lean Manufacturing & Operations Research (OR) Engine"}
        </h1>
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          {isAr
            ? "مرونة كاملة في عدد الماكينات والعمال (من 10 إلى 500+): موازنة خطوط آلية، تنبيهات Andon وسقف WIP، وتقليل هالك القص."
            : "Fully scalable machine & operator capacity (10 to 500+): automated SAM line balancing, Kanban WIP/Andon alerts, and cutting stock optimization."}
        </p>
      </div>

      {/* Scalable Capacity Control Panel */}
      <div className="card-industrial space-y-4 p-5">
        <div className="flex items-center gap-2 border-b pb-2.5" style={{ borderColor: "var(--border-subtle)" }}>
          <Sliders className="h-4 w-4 text-amber-400" />
          <h2 className="text-sm font-bold">
            {isAr ? "تحجيم طاقة المصنع المرنة (Adjustable Scale)" : "Scalable Factory Capacity Controls"}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              {isAr ? "إجمالي الماكينات المتاحة" : "Total Machines"}
            </label>
            <input
              type="number"
              min={5}
              max={1000}
              value={machineCount}
              onChange={(e) => {
                const v = Math.max(5, Number(e.target.value));
                setMachineCount(v);
                if (presentOperators > v) setPresentOperators(v);
              }}
              className="font-mono-kpi mt-1 w-full rounded border px-3 py-2 text-sm font-bold text-amber-400"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            />
          </div>

          <div>
            <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              {isAr ? "العمال الحاضرون اليوم (بصمة)" : "Present Operators Today"}
            </label>
            <input
              type="number"
              min={5}
              max={machineCount}
              value={presentOperators}
              onChange={(e) => setPresentOperators(Math.max(5, Math.min(machineCount, Number(e.target.value))))}
              className="font-mono-kpi mt-1 w-full rounded border px-3 py-2 text-sm font-bold text-emerald-400"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            />
          </div>

          <div>
            <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              {isAr ? "المستهدف اليومي (قطعة)" : "Daily Target (pcs)"}
            </label>
            <input
              type="number"
              min={50}
              value={dailyTargetPcs}
              onChange={(e) => setDailyTargetPcs(Math.max(50, Number(e.target.value)))}
              className="font-mono-kpi mt-1 w-full rounded border px-3 py-2 text-sm font-bold"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            />
          </div>

          <div>
            <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              {isAr ? "دقائق الوردية" : "Shift Minutes"}
            </label>
            <input
              type="number"
              min={60}
              value={shiftMinutes}
              onChange={(e) => setShiftMinutes(Math.max(60, Number(e.target.value)))}
              className="font-mono-kpi mt-1 w-full rounded border px-3 py-2 text-sm font-bold"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            />
          </div>

          <div>
            <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              {isAr ? "سقف WIP للكانبان (قطعة)" : "Lean Kanban WIP Cap"}
            </label>
            <input
              type="number"
              min={5}
              value={wipCapPerStation}
              onChange={(e) => setWipCapPerStation(Math.max(5, Number(e.target.value)))}
              className="font-mono-kpi mt-1 w-full rounded border px-3 py-2 text-sm font-bold text-sky-400"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            />
          </div>
        </div>
      </div>

      {/* OR & Lean KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card-industrial p-4">
          <div className="flex items-center justify-between text-xs" style={{ color: "var(--text-muted)" }}>
            <span>{isAr ? "كفاءة توازن الخط (OR)" : "Line Balance Efficiency"}</span>
            <Gauge className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="font-mono-kpi mt-2 text-2xl font-bold text-emerald-400">
            {lineBalance.lineBalanceEff.toFixed(1)}%
          </div>
          <div className="mt-1 font-mono-kpi text-[11px]" style={{ color: "var(--text-muted)" }}>
            Idle Loss: {lineBalance.idleTimePct.toFixed(1)}%
          </div>
        </div>

        <div className="card-industrial p-4">
          <div className="flex items-center justify-between text-xs" style={{ color: "var(--text-muted)" }}>
            <span>{isAr ? "زمن التاكت (Takt Time)" : "Takt Time"}</span>
            <Activity className="h-4 w-4 text-sky-400" />
          </div>
          <div className="font-mono-kpi mt-2 text-2xl font-bold">
            {lineBalance.taktTime.toFixed(2)} min
          </div>
          <div className="mt-1 font-mono-kpi text-[11px]" style={{ color: "var(--text-muted)" }}>
            Max Output: {lineBalance.maxDailyOutput} pcs/day
          </div>
        </div>

        <div className="card-industrial p-4">
          <div className="flex items-center justify-between text-xs" style={{ color: "var(--text-muted)" }}>
            <span>{isAr ? "عنق الزجاجة (Bottleneck)" : "Bottleneck Operation"}</span>
            <AlertTriangle className="h-4 w-4 text-red-400" />
          </div>
          <div className="font-mono-kpi mt-2 text-lg font-bold text-red-400">
            {lineBalance.bottleneck.op_code}
          </div>
          <div className="mt-1 truncate text-[11px]" style={{ color: "var(--text-muted)" }}>
            {lineBalance.bottleneck.op_name}
          </div>
        </div>

        <div className="card-industrial p-4">
          <div className="flex items-center justify-between text-xs" style={{ color: "var(--text-muted)" }}>
            <span>{isAr ? "وفر القماش الشهري (OR)" : "Monthly Cutting Savings"}</span>
            <Sparkles className="h-4 w-4 text-amber-400" />
          </div>
          <div className="font-mono-kpi mt-2 text-2xl font-bold text-amber-400">
            ${cuttingSavings.moneySaved.toFixed(0)}
          </div>
          <div className="mt-1 font-mono-kpi text-[11px]" style={{ color: "var(--text-muted)" }}>
            +{cuttingSavings.metersSaved.toFixed(0)} m saved/mo
          </div>
        </div>
      </div>

      {/* Allocation Table + Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="card-industrial overflow-hidden lg:col-span-3">
          <div className="flex items-center gap-2 border-b px-4 py-3" style={{ borderColor: "var(--border-subtle)" }}>
            <Cpu className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-bold">
              {isAr
                ? `توزيع الـ ${presentOperators} عامل آلياً + حالة Andon`
                : `Optimal Allocation (${presentOperators} Operators) & Andon`}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead style={{ backgroundColor: "var(--bg-elevated)", color: "var(--text-muted)" }}>
                <tr>
                  <th className="px-4 py-2.5">Op</th>
                  <th className="px-4 py-2.5 text-right">SAM</th>
                  <th className="px-4 py-2.5 text-right">Assigned</th>
                  <th className="px-4 py-2.5 text-right">Cap / hr</th>
                  <th className="px-4 py-2.5 text-right">Andon WIP</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--border-subtle)" }}>
                {lineBalance.allocations.map((row) => (
                  <tr key={row.op_code}>
                    <td className="px-4 py-2.5">
                      <div className="font-mono-kpi font-bold">{row.op_code}</div>
                      <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>{row.op_name}</div>
                    </td>
                    <td className="font-mono-kpi px-4 py-2.5 text-right">{row.sam_minutes.toFixed(2)}m</td>
                    <td className="font-mono-kpi px-4 py-2.5 text-right font-bold text-amber-400">{row.assigned}</td>
                    <td className="font-mono-kpi px-4 py-2.5 text-right">{row.hourlyCapacity} pcs</td>
                    <td className="px-4 py-2.5 text-right">
                      <span
                        className={`rounded px-2 py-0.5 font-mono-kpi text-[10px] font-bold uppercase ${
                          row.andonStatus === "red"
                            ? "bg-red-500/20 text-red-400"
                            : row.andonStatus === "amber"
                            ? "bg-amber-500/20 text-amber-400"
                            : "bg-emerald-500/20 text-emerald-400"
                        }`}
                      >
                        {row.simulatedWip} WIP · {row.andonStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card-industrial p-4 lg:col-span-2">
          <h2 className="mb-3 text-sm font-bold">
            {isAr ? "الطاقة الساعية مقابل التكدس (WIP)" : "Hourly Capacity vs. Station WIP"}
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#242e40" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: "#11161f", borderColor: "#242e40", color: "#f1f5f9", fontSize: "12px" }} />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="Capacity" fill="#22c55e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="WIP" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Cutting Stock OR Simulator */}
      <div className="card-industrial space-y-4 p-5">
        <div className="flex items-center gap-2 border-b pb-2.5" style={{ borderColor: "var(--border-subtle)" }}>
          <Scissors className="h-4 w-4 text-amber-400" />
          <h2 className="text-sm font-bold">
            {isAr ? "محاكي تقليل هالك القص (Cutting Stock Optimization)" : "Cutting Stock Marker Efficiency Simulator"}
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div>
            <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>{isAr ? "الكفاءة الحالية %" : "Current Marker %"}</label>
            <input
              type="number"
              step="0.1"
              value={currentMarkerEff}
              onChange={(e) => setCurrentMarkerEff(Number(e.target.value))}
              className="font-mono-kpi mt-1 w-full rounded border px-3 py-2 text-xs"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            />
          </div>
          <div>
            <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>{isAr ? "الكفاءة المستهدفة %" : "Target Marker %"}</label>
            <input
              type="number"
              step="0.1"
              value={targetMarkerEff}
              onChange={(e) => setTargetMarkerEff(Number(e.target.value))}
              className="font-mono-kpi mt-1 w-full rounded border px-3 py-2 text-xs text-emerald-400"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            />
          </div>
          <div>
            <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>{isAr ? "استهلاك القماش الشهري (متر)" : "Monthly Fabric (m)"}</label>
            <input
              type="number"
              value={monthlyFabricMeters}
              onChange={(e) => setMonthlyFabricMeters(Number(e.target.value))}
              className="font-mono-kpi mt-1 w-full rounded border px-3 py-2 text-xs"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            />
          </div>
          <div>
            <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>{isAr ? "متوسط سعر المتر ($)" : "Avg Cost / Meter ($)"}</label>
            <input
              type="number"
              step="0.1"
              value={costPerMeter}
              onChange={(e) => setCostPerMeter(Number(e.target.value))}
              className="font-mono-kpi mt-1 w-full rounded border px-3 py-2 text-xs"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
