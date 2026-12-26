"use client";

import React, { useState } from "react";
import { Box, Plus, QrCode } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { FeedbackBanner, LotBadge, PageHeader } from "@/components/ui/primitives";

export default function PackingPage() {
  const { locale, cartons, addCarton, salesOrders } = useApp();
  const isAr = locale === "ar";

  const [orderCode, setOrderCode] = useState(salesOrders[0]?.order_code ?? "SO-EU-4410");
  const [shadeLot, setShadeLot] = useState("LOT-A2");
  const [totalPcs, setTotalPcs] = useState(24);
  const [grossKg, setGrossKg] = useState(7.9);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleCreateCarton = (e: React.FormEvent) => {
    e.preventDefault();
    const cartonCode = `CTN-${orderCode.slice(-4)}-${String(cartons.length + 1).padStart(3, "0")}`;
    addCarton({
      carton_code: cartonCode,
      order_code: orderCode,
      pack_type: "ratio_pack",
      size_breakdown: { S: 4, M: 8, L: 8, XL: 4 },
      total_pcs: totalPcs,
      gross_weight_kg: grossKg,
      net_weight_kg: Number(Math.max(0, grossKg - 0.9).toFixed(2)),
      shade_lot: shadeLot.trim() || "LOT-A1",
    });
    setFeedback(
      isAr
        ? `تم تجهيز الكرتونة ${cartonCode} (${totalPcs} قطعة · ${shadeLot})`
        : `Packed carton ${cartonCode} (${totalPcs} pcs · ${shadeLot})`
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        stationCode="06"
        stationLabel={isAr ? "التعبئة" : "Packing"}
        title={isAr ? "قائمة التعبئة وكراتين راتيو باك" : "Packing List & Ratio Pack Cartons"}
        description={
          isAr
            ? "تجهيز كراتين التصدير (Ratio Pack) مع ملصقات QR والتحقق الصارم من وحدة لوط الصباغة."
            : "Build assortment and ratio-pack cartons with QR shipping labels and single-shade-lot verification."
        }
      />

      {feedback && (
        <FeedbackBanner tone="success" message={feedback} onDismiss={() => setFeedback(null)} />
      )}

      <form
        onSubmit={handleCreateCarton}
        className="card-industrial grid grid-cols-2 gap-3 p-4 md:grid-cols-5"
      >
        <div>
          <label htmlFor="pack-order" className="label-control">
            {isAr ? "أمر التصدير" : "Sales Order"}
          </label>
          <select
            id="pack-order"
            value={orderCode}
            onChange={(e) => setOrderCode(e.target.value)}
            className="input-control font-mono-kpi w-full px-2.5 py-1.5 text-xs"
          >
            {salesOrders.map((so) => (
              <option key={so.order_code} value={so.order_code}>
                {so.order_code}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="pack-lot" className="label-control">
            {isAr ? "لوط الصباغة" : "Shade Lot"}
          </label>
          <input
            id="pack-lot"
            dir="ltr"
            value={shadeLot}
            onChange={(e) => setShadeLot(e.target.value)}
            className="input-control font-mono-kpi w-full px-2.5 py-1.5 text-xs font-medium text-end"
            style={{ color: "var(--accent-ink)" }}
          />
        </div>
        <div>
          <label htmlFor="pack-pcs" className="label-control">
            {isAr ? "إجمالي القطع" : "Total Pcs"}
          </label>
          <input
            id="pack-pcs"
            type="number"
            min={1}
            dir="ltr"
            value={totalPcs}
            onChange={(e) => setTotalPcs(Math.max(1, Number(e.target.value)))}
            className="input-control font-mono-kpi w-full px-2.5 py-1.5 text-xs text-end"
          />
        </div>
        <div>
          <label htmlFor="pack-weight" className="label-control">
            {isAr ? "الوزن القائم (كجم)" : "Gross Weight (kg)"}
          </label>
          <input
            id="pack-weight"
            type="number"
            step="0.1"
            min={0}
            dir="ltr"
            value={grossKg}
            onChange={(e) => setGrossKg(Math.max(0, Number(e.target.value)))}
            className="input-control font-mono-kpi w-full px-2.5 py-1.5 text-xs text-end"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            className="btn-accent flex h-[34px] w-full items-center justify-center gap-1.5 px-3 text-xs"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {isAr ? "تجهيز كرتونة" : "Pack Carton"}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {cartons.map((c) => (
          <div key={c.carton_code} className="card-industrial p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Box className="h-4 w-4 shrink-0" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
                <span className="font-mono-kpi truncate text-sm font-semibold">
                  <bdi dir="ltr">{c.carton_code}</bdi>
                </span>
              </div>
              <LotBadge code={c.shade_lot} />
            </div>
            <div className="font-mono-kpi mt-2 text-xs" style={{ color: "var(--text-muted)" }}>
              <bdi dir="ltr">
                {c.order_code} · {c.pack_type.replace("_", " ")}
              </bdi>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {Object.entries(c.size_breakdown).map(([sz, qty]) => (
                <span
                  key={sz}
                  className="font-mono-kpi rounded-md border px-2 py-0.5 text-[11px]"
                  style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
                >
                  <bdi dir="ltr">
                    {sz}: <strong>{qty}</strong>
                  </bdi>
                </span>
              ))}
            </div>
            <div
              className="mt-3 flex items-center justify-between border-t pt-2.5 font-mono-kpi text-[11px]"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <span>
                <bdi dir="ltr">
                  {c.total_pcs} pcs · {c.gross_weight_kg} kg
                </bdi>
              </span>
              <span className="flex items-center gap-1" style={{ color: "var(--accent-ink)" }}>
                <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                {isAr ? "ملصق QR جاهز" : "QR Ready"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
