"use client";

import React from "react";
import Link from "next/link";
import { AlertCircle, QrCode } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { styleOperations } from "@/lib/factory-data";
import { SewingLinesChart } from "@/components/StationVisualizations";
import { PageHeader, StatusBadge } from "@/components/ui/primitives";

export default function SewingLinesPage() {
  const { locale, sewingLines } = useApp();
  const isAr = locale === "ar";

  return (
    <div className="space-y-6">
      <PageHeader
        stationCode="03"
        stationLabel={isAr ? "الحياكة" : "Sewing"}
        title={isAr ? "خطوط الحياكة، SAM وأجور القطعة" : "Sewing Lines, SAM & Piece-Rate Payroll"}
        description={
          isAr
            ? "موازنة الخطوط لحظياً، كفاءة الدقائق المعيارية (SAM)، اكتشاف الاختناقات وأجور العمال بالقطعة."
            : "Real-time line balancing, Standard Allowed Minutes (SAM) efficiency, bottleneck detection, and piece-rate pay."
        }
        actions={
          <Link
            href="/dashboard/floor-terminal"
            className="btn-accent inline-flex h-9 items-center gap-2 px-3.5 text-xs"
          >
            <QrCode className="h-4 w-4" aria-hidden="true" />
            {isAr ? "فتح شاشة المسح" : "Open Floor Terminal"}
          </Link>
        }
      />

      {/* Line Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {sewingLines.map((line) => {
          const eff = (line.earned_sam_minutes / Math.max(line.actual_minutes_spent, 1)) * 100;
          const pctTarget = Math.min(100, (line.hourly_actual_pcs / Math.max(line.hourly_target_pcs, 1)) * 100);
          const statusTone =
            line.status === "optimal" ? "success" : line.status === "warning" ? "accent" : "danger";
          const statusText =
            line.status === "optimal"
              ? isAr ? "ممتاز" : "Optimal"
              : line.status === "warning"
              ? isAr ? "تنبيه" : "Warning"
              : isAr ? "حرج" : "Critical";

          return (
            <div key={line.line_code} className="card-industrial p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono-kpi text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
                    <bdi dir="ltr">{line.line_code}</bdi>
                  </div>
                  <div className="mt-0.5 text-sm font-semibold">{line.line_name}</div>
                </div>
                <StatusBadge tone={statusTone}>{statusText}</StatusBadge>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg p-3" style={{ backgroundColor: "var(--bg-elevated)" }}>
                  <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {isAr ? "الإنتاج بالساعة" : "Hourly Output"}
                  </div>
                  <div className="font-mono-kpi mt-1 text-lg font-semibold leading-none">
                    <bdi dir="ltr">
                      {line.hourly_actual_pcs} / {line.hourly_target_pcs}
                    </bdi>
                  </div>
                  <div
                    className="font-mono-kpi mt-1.5 text-[11px]"
                    style={{ color: pctTarget >= 95 ? "var(--success-ink)" : "var(--accent-ink)" }}
                  >
                    <bdi dir="ltr">{pctTarget.toFixed(0)}%</bdi> {isAr ? "من المستهدف" : "of target"}
                  </div>
                </div>
                <div className="rounded-lg p-3" style={{ backgroundColor: "var(--bg-elevated)" }}>
                  <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {isAr ? "كفاءة SAM" : "SAM Efficiency"}
                  </div>
                  <div className="font-mono-kpi mt-1 text-lg font-semibold leading-none">
                    <bdi dir="ltr">{eff.toFixed(1)}%</bdi>
                  </div>
                  <div className="font-mono-kpi mt-1.5 text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {isAr ? "الأجر" : "Pay"} <bdi dir="ltr">${line.piece_rate_payroll.toFixed(2)}</bdi>
                  </div>
                </div>
              </div>

              <div
                className="mt-3 flex items-center gap-1.5 text-[11px]"
                style={{ color: "var(--text-muted)" }}
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--accent-ink)" }} aria-hidden="true" />
                <span className="truncate">
                  {isAr ? "الاختناق:" : "Bottleneck:"}{" "}
                  <strong className="font-medium" style={{ color: "var(--text-primary)" }}>
                    {line.bottleneck_op}
                  </strong>
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Hourly Output Chart */}
      <SewingLinesChart sewingLines={sewingLines} />

      {/* SAM Operation Breakdown */}
      <section className="card-industrial overflow-hidden">
        <div className="border-b px-4 py-3" style={{ borderColor: "var(--border-subtle)" }}>
          <h2 className="text-sm font-semibold">
            {isAr ? "جدول عمليات الموديل (SAM وأجر القطعة)" : "Style Operation Bulletin (SAM & Piece Rate)"}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="table-industrial">
            <thead>
              <tr>
                <th className="text-start">{isAr ? "كود العملية" : "Op Code"}</th>
                <th className="text-start">{isAr ? "اسم العملية" : "Operation Name"}</th>
                <th className="text-end">{isAr ? "الوقت المعياري (دقيقة)" : "SAM (Min)"}</th>
                <th className="text-end">{isAr ? "أجر القطعة ($)" : "Piece Rate ($)"}</th>
              </tr>
            </thead>
            <tbody>
              {styleOperations.map((op) => (
                <tr key={op.op_code}>
                  <td className="font-mono-kpi font-medium">
                    <bdi dir="ltr">{op.op_code}</bdi>
                  </td>
                  <td className="font-medium">{op.op_name}</td>
                  <td className="font-mono-kpi text-end">
                    <bdi dir="ltr">{op.sam_minutes.toFixed(2)} min</bdi>
                  </td>
                  <td
                    className="font-mono-kpi text-end font-semibold"
                    style={{ color: "var(--success-ink)" }}
                  >
                    <bdi dir="ltr">${op.piece_rate.toFixed(2)}</bdi>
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
