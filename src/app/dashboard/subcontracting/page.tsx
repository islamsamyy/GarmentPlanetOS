"use client";

import React, { useState } from "react";
import { Plus, Truck } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { SubcontractOrder } from "@/lib/factory-data";
import { FeedbackBanner, PageHeader } from "@/components/ui/primitives";
import { SubcontractChart } from "@/components/StationVisualizations";

const PROCESS_LABELS: Record<SubcontractOrder["process_type"], { ar: string; en: string }> = {
  washing: { ar: "غسيل", en: "Washing" },
  dyeing: { ar: "صباغة", en: "Dyeing" },
  printing: { ar: "طباعة", en: "Printing" },
  embroidery: { ar: "تطريز", en: "Embroidery" },
  pressing: { ar: "كي وتشطيب", en: "Pressing" },
};

export default function SubcontractingPage() {
  const { locale, bundles, subcontractOrders, addSubcontractOrder } = useApp();
  const isAr = locale === "ar";

  const [bundleCode, setBundleCode] = useState(bundles[0]?.bundle_code ?? "BND-2026-0041");
  const [vendorName, setVendorName] = useState("Cairo Enzyme Wash House");
  const [processType, setProcessType] = useState<SubcontractOrder["process_type"]>("washing");
  const [sentQty, setSentQty] = useState(25);
  const [damagedQty, setDamagedQty] = useState(1);
  const [unitCost, setUnitCost] = useState(1.25);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleIssue = (e: React.FormEvent) => {
    e.preventDefault();
    addSubcontractOrder({
      id: `sub-${Date.now()}`,
      bundle_code: bundleCode,
      vendor_name: vendorName.trim() || "External Unit",
      process_type: processType,
      sent_qty: sentQty,
      returned_good_qty: Math.max(0, sentQty - damagedQty),
      damaged_qty: damagedQty,
      unit_cost: unitCost,
      status: "returned",
    });
    setFeedback(
      isAr
        ? `تم تسجيل عملية ${PROCESS_LABELS[processType].ar} للباندل ${bundleCode} (${sentQty} قطعة)`
        : `Recorded ${PROCESS_LABELS[processType].en} for ${bundleCode} (${sentQty} pcs)`
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        stationCode="04"
        stationLabel={isAr ? "التشطيب" : "Finishing"}
        title={isAr ? "الغسيل والتصنيع الخارجي" : "Subcontracting, Washing & Finishing"}
        description={
          isAr
            ? "تحويل الباندلات للمغاسل أو وحدات الصباغة والطباعة والتطريز مع تحديث فوري لتكلفة الباندل والتالف."
            : "Issue bundles to washing, dyeing, printing, or embroidery units. Costs and damages update the bundle ledger automatically."
        }
      />

      {feedback && (
        <FeedbackBanner tone="success" message={feedback} onDismiss={() => setFeedback(null)} />
      )}

      <SubcontractChart orders={subcontractOrders} />

      <form
        onSubmit={handleIssue}
        className="card-industrial grid grid-cols-2 gap-3 p-4 md:grid-cols-7"
      >
        <div>
          <label htmlFor="sub-bundle" className="label-control">
            {isAr ? "الباندل" : "Bundle"}
          </label>
          <select
            id="sub-bundle"
            value={bundleCode}
            onChange={(e) => setBundleCode(e.target.value)}
            className="input-control font-mono-kpi w-full px-2.5 py-1.5 text-xs"
          >
            {bundles.map((b) => (
              <option key={b.id} value={b.bundle_code}>
                {b.bundle_code}
              </option>
            ))}
          </select>
        </div>
        <div className="col-span-2">
          <label htmlFor="sub-vendor" className="label-control">
            {isAr ? "المغسلة / المورد" : "Vendor / Unit"}
          </label>
          <input
            id="sub-vendor"
            value={vendorName}
            onChange={(e) => setVendorName(e.target.value)}
            className="input-control w-full px-2.5 py-1.5 text-xs"
          />
        </div>
        <div>
          <label htmlFor="sub-process" className="label-control">
            {isAr ? "العملية" : "Process"}
          </label>
          <select
            id="sub-process"
            value={processType}
            onChange={(e) => setProcessType(e.target.value as SubcontractOrder["process_type"])}
            className="input-control w-full px-2.5 py-1.5 text-xs"
          >
            {Object.entries(PROCESS_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {isAr ? label.ar : label.en}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-control">
            {isAr ? "المرسل / التالف" : "Sent / Damaged"}
          </label>
          <div className="flex gap-1.5">
            <input
              type="number"
              min={0}
              dir="ltr"
              aria-label={isAr ? "المرسل" : "Sent qty"}
              value={sentQty}
              onChange={(e) => setSentQty(Math.max(0, Number(e.target.value)))}
              className="input-control font-mono-kpi w-1/2 px-2 py-1.5 text-xs text-end"
            />
            <input
              type="number"
              min={0}
              dir="ltr"
              aria-label={isAr ? "التالف" : "Damaged qty"}
              value={damagedQty}
              onChange={(e) => setDamagedQty(Math.max(0, Number(e.target.value)))}
              className="input-control font-mono-kpi w-1/2 px-2 py-1.5 text-xs text-end"
              style={{ color: "var(--danger-ink)" }}
            />
          </div>
        </div>
        <div>
          <label htmlFor="sub-cost" className="label-control">
            {isAr ? "تكلفة القطعة ($)" : "Unit Cost ($)"}
          </label>
          <input
            id="sub-cost"
            type="number"
            step="0.05"
            min={0}
            dir="ltr"
            value={unitCost}
            onChange={(e) => setUnitCost(Math.max(0, Number(e.target.value)))}
            className="input-control font-mono-kpi w-full px-2.5 py-1.5 text-xs text-end"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            className="btn-accent flex h-[34px] w-full items-center justify-center gap-1.5 px-3 text-xs"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {isAr ? "تسجيل" : "Record"}
          </button>
        </div>
      </form>

      <section className="card-industrial overflow-hidden">
        <div
          className="flex items-center justify-between gap-2 border-b px-4 py-3"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
            <h2 className="text-sm font-semibold">
              {isAr ? "سجل التصنيع الخارجي والتشطيب" : "Subcontracting & Finishing Ledger"}
            </h2>
          </div>
          <span className="font-mono-kpi text-xs" style={{ color: "var(--text-muted)" }}>
            <bdi dir="ltr">{subcontractOrders.length}</bdi>
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="table-industrial">
            <thead>
              <tr>
                <th className="text-start">{isAr ? "الباندل" : "Bundle"}</th>
                <th className="text-start">{isAr ? "المورد والعملية" : "Vendor & Process"}</th>
                <th className="text-end">{isAr ? "المرسل" : "Sent"}</th>
                <th className="text-end">{isAr ? "العائد السليم" : "Returned Good"}</th>
                <th className="text-end">{isAr ? "التالف" : "Damaged"}</th>
                <th className="text-end">{isAr ? "إجمالي التكلفة" : "Total Cost"}</th>
              </tr>
            </thead>
            <tbody>
              {subcontractOrders.map((o) => (
                <tr key={o.id}>
                  <td className="font-mono-kpi font-medium">
                    <bdi dir="ltr">{o.bundle_code}</bdi>
                  </td>
                  <td>
                    <div className="font-medium">{o.vendor_name}</div>
                    <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {isAr ? PROCESS_LABELS[o.process_type].ar : PROCESS_LABELS[o.process_type].en}
                    </div>
                  </td>
                  <td className="font-mono-kpi text-end">
                    <bdi dir="ltr">{o.sent_qty}</bdi>
                  </td>
                  <td className="font-mono-kpi text-end" style={{ color: "var(--success-ink)" }}>
                    <bdi dir="ltr">{o.returned_good_qty}</bdi>
                  </td>
                  <td
                    className="font-mono-kpi text-end font-semibold"
                    style={{ color: o.damaged_qty > 0 ? "var(--danger-ink)" : "var(--text-muted)" }}
                  >
                    <bdi dir="ltr">{o.damaged_qty}</bdi>
                  </td>
                  <td className="font-mono-kpi text-end font-semibold">
                    <bdi dir="ltr">${(o.sent_qty * o.unit_cost).toFixed(2)}</bdi>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
