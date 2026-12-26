"use client";

import React, { useState } from "react";
import { QrCode, Scissors } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { CutPlan, ProductionBundle } from "@/lib/factory-data";
import { CuttingEfficiencyChart } from "@/components/StationVisualizations";
import { FeedbackBanner, LotBadge, PageHeader } from "@/components/ui/primitives";

export default function CuttingRoomPage() {
  const { locale, cutPlans, bundles, rolls, addCutPlanAndBundles } = useApp();
  const isAr = locale === "ar";

  const [selectedRollId, setSelectedRollId] = useState(rolls[0]?.id ?? "");
  const [plies, setPlies] = useState(10);
  const [plannedEff] = useState(86.0);
  const [actualEff, setActualEff] = useState(84.2);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleGenerateBundles = () => {
    const roll = rolls.find((r) => r.id === selectedRollId) ?? rolls[0];
    if (!roll) return;
    const planCode = `CUT-2026-${Math.floor(200 + Math.random() * 799)}`;
    const sizeRatio: Record<string, number> = { S: 1, M: 2, L: 2, XL: 1 };
    const totalFabric = Number((plies * 6.2 + 2.5).toFixed(2));
    const plan: CutPlan = {
      id: `cp-${Date.now()}`,
      cut_plan_code: planCode,
      order_code: "SO-EU-4410",
      style_code: "POLO-220-NVY",
      roll_code: roll.roll_code,
      color: roll.color,
      shade_lot: roll.shade_lot,
      size_ratio: sizeRatio,
      plies,
      marker_length_m: 6.2,
      planned_marker_efficiency_pct: plannedEff,
      actual_marker_efficiency_pct: actualEff,
      end_bit_waste_m: 2.5,
      total_fabric_used_m: totalFabric,
      landed_cost_per_m: roll.landed_cost_per_m,
    };

    const totalPcs = Object.values(sizeRatio).reduce((a, b) => a + b * plies, 0);
    const totalFabricCost = totalFabric * roll.landed_cost_per_m;

    const generated: ProductionBundle[] = Object.entries(sizeRatio).map(([size, ratio], idx) => {
      const qty = ratio * plies;
      return {
        id: `bnd-${Date.now()}-${idx}`,
        bundle_code: `BND-2026-${Math.floor(1000 + Math.random() * 8999)}`,
        order_code: plan.order_code,
        style_code: plan.style_code,
        color: roll.color,
        size,
        shade_lot: roll.shade_lot,
        cut_qty: qty,
        current_station: 2,
        fabric_cost: Number(((totalFabricCost / totalPcs) * qty).toFixed(2)),
        trim_cost: Number((qty * 0.49).toFixed(2)),
        labor_cost: 0,
        overhead_cost: 0,
        subcontract_cost: 0,
        subcontract_damaged_qty: 0,
        grade_a_pass_qty: qty,
        rework_qty: 0,
        grade_b_qty: 0,
        reject_qty: 0,
      };
    });

    addCutPlanAndBundles(plan, generated);
    setFeedback(
      isAr
        ? `تم إنشاء خطة القص ${planCode} وتوليد ${generated.length} باندل QR (${totalPcs} قطعة)`
        : `Created ${planCode} and generated ${generated.length} QR bundles (${totalPcs} pcs)`
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        stationCode="02"
        stationLabel={isAr ? "القص" : "Cutting"}
        title={isAr ? "صالة القص وتوليد باندلات QR" : "Cutting Room & QR Bundles"}
        description={
          isAr
            ? "متابعة كفاءة الماركر مقارنة بالمستهدف، هالك الأطراف، وتوليد باندلات QR مقيدة بلوط الصباغة."
            : "Track marker efficiency vs. target, end-bit waste, and generate shade-lot-locked QR production bundles."
        }
      />

      {feedback && (
        <FeedbackBanner tone="success" message={feedback} onDismiss={() => setFeedback(null)} />
      )}

      {/* Quick Cut Plan & Bundle Generator */}
      <div className="card-industrial grid grid-cols-1 gap-3 p-4 md:grid-cols-5">
        <div className="md:col-span-2">
          <label htmlFor="source-roll" className="label-control">
            {isAr ? "رول القماش المصدر (مقيد بلوط الصباغة)" : "Source Fabric Roll (Shade Lot Locked)"}
          </label>
          <select
            id="source-roll"
            value={selectedRollId}
            onChange={(e) => setSelectedRollId(e.target.value)}
            className="input-control font-mono-kpi w-full px-2.5 py-1.5 text-xs"
          >
            {rolls.map((r) => (
              <option key={r.id} value={r.id}>
                {r.roll_code} · {r.shade_lot} · {r.color} ({r.remaining_m}m)
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="plies-count" className="label-control">
            {isAr ? "عدد الطبقات (1:2:2:1)" : "Plies (Ratio 1:2:2:1)"}
          </label>
          <input
            id="plies-count"
            type="number"
            min={1}
            dir="ltr"
            value={plies}
            onChange={(e) => setPlies(Math.max(1, Number(e.target.value)))}
            className="input-control font-mono-kpi w-full px-2.5 py-1.5 text-xs text-end"
          />
        </div>
        <div>
          <label htmlFor="actual-eff" className="label-control">
            {isAr ? "كفاءة الماركر الفعلية %" : "Actual Marker Eff %"}
          </label>
          <input
            id="actual-eff"
            type="number"
            step="0.1"
            dir="ltr"
            value={actualEff}
            onChange={(e) => setActualEff(Number(e.target.value))}
            className="input-control font-mono-kpi w-full px-2.5 py-1.5 text-xs text-end"
          />
        </div>
        <div className="flex items-end">
          <button
            type="button"
            onClick={handleGenerateBundles}
            className="btn-accent flex h-[34px] w-full items-center justify-center gap-1.5 px-3 text-xs"
          >
            <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
            {isAr ? "قص وتوليد QR" : "Cut & Generate QR"}
          </button>
        </div>
      </div>

      {/* Marker Efficiency Chart */}
      <CuttingEfficiencyChart cutPlans={cutPlans} />

      {/* Cut Plans Table */}
      <section className="card-industrial overflow-hidden">
        <div className="border-b px-4 py-3" style={{ borderColor: "var(--border-subtle)" }}>
          <h2 className="text-sm font-semibold">
            {isAr ? "خطط القص واستهلاك الماركر" : "Cut Plans & Marker Utilization"}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="table-industrial">
            <thead>
              <tr>
                <th className="text-start">{isAr ? "خطة القص" : "Cut Plan"}</th>
                <th className="text-start">{isAr ? "الموديل / الرول" : "Style / Roll"}</th>
                <th className="text-start">{isAr ? "لوط الصباغة" : "Shade Lot"}</th>
                <th className="text-end">{isAr ? "المخطط مقابل الفعلي" : "Planned vs Actual Eff"}</th>
                <th className="text-end">{isAr ? "هالك الأطراف" : "End-Bit Waste"}</th>
                <th className="text-end">{isAr ? "القماش المستخدم" : "Fabric Used"}</th>
              </tr>
            </thead>
            <tbody>
              {cutPlans.map((cp) => {
                const drop = cp.planned_marker_efficiency_pct - cp.actual_marker_efficiency_pct;
                return (
                  <tr key={cp.id}>
                    <td className="font-mono-kpi font-medium">
                      <bdi dir="ltr">{cp.cut_plan_code}</bdi>
                    </td>
                    <td>
                      <div className="font-medium">
                        <bdi dir="ltr">{cp.style_code}</bdi>
                      </div>
                      <div className="font-mono-kpi text-[11px]" style={{ color: "var(--text-muted)" }}>
                        <bdi dir="ltr">{cp.roll_code}</bdi>
                      </div>
                    </td>
                    <td>
                      <LotBadge code={cp.shade_lot} />
                    </td>
                    <td className="font-mono-kpi text-end">
                      <bdi dir="ltr">
                        <span>{cp.planned_marker_efficiency_pct.toFixed(1)}% → </span>
                        <span
                          className="font-semibold"
                          style={{ color: drop >= 4 ? "var(--danger-ink)" : "var(--success-ink)" }}
                        >
                          {cp.actual_marker_efficiency_pct.toFixed(1)}%
                        </span>
                      </bdi>
                    </td>
                    <td className="font-mono-kpi text-end">
                      <bdi dir="ltr">{cp.end_bit_waste_m.toFixed(1)}m</bdi>
                    </td>
                    <td className="font-mono-kpi text-end">
                      <bdi dir="ltr">{cp.total_fabric_used_m.toFixed(1)}m</bdi>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Generated QR Bundles */}
      <section className="card-industrial overflow-hidden">
        <div
          className="flex items-center justify-between gap-2 border-b px-4 py-3"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div className="flex items-center gap-2">
            <QrCode className="h-4 w-4" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
            <h2 className="text-sm font-semibold">
              {isAr ? "باندلات الإنتاج (QR)" : "QR Production Bundles"}
            </h2>
          </div>
          <span className="font-mono-kpi text-xs" style={{ color: "var(--text-muted)" }}>
            <bdi dir="ltr">{bundles.length}</bdi>
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
          {bundles.map((b) => (
            <div
              key={b.id}
              className="rounded-lg border p-3.5"
              style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-kpi text-xs font-medium">
                  <bdi dir="ltr">{b.bundle_code}</bdi>
                </span>
                <LotBadge code={b.shade_lot} />
              </div>
              <div className="mt-2 text-xs font-medium">
                <bdi dir="ltr">{b.style_code}</bdi> · {isAr ? "مقاس" : "Size"} <bdi dir="ltr">{b.size}</bdi>
              </div>
              <div className="font-mono-kpi mt-1 text-[11px]" style={{ color: "var(--text-muted)" }}>
                <bdi dir="ltr">
                  {b.cut_qty} pcs · ST-0{b.current_station}
                </bdi>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
