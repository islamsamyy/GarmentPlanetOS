"use client";

import React, { useState } from "react";
import { CheckCircle2, Printer, QrCode, RefreshCw, Wifi, WifiOff } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { styleOperations } from "@/lib/factory-data";
import { generateMutationId } from "@/lib/offline-queue";

export default function FloorTerminalPage() {
  const { locale, bundles, sewingLines, isOnline, scanQueue, pendingCount, recordFloorScan, syncOfflineQueue } = useApp();
  const isAr = locale === "ar";

  const [bundleCode, setBundleCode] = useState(bundles[0]?.bundle_code ?? "BND-2026-0041");
  const [lineCode, setLineCode] = useState(sewingLines[0]?.line_code ?? "LINE-01");
  const [opCode, setOpCode] = useState(styleOperations[0].op_code);
  const [operatorName, setOperatorName] = useState("OPR-114 · Nadia Hassan");
  const [completedQty, setCompletedQty] = useState(25);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);

  const handleLogScan = async () => {
    const op = styleOperations.find((o) => o.op_code === opCode) ?? styleOperations[0];
    const mutationId = generateMutationId();
    await recordFloorScan({
      client_mutation_id: mutationId,
      bundle_code: bundleCode,
      line_code: lineCode,
      op_code: op.op_code,
      op_name: op.op_name,
      operator_code: operatorName.split("·")[0].trim(),
      operator_name: operatorName,
      completed_qty: completedQty,
      sam_minutes: op.sam_minutes,
      piece_rate: op.piece_rate,
      actual_minutes_spent: Number((completedQty * op.sam_minutes * 1.08).toFixed(2)),
      scanned_at: new Date().toISOString(),
      status: isOnline ? "synced" : "pending",
    });
    setLastFeedback(
      isAr
        ? `تم تسجيل ${completedQty} قطعة للباندل ${bundleCode} (${op.op_code}) · أجر $${(completedQty * op.piece_rate).toFixed(2)}`
        : `Logged ${completedQty} pcs on ${bundleCode} (${op.op_code}) · Earned $${(completedQty * op.piece_rate).toFixed(2)} · ID ${mutationId.slice(0, 8)}`
    );
  };

  const handlePrintThermalTicket = () => {
    const win = window.open("", "_blank", "width=340,height=260");
    if (!win) return;
    win.document.write(`
      <html dir="rtl">
        <head><title>QR Ticket ${bundleCode}</title></head>
        <body style="font-family:monospace;padding:12px;text-align:center;border:2px dashed #000;margin:8px;">
          <div style="font-weight:bold;font-size:14px;">GARMENT PLANET OS · 50x30mm</div>
          <div style="margin:6px 0;font-size:16px;font-weight:900;">${bundleCode}</div>
          <div style="font-size:11px;">Line: ${lineCode} · Op: ${opCode} · Qty: ${completedQty} pcs</div>
          <div style="margin-top:8px;padding:6px;background:#000;color:#fff;font-size:10px;">
            SP:BND:${bundleCode}:${opCode}:${completedQty}
          </div>
          <script>window.onload=function(){window.print();}</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">
            {isAr ? "شاشة الأرضية أوفلاين (مسح QR بدون كتابة)" : "Station 03 · Offline Shop-Floor QR Terminal"}
          </h1>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            {isAr
              ? "مسحتان فقط (كارنيه العامل + QR الباندل) — يعمل بدون إنترنت ويزامن تلقائياً بدون تكرار."
              : "Glove/touch-friendly PWA terminal with IndexedDB offline queue & idempotent client_mutation_id sync."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 rounded border px-3 py-1.5 font-mono-kpi text-xs font-bold" style={{ borderColor: "var(--border-subtle)" }}>
            {isOnline ? <Wifi className="h-4 w-4 text-emerald-400" /> : <WifiOff className="h-4 w-4 text-amber-400" />}
            {isOnline ? "ONLINE" : "OFFLINE QUEUE ACTIVE"}
          </span>
          {pendingCount > 0 && (
            <button onClick={syncOfflineQueue} className="btn-accent flex items-center gap-1.5 rounded px-3 py-1.5 text-xs">
              <RefreshCw className="h-3.5 w-3.5" /> Sync ({pendingCount})
            </button>
          )}
        </div>
      </div>

      {/* Large Touch-Friendly Scan Console */}
      <div className="card-industrial space-y-4 p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="text-xs font-bold" style={{ color: "var(--text-muted)" }}>
              {isAr ? "1. مسح / اختيار QR الباندل" : "1. Scan / Select Bundle QR"}
            </label>
            <select
              value={bundleCode}
              onChange={(e) => setBundleCode(e.target.value)}
              className="font-mono-kpi mt-1.5 w-full rounded-md border p-3 text-sm font-bold"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            >
              {bundles.map((b) => (
                <option key={b.id} value={b.bundle_code}>
                  {b.bundle_code} · {b.style_code} · Size {b.size} ({b.cut_qty} pcs)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold" style={{ color: "var(--text-muted)" }}>
              {isAr ? "2. خط الحياكة" : "2. Sewing Line"}
            </label>
            <select
              value={lineCode}
              onChange={(e) => setLineCode(e.target.value)}
              className="font-mono-kpi mt-1.5 w-full rounded-md border p-3 text-sm font-bold"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            >
              {sewingLines.map((l) => (
                <option key={l.line_code} value={l.line_code}>
                  {l.line_code} · {l.line_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold" style={{ color: "var(--text-muted)" }}>
              {isAr ? "3. العملية (SAM وأجر القطعة)" : "3. Operation (SAM & Piece Rate)"}
            </label>
            <select
              value={opCode}
              onChange={(e) => setOpCode(e.target.value)}
              className="mt-1.5 w-full rounded-md border p-3 text-sm font-semibold"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            >
              {styleOperations.map((op) => (
                <option key={op.op_code} value={op.op_code}>
                  {op.op_code} · {op.op_name} ({op.sam_minutes}m · ${op.piece_rate.toFixed(2)}/pc)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold" style={{ color: "var(--text-muted)" }}>
              {isAr ? "4. كارنيه العامل والكمية" : "4. Operator Badge & Completed Qty"}
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                value={operatorName}
                onChange={(e) => setOperatorName(e.target.value)}
                className="flex-1 rounded-md border p-3 text-sm"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              />
              <input
                type="number"
                min={1}
                value={completedQty}
                onChange={(e) => setCompletedQty(Number(e.target.value))}
                className="font-mono-kpi w-24 rounded-md border p-3 text-center text-sm font-bold"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <button
            onClick={handleLogScan}
            className="btn-accent flex items-center justify-center gap-2 rounded-md py-4 text-base tracking-tight sm:col-span-2"
          >
            <QrCode className="h-5 w-5" />
            {isAr ? "مسح وتسجيل إنجاز الباندل" : "SCAN & LOG BUNDLE COMPLETION"}
          </button>
          <button
            onClick={handlePrintThermalTicket}
            type="button"
            className="flex items-center justify-center gap-2 rounded-md border py-4 text-xs font-bold"
            style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
          >
            <Printer className="h-4 w-4 text-amber-400" />
            {isAr ? "طباعة تذكرة QR (50×30mm)" : "Print 50×30mm QR Ticket"}
          </button>
        </div>

        {/* How 2-Scan QR Works In-App Guide */}
        <div
          className="grid grid-cols-1 gap-2 rounded-lg border p-3 text-[11px] sm:grid-cols-3"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
        >
          <div>
            <strong className="text-amber-400">{isAr ? "1. مسح كارنيه العامل" : "1. Scan Operator Badge"}</strong>
            <p style={{ color: "var(--text-muted)" }}>{isAr ? "يتعرف النظام تلقائياً على العامل والماكينة." : "Identifies operator & machine automatically."}</p>
          </div>
          <div>
            <strong className="text-sky-400">{isAr ? "2. مسح QR الباندل" : "2. Scan Bundle Ticket"}</strong>
            <p style={{ color: "var(--text-muted)" }}>{isAr ? "يُضاف عدد القطع ودقائق SAM وأجر القطعة فوراً." : "Logs pcs, earned SAM & piece-rate pay instantly."}</p>
          </div>
          <div>
            <strong className="text-emerald-400">{isAr ? "3. حفظ أوفلاين + مزامنة" : "3. Offline Queue + Sync"}</strong>
            <p style={{ color: "var(--text-muted)" }}>{isAr ? "يحفظ بدون إنترنت ويزامن بدون تكرار." : "Queues in IndexedDB & syncs idempotently."}</p>
          </div>
        </div>

        {lastFeedback && (
          <div className="flex items-center gap-2 rounded border border-emerald-500/40 bg-emerald-500/10 p-3 font-mono-kpi text-xs text-emerald-400">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{lastFeedback}</span>
          </div>
        )}
      </div>

      {/* Offline Queue Log */}
      <div className="card-industrial overflow-hidden">
        <div className="border-b px-4 py-3" style={{ borderColor: "var(--border-subtle)" }}>
          <h2 className="text-sm font-bold">
            {isAr ? `سجل المسح الأوفلاين (${scanQueue.length})` : `IndexedDB Idempotent Scan Queue (${scanQueue.length})`}
          </h2>
        </div>
        <div className="divide-y text-xs" style={{ borderColor: "var(--border-subtle)" }}>
          {scanQueue.length === 0 ? (
            <div className="p-4 text-center" style={{ color: "var(--text-muted)" }}>
              {isAr ? "لا توجد عمليات مسح بعد في هذه الجلسة." : "No scans logged yet in this session."}
            </div>
          ) : (
            scanQueue.map((m) => (
              <div key={m.client_mutation_id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <div>
                  <div className="font-mono-kpi font-bold">
                    {m.bundle_code} · {m.op_code} ({m.completed_qty} pcs)
                  </div>
                  <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {m.operator_name} · Line {m.line_code} · Mutation {m.client_mutation_id.slice(0, 8)}
                  </div>
                </div>
                <span
                  className={`rounded px-2 py-0.5 font-mono-kpi text-[10px] font-bold uppercase ${
                    m.status === "synced"
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-amber-500/15 text-amber-400"
                  }`}
                >
                  {m.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
