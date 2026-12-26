"use client";

import React, { useState } from "react";
import { CheckCircle2, QrCode, ScanLine, AlertTriangle } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { FabricRoll, TrimItem } from "@/lib/factory-data";

interface WarehouseQrScannerProps {
  isAr: boolean;
  rolls: FabricRoll[];
  trims: TrimItem[];
}

interface ScanLogItem {
  code: string;
  label: string;
  mode: "audit" | "issue";
  delta: string;
  time: string;
  matched: boolean;
}

export function WarehouseQrScanner({ isAr, rolls, trims }: WarehouseQrScannerProps) {
  const { deductRollMeters } = useApp();
  const [scanMode, setScanMode] = useState<"audit" | "issue">("audit");
  const [scanInput, setScanInput] = useState("");
  const [issueMeters, setIssueMeters] = useState(20);
  const [history, setHistory] = useState<ScanLogItem[]>([]);

  const processScan = (raw: string) => {
    const code = raw.trim();
    if (!code) return;

    const matchedRoll = rolls.find(
      (r) => r.qr_code.toLowerCase() === code.toLowerCase() || r.roll_code.toLowerCase() === code.toLowerCase()
    );
    const matchedTrim = trims.find((t) => t.trim_code.toLowerCase() === code.toLowerCase());

    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

    if (matchedRoll) {
      if (scanMode === "issue") {
        deductRollMeters(matchedRoll.roll_code, issueMeters);
      }
      setHistory((prev) => [
        {
          code: matchedRoll.roll_code,
          label: `${matchedRoll.fabric_type} · ${matchedRoll.shade_lot}`,
          mode: scanMode,
          delta:
            scanMode === "audit"
              ? isAr
                ? `تم الجرد (${matchedRoll.remaining_m}م)`
                : `Audited (${matchedRoll.remaining_m}m)`
              : isAr
              ? `صرف للقص (-${issueMeters}م)`
              : `Issued (-${issueMeters}m)`,
          time: now,
          matched: true,
        },
        ...prev.slice(0, 5),
      ]);
    } else if (matchedTrim) {
      setHistory((prev) => [
        {
          code: matchedTrim.trim_code,
          label: matchedTrim.name,
          mode: scanMode,
          delta:
            scanMode === "audit"
              ? isAr
                ? `تم الجرد (${matchedTrim.stock_qty})`
                : `Audited (${matchedTrim.stock_qty})`
              : isAr
              ? `صرف للخط (-${issueMeters})`
              : `Issued (-${issueMeters})`,
          time: now,
          matched: true,
        },
        ...prev.slice(0, 5),
      ]);
    } else {
      setHistory((prev) => [
        {
          code,
          label: isAr ? "كود غير مسجل في المخزن" : "Unrecognized warehouse code",
          mode: scanMode,
          delta: isAr ? "تنبيه" : "Alert",
          time: now,
          matched: false,
        },
        ...prev.slice(0, 5),
      ]);
    }

    setScanInput("");
  };

  return (
    <div className="card-industrial space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: "var(--border-subtle)" }}>
        <div className="flex items-center gap-2">
          <ScanLine className="h-4 w-4 text-amber-400" />
          <div>
            <h2 className="text-sm font-bold">
              {isAr ? "ماسح QR المخزني (جهاز باركود USB/Bluetooth + كاميرا)" : "Hardware QR Scanner (USB/Bluetooth Wedge + Audit)"}
            </h2>
            <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              {isAr
                ? "وجّه جهاز الباركود وامسح ملصق الثوب أو الإكسسوار — يقرأ تلقائياً ويحدث الجرد أو الصرف بدون لمس لوحة المفاتيح."
                : "Point any USB/Bluetooth 2D QR gun and scan — auto-submits on Enter for instant stock audit or cutting issue."}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setScanMode("audit")}
            className={`rounded px-3 py-1.5 text-xs font-bold ${
              scanMode === "audit" ? "bg-emerald-500 text-slate-950" : "border"
            }`}
            style={scanMode !== "audit" ? { borderColor: "var(--border-subtle)" } : undefined}
          >
            {isAr ? "وضع الجرد السريع" : "Quick Audit"}
          </button>
          <button
            type="button"
            onClick={() => setScanMode("issue")}
            className={`rounded px-3 py-1.5 text-xs font-bold ${
              scanMode === "issue" ? "bg-amber-400 text-slate-950" : "border"
            }`}
            style={scanMode !== "issue" ? { borderColor: "var(--border-subtle)" } : undefined}
          >
            {isAr ? "وضع الصرف للقص" : "Issue to Cutting"}
          </button>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          processScan(scanInput);
        }}
        className="flex flex-wrap items-center gap-2"
      >
        <div className="relative flex-1 min-w-[220px]">
          <QrCode className="pointer-events-none absolute start-3 top-2.5 h-4 w-4 text-amber-400" />
          <input
            value={scanInput}
            onChange={(e) => setScanInput(e.target.value)}
            placeholder={
              isAr
                ? "امسح QR هنا (مثال: SP:ROLL:RL-2026-0811:LOT-A2)..."
                : "Scan QR code here (e.g. SP:ROLL:RL-2026-0811:LOT-A2)..."
            }
            className="font-mono-kpi w-full rounded-md border py-2 pe-3 ps-9 text-xs"
            style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
          />
        </div>
        {scanMode === "issue" && (
          <input
            type="number"
            min={1}
            value={issueMeters}
            onChange={(e) => setIssueMeters(Math.max(1, Number(e.target.value)))}
            className="font-mono-kpi w-24 rounded-md border px-2.5 py-2 text-center text-xs font-bold"
            style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            title={isAr ? "الكمية المصروفة" : "Issue Qty"}
          />
        )}
        <button type="submit" className="btn-accent rounded-md px-4 py-2 text-xs">
          {isAr ? "تسجيل المسح" : "Log Scan"}
        </button>
        {rolls[0] && (
          <button
            type="button"
            onClick={() => processScan(rolls[0].qr_code)}
            className="rounded-md border px-3 py-2 font-mono-kpi text-[11px] font-semibold"
            style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
          >
            {isAr ? "تجربة مسح رول" : "Simulate Scan"}
          </button>
        )}
      </form>

      {history.length > 0 && (
        <div className="space-y-1.5 pt-1">
          {history.map((item, i) => (
            <div
              key={`${item.code}-${i}`}
              className="flex flex-wrap items-center justify-between gap-2 rounded border px-3 py-2 text-xs"
              style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
            >
              <div className="flex items-center gap-2">
                {item.matched ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5 text-red-400" />
                )}
                <span className="font-mono-kpi font-bold">{item.code}</span>
                <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>{item.label}</span>
              </div>
              <div className="flex items-center gap-2 font-mono-kpi text-[11px]">
                <span className={item.matched ? "font-bold text-amber-400" : "font-bold text-red-400"}>
                  {item.delta}
                </span>
                <span style={{ color: "var(--text-muted)" }}>{item.time}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
