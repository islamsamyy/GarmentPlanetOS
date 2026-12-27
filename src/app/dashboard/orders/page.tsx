"use client";

import React from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { downloadCsv } from "@/lib/csv";
import { computeBundleEconomics } from "@/lib/factory-data";
import { ExportMarginChart } from "@/components/StationVisualizations";
import { PageHeader, StatusBadge, Tone } from "@/components/ui/primitives";

export default function ExportOrdersPage() {
  const { locale, salesOrders, bundles } = useApp();
  const isAr = locale === "ar";

  const statusMeta = (status: "in_production" | "packed" | "shipped"): { label: string; tone: Tone } => {
    if (status === "shipped") return { label: isAr ? "تم الشحن" : "Shipped", tone: "success" };
    if (status === "packed") return { label: isAr ? "تم التعبئة" : "Packed", tone: "info" };
    return { label: isAr ? "تحت التشغيل" : "In Production", tone: "accent" };
  };

  const handleExportOrdersCsv = () => {
    downloadCsv(
      "export-orders-garmentplanet.csv",
      ["order_code", "buyer_name", "style_code", "pricing_mode", "unit_price_usd", "ordered_qty", "grade_a_qty", "loss_qty", "total_cost_usd", "revenue_usd", "margin_pct", "ship_date", "status"],
      salesOrders.map((so) => {
        const orderBundles = bundles.filter((b) => b.order_code === so.order_code);
        const econs = orderBundles.map((b) => computeBundleEconomics(b));
        const gradeA = econs.reduce((s, e) => s + e.surviving_grade_a_qty, 0);
        const totalLoss = econs.reduce((s, e) => s + e.total_loss_qty, 0);
        const totalCost = econs.reduce((s, e) => s + e.total_accumulated_cost, 0);
        const revenue = gradeA * so.unit_price;
        const marginPct = revenue > 0 ? ((revenue - totalCost) / revenue) * 100 : 0;
        return [
          so.order_code,
          so.buyer_name,
          so.style_code,
          so.pricing_mode,
          so.unit_price.toFixed(2),
          so.ordered_qty,
          gradeA,
          totalLoss,
          totalCost.toFixed(2),
          revenue.toFixed(2),
          marginPct.toFixed(1),
          so.ship_date,
          so.status,
        ];
      })
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        stationCode="06"
        stationLabel={isAr ? "التصدير" : "Export"}
        title={isAr ? "أوامر التصدير والهامش الحقيقي" : "Export Orders & Locked Margin"}
        description={
          isAr
            ? "صافي ربحية أوامر FOB / CM بعد دمج هالك القماش، الإكسسوار، أجور القطعة، التصنيع الخارجي وإعادة توزيع مرفوضات الجودة."
            : "Unit economics combining fabric waste, trims BOM, piece-rate labor, subcontracting, and QC reject redistribution."
        }
        actions={
          <button
            type="button"
            onClick={handleExportOrdersCsv}
            className="btn-accent inline-flex h-9 items-center gap-1.5 px-3.5 text-xs"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            {isAr ? "تصدير Excel/CSV" : "Export CSV"}
          </button>
        }
      />

      <ExportMarginChart salesOrders={salesOrders} bundles={bundles} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {salesOrders.map((so) => {
          const orderBundles = bundles.filter((b) => b.order_code === so.order_code);
          const econs = orderBundles.map((b) => computeBundleEconomics(b));
          const gradeA = econs.reduce((s, e) => s + e.surviving_grade_a_qty, 0);
          const totalLoss = econs.reduce((s, e) => s + e.total_loss_qty, 0);
          const totalCost = econs.reduce((s, e) => s + e.total_accumulated_cost, 0);
          const revenue = gradeA * so.unit_price;
          const profit = revenue - totalCost;
          const marginPct = revenue > 0 ? (profit / revenue) * 100 : 0;
          const st = statusMeta(so.status);

          return (
            <div key={so.order_code} className="card-industrial p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-kpi text-xs font-medium" style={{ color: "var(--accent-ink)" }}>
                      <bdi dir="ltr">{so.order_code}</bdi>
                    </span>
                    <StatusBadge tone={st.tone}>{st.label}</StatusBadge>
                  </div>
                  <h2 className="mt-1.5 truncate text-base font-semibold">{so.buyer_name}</h2>
                  <div className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
                    <bdi>
                      {so.style_code} · {so.style_name} · {isAr ? "شحن" : "Ship"} {so.ship_date}
                    </bdi>
                  </div>
                </div>
                <FileSpreadsheet className="h-5 w-5 shrink-0" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
                <div className="rounded-lg p-3" style={{ backgroundColor: "var(--bg-elevated)" }}>
                  <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {isAr ? "التسعير" : "Pricing"} (<bdi dir="ltr">{so.pricing_mode}</bdi>)
                  </div>
                  <div className="font-mono-kpi mt-1 text-base font-semibold leading-none">
                    <bdi dir="ltr">${so.unit_price.toFixed(2)}</bdi>
                  </div>
                </div>
                <div className="rounded-lg p-3" style={{ backgroundColor: "var(--bg-elevated)" }}>
                  <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {isAr ? "درجة أولى / فاقد" : "Grade-A / Loss"}
                  </div>
                  <div className="font-mono-kpi mt-1 text-base font-semibold leading-none">
                    <bdi dir="ltr">
                      {gradeA}{" "}
                      <span className="text-xs font-normal" style={{ color: "var(--danger-ink)" }}>
                        (-{totalLoss})
                      </span>
                    </bdi>
                  </div>
                </div>
                <div className="rounded-lg p-3" style={{ backgroundColor: "var(--bg-elevated)" }}>
                  <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {isAr ? "الهامش الحقيقي" : "True Margin %"}
                  </div>
                  <div
                    className="font-mono-kpi mt-1 text-base font-semibold leading-none"
                    style={{ color: marginPct >= 0 ? "var(--success-ink)" : "var(--danger-ink)" }}
                  >
                    <bdi dir="ltr">{marginPct.toFixed(1)}%</bdi>
                  </div>
                </div>
              </div>

              <div
                className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3 font-mono-kpi text-xs"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <span style={{ color: "var(--text-secondary)" }}>
                  {isAr ? "التكلفة:" : "Cost:"} <bdi dir="ltr">${totalCost.toFixed(2)}</bdi>
                </span>
                <span style={{ color: "var(--text-secondary)" }}>
                  {isAr ? "الإيراد:" : "Revenue:"} <bdi dir="ltr">${revenue.toFixed(2)}</bdi>
                </span>
                <span
                  className="font-semibold"
                  style={{ color: profit >= 0 ? "var(--success-ink)" : "var(--danger-ink)" }}
                >
                  {isAr ? "الربح:" : "Profit:"} <bdi dir="ltr">${profit.toFixed(2)}</bdi>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
