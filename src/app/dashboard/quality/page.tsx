"use client";

import React, { useState } from "react";
import { AlertTriangle, ClipboardCheck } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { computeBundleEconomics } from "@/lib/factory-data";
import { QualityRedistributionChart } from "@/components/StationVisualizations";
import { FeedbackBanner, PageHeader } from "@/components/ui/primitives";

export default function QualityPage() {
  const { locale, bundles, updateBundleQc } = useApp();
  const isAr = locale === "ar";

  const [selectedId, setSelectedId] = useState(bundles[0]?.id ?? "");
  const [passQty, setPassQty] = useState(21);
  const [reworkQty, setReworkQty] = useState(1);
  const [gradeBQty, setGradeBQty] = useState(1);
  const [rejectQty, setRejectQty] = useState(2);
  const [defectCode, setDefectCode] = useState("DEF-04 · Open Seam");
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSaveQc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    const target = bundles.find((b) => b.id === selectedId);
    updateBundleQc(selectedId, {
      pass_qty: passQty,
      rework_qty: reworkQty,
      grade_b_qty: gradeBQty,
      reject_qty: rejectQty,
      defect_code: defectCode,
    });
    setFeedback(
      isAr
        ? `تم تحديث فحص الجودة للباندل ${target?.bundle_code ?? ""} وإعادة توزيع التكلفة`
        : `Updated QC inspection for ${target?.bundle_code ?? ""} and recalculated unit cost`
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        stationCode="05"
        stationLabel={isAr ? "الجودة" : "Quality"}
        title={isAr ? "فحص الجودة AQL وإعادة توزيع الهالك" : "QC, AQL & Reject Cost Redistribution"}
        description={
          isAr
            ? "عند رفض قطعة أو تلفها، تُعاد توزيع كامل تكلفتها المتراكمة تلقائياً على القطع السليمة من الدرجة الأولى."
            : "Failed or damaged garments automatically redistribute their full accumulated cost onto surviving Grade-A pieces."
        }
      />

      {feedback && (
        <FeedbackBanner tone="success" message={feedback} onDismiss={() => setFeedback(null)} />
      )}

      {/* Log QC Inspection */}
      <form
        onSubmit={handleSaveQc}
        className="card-industrial grid grid-cols-2 gap-3 p-4 md:grid-cols-7"
      >
        <div className="col-span-2">
          <label htmlFor="qc-bundle" className="label-control">
            {isAr ? "الباندل" : "Bundle"}
          </label>
          <select
            id="qc-bundle"
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="input-control font-mono-kpi w-full px-2.5 py-1.5 text-xs"
          >
            {bundles.map((b) => (
              <option key={b.id} value={b.id}>
                {b.bundle_code} · Cut {b.cut_qty} pcs ({b.style_code})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="qc-pass" className="label-control">
            {isAr ? "درجة أولى سليم" : "Grade-A Pass"}
          </label>
          <input
            id="qc-pass"
            type="number"
            min={0}
            dir="ltr"
            value={passQty}
            onChange={(e) => setPassQty(Math.max(0, Number(e.target.value)))}
            className="input-control font-mono-kpi w-full px-2.5 py-1.5 text-xs text-end"
            style={{ color: "var(--success-ink)" }}
          />
        </div>
        <div>
          <label className="label-control">
            {isAr ? "إعادة / درجة ب" : "Rework / Gr-B"}
          </label>
          <div className="flex gap-1.5">
            <input
              type="number"
              min={0}
              dir="ltr"
              aria-label={isAr ? "إعادة تشغيل" : "Rework qty"}
              value={reworkQty}
              onChange={(e) => setReworkQty(Math.max(0, Number(e.target.value)))}
              className="input-control font-mono-kpi w-1/2 px-2 py-1.5 text-xs text-end"
            />
            <input
              type="number"
              min={0}
              dir="ltr"
              aria-label={isAr ? "درجة ب" : "Grade-B qty"}
              value={gradeBQty}
              onChange={(e) => setGradeBQty(Math.max(0, Number(e.target.value)))}
              className="input-control font-mono-kpi w-1/2 px-2 py-1.5 text-xs text-end"
              style={{ color: "var(--accent-ink)" }}
            />
          </div>
        </div>
        <div>
          <label htmlFor="qc-reject" className="label-control">
            {isAr ? "مرفوض (هالك)" : "Reject Qty"}
          </label>
          <input
            id="qc-reject"
            type="number"
            min={0}
            dir="ltr"
            value={rejectQty}
            onChange={(e) => setRejectQty(Math.max(0, Number(e.target.value)))}
            className="input-control font-mono-kpi w-full px-2.5 py-1.5 text-xs text-end"
            style={{ color: "var(--danger-ink)" }}
          />
        </div>
        <div>
          <label htmlFor="qc-defect" className="label-control">
            {isAr ? "كود العيب" : "Defect Code"}
          </label>
          <input
            id="qc-defect"
            value={defectCode}
            onChange={(e) => setDefectCode(e.target.value)}
            className="input-control w-full px-2.5 py-1.5 text-xs"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            className="btn-accent flex h-[34px] w-full items-center justify-center gap-1.5 px-3 text-xs"
          >
            <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {isAr ? "تحديث" : "Update QC"}
          </button>
        </div>
      </form>

      {/* Reject Cost Uplift Chart */}
      <QualityRedistributionChart bundles={bundles} />

      {/* Auto Reject Cost Redistribution Table */}
      <section className="card-industrial overflow-hidden">
        <div
          className="flex items-center justify-between gap-2 border-b px-4 py-3"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" style={{ color: "var(--danger-ink)" }} aria-hidden="true" />
            <h2 className="text-sm font-semibold">
              {isAr ? "سجل إعادة توزيع تكلفة الهالك" : "Auto Reject Cost Redistribution Ledger"}
            </h2>
          </div>
          <span className="font-mono-kpi text-[11px]" style={{ color: "var(--text-muted)" }}>
            <bdi dir="ltr">v_bundle_unit_economics</bdi>
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="table-industrial">
            <thead>
              <tr>
                <th className="text-start">{isAr ? "الباندل" : "Bundle"}</th>
                <th className="text-end">{isAr ? "القص ← درجة أولى" : "Cut → Grade-A"}</th>
                <th className="text-end">{isAr ? "إجمالي التكلفة" : "Total Cost"}</th>
                <th className="text-end">{isAr ? "التكلفة الاسمية" : "Nominal $/pc"}</th>
                <th className="text-end">{isAr ? "بعد الهالك" : "Redistributed $/pc"}</th>
                <th className="text-end">{isAr ? "زيادة التكلفة" : "Cost Uplift"}</th>
                <th className="text-start">{isAr ? "العيب" : "Defect"}</th>
              </tr>
            </thead>
            <tbody>
              {bundles.map((b) => {
                const econ = computeBundleEconomics(b);
                return (
                  <tr key={b.id}>
                    <td className="font-mono-kpi font-medium">
                      <bdi dir="ltr">{b.bundle_code}</bdi>
                    </td>
                    <td className="font-mono-kpi text-end">
                      <bdi dir="ltr">
                        {b.cut_qty} →{" "}
                        <span className="font-semibold" style={{ color: "var(--success-ink)" }}>
                          {econ.surviving_grade_a_qty}
                        </span>
                      </bdi>
                    </td>
                    <td className="font-mono-kpi text-end">
                      <bdi dir="ltr">${econ.total_accumulated_cost.toFixed(2)}</bdi>
                    </td>
                    <td className="font-mono-kpi text-end">
                      <bdi dir="ltr">${econ.nominal_unit_cost.toFixed(2)}</bdi>
                    </td>
                    <td
                      className="font-mono-kpi text-end font-semibold"
                      style={{ color: "var(--accent-ink)" }}
                    >
                      <bdi dir="ltr">${econ.redistributed_grade_a_unit_cost.toFixed(2)}</bdi>
                    </td>
                    <td
                      className="font-mono-kpi text-end font-semibold"
                      style={{ color: econ.uplift_per_unit > 0 ? "var(--danger-ink)" : "var(--text-muted)" }}
                    >
                      <bdi dir="ltr">
                        +${econ.uplift_per_unit.toFixed(2)} ({econ.uplift_pct.toFixed(1)}%)
                      </bdi>
                    </td>
                    <td className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {b.defect_code ?? (isAr ? "سليم" : "Clean")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
