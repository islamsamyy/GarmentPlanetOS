"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Fingerprint,
  Search,
  Sparkles,
  UserCheck,
  AlertTriangle,
  Minus,
  Plus,
  Printer,
  Trash2,
  UserPlus,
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

interface OperatorDailyEntry {
  machine_code: string;
  operator_code: string;
  operator_name: string;
  biometric_id: string;
  line_code: string;
  checked_in: boolean;
  check_in_time?: string;
  check_out_time?: string;
  target_qty: number;
  produced_qty: number;
  pass_qty: number;
  reject_qty: number;
  logged_today: boolean;
}

const NAMES = [
  "أحمد حسن",
  "نادية محمود",
  "محمد علي",
  "فاطمة إبراهيم",
  "سعيد عبد الله",
  "منى السيد",
  "كريم عادل",
  "هبة مصطفى",
  "طارق سمير",
  "ياسمين فؤاد",
];

function buildOperators(count: number): OperatorDailyEntry[] {
  const safeCount = Math.max(1, Math.min(500, count));
  const lines = ["LINE-01", "LINE-02", "LINE-03", "LINE-04"];
  const perLine = Math.max(1, Math.ceil(safeCount / lines.length));
  return Array.from({ length: safeCount }, (_, idx) => {
    const num = String(idx + 1).padStart(2, "0");
    const line_code = lines[Math.min(lines.length - 1, Math.floor(idx / perLine))];
    const target_qty = 100;
    const preLogged = idx < Math.min(12, safeCount);
    const produced_qty = preLogged ? 82 + ((idx * 7) % 28) : 0;
    const reject_qty = preLogged ? (idx % 4 === 0 ? 4 : idx % 3 === 0 ? 2 : 1) : 0;
    const pass_qty = Math.max(produced_qty - reject_qty, 0);
    return {
      machine_code: `M-${num}`,
      operator_code: `OPR-${num}`,
      operator_name: `${NAMES[idx % NAMES.length]} (${num})`,
      biometric_id: `FP-${1001 + idx}`,
      line_code,
      checked_in: idx % 17 !== 0,
      check_in_time: idx % 17 !== 0 ? "08:00" : undefined,
      check_out_time: undefined,
      target_qty,
      produced_qty,
      pass_qty,
      reject_qty,
      logged_today: preLogged,
    };
  });
}

function computeGrade(op: OperatorDailyEntry): "A" | "B" | "C" | "—" {
  if (op.produced_qty <= 0) return "—";
  const qualityPct = (op.pass_qty / op.produced_qty) * 100;
  const effPct = (op.produced_qty / op.target_qty) * 100;
  if (qualityPct >= 97 && effPct >= 90) return "A";
  if (qualityPct >= 93 && effPct >= 75) return "B";
  return "C";
}

const STORAGE_KEY = "stitchplant_80_operators_daily_v1";

export default function OperatorCheckPage() {
  const { locale } = useApp();
  const isAr = locale === "ar";

  const [machineScale, setMachineScale] = useState(80);
  const [operators, setOperators] = useState<OperatorDailyEntry[]>(() => buildOperators(80));
  const [selectedCode, setSelectedCode] = useState("M-01");
  const [lineFilter, setLineFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [activeMode, setActiveMode] = useState<"end_of_day" | "attendance">("end_of_day");
  const [selectedDate, setSelectedDate] = useState("2026-12-26");
  const [lastSavedAt, setLastSavedAt] = useState<string>("");
  const [produced, setProduced] = useState(0);
  const [passQty, setPassQty] = useState(0);
  const [rejectQty, setRejectQty] = useState(0);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [newMachine, setNewMachine] = useState("M-81");
  const [newBioId, setNewBioId] = useState("FP-1081");
  const [newLine, setNewLine] = useState("LINE-01");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as OperatorDailyEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setOperators(parsed);
          setMachineScale(parsed.length);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const selected = useMemo(
    () => operators.find((o) => o.machine_code === selectedCode) ?? operators[0],
    [operators, selectedCode]
  );

  useEffect(() => {
    setProduced(selected.produced_qty);
    setPassQty(selected.pass_qty);
    setRejectQty(selected.reject_qty);
  }, [selected]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return operators.filter((o) => {
      if (lineFilter !== "ALL" && o.line_code !== lineFilter) return false;
      if (!q) return true;
      return (
        o.machine_code.toLowerCase().includes(q) ||
        o.operator_name.toLowerCase().includes(q) ||
        o.biometric_id.toLowerCase().includes(q)
      );
    });
  }, [operators, lineFilter, search]);

  const stats = useMemo(() => {
    const totalProduced = operators.reduce((s, o) => s + o.produced_qty, 0);
    const totalPass = operators.reduce((s, o) => s + o.pass_qty, 0);
    const totalReject = operators.reduce((s, o) => s + o.reject_qty, 0);
    const loggedCount = operators.filter((o) => o.logged_today).length;
    const presentCount = operators.filter((o) => o.checked_in).length;
    const qualityPct = totalProduced > 0 ? (totalPass / totalProduced) * 100 : 0;
    return { totalProduced, totalPass, totalReject, loggedCount, presentCount, qualityPct };
  }, [operators]);

  const lineChartData = useMemo(() => {
    return ["LINE-01", "LINE-02", "LINE-03", "LINE-04"].map((line) => {
      const items = operators.filter((o) => o.line_code === line);
      return {
        name: line,
        Pass: items.reduce((s, o) => s + o.pass_qty, 0),
        Reject: items.reduce((s, o) => s + o.reject_qty, 0),
      };
    });
  }, [operators]);

  const updateCounts = (nextProduced: number, nextPass: number, nextReject: number) => {
    const p = Math.max(0, nextProduced);
    const r = Math.max(0, nextReject);
    const g = Math.max(0, nextPass);
    setProduced(p);
    setPassQty(g);
    setRejectQty(r);
  };

  const handlePunchInOut = (type: "IN" | "OUT") => {
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const finalProduced = Math.max(produced, passQty + rejectQty);
    const next = operators.map((o) =>
      o.machine_code === selected.machine_code
        ? type === "IN"
          ? { ...o, checked_in: true, check_in_time: hhmm, check_out_time: undefined }
          : {
              ...o,
              checked_in: true,
              check_in_time: o.check_in_time ?? "08:00",
              check_out_time: hhmm,
              produced_qty: finalProduced,
              pass_qty: passQty,
              reject_qty: rejectQty,
              logged_today: true,
            }
        : o
    );
    setOperators(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setSavedBanner(
      type === "IN"
        ? isAr
          ? `تم تسجيل دخول (IN) للعامل ${selected.operator_name} الساعة ${hhmm}`
          : `Clocked IN ${selected.operator_name} at ${hhmm}`
        : isAr
        ? `تم تسجيل خروج (OUT) الساعة ${hhmm} وحفظ الإنتاج (${finalProduced} قطعة · هالك ${rejectQty})`
        : `Clocked OUT at ${hhmm} & saved (${finalProduced} pcs · ${rejectQty} reject)`
    );
  };

  const handleAddWorker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const code = newMachine.trim() || `M-${operators.length + 1}`;
    const entry: OperatorDailyEntry = {
      machine_code: code,
      operator_code: `OPR-${operators.length + 1}`,
      operator_name: newName.trim(),
      biometric_id: newBioId.trim() || `FP-${1001 + operators.length}`,
      line_code: newLine,
      checked_in: true,
      target_qty: 100,
      produced_qty: 0,
      pass_qty: 0,
      reject_qty: 0,
      logged_today: false,
    };
    const next = [entry, ...operators];
    setOperators(next);
    setMachineScale(next.length);
    setSelectedCode(entry.machine_code);
    setNewName("");
    setNewMachine(`M-${next.length + 1}`);
    setNewBioId(`FP-${1001 + next.length}`);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setSavedBanner(isAr ? `تمت إضافة العامل ${entry.operator_name} (${entry.machine_code})` : `Added operator ${entry.operator_name} (${entry.machine_code})`);
  };

  const handleDeleteWorker = (machineCode: string) => {
    if (operators.length <= 1) return;
    const next = operators.filter((o) => o.machine_code !== machineCode);
    setOperators(next);
    setMachineScale(next.length);
    if (selectedCode === machineCode) setSelectedCode(next[0].machine_code);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setSavedBanner(isAr ? `تم حذف الماكينة ${machineCode}` : `Removed machine ${machineCode}`);
  };

  const handleSave = () => {
    const finalProduced = Math.max(produced, passQty + rejectQty);
    const next = operators.map((o) =>
      o.machine_code === selected.machine_code
        ? {
            ...o,
            produced_qty: finalProduced,
            pass_qty: passQty,
            reject_qty: rejectQty,
            logged_today: true,
          }
        : o
    );
    setOperators(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    const grade = computeGrade({
      ...selected,
      produced_qty: finalProduced,
      pass_qty: passQty,
      reject_qty: rejectQty,
    });
    const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setLastSavedAt(`${selectedDate} · ${nowTime}`);
    setSavedBanner(
      isAr
        ? `تم حفظ ${selected.machine_code} (${selected.operator_name}) بتاريخ ${selectedDate} الساعة ${nowTime} — أنتج: ${finalProduced} | سليم: ${passQty} | هالك: ${rejectQty} | المستوى: ${grade}`
        : `Saved ${selected.machine_code} on ${selectedDate} at ${nowTime} — Produced: ${finalProduced} | Pass: ${passQty} | Reject: ${rejectQty} | Grade: ${grade}`
    );
  };

  const handlePrintOperatorReport = () => {
    const effPct = selected.target_qty > 0 ? ((produced / selected.target_qty) * 100).toFixed(1) : "0";
    const qualPct = produced > 0 ? ((passQty / produced) * 100).toFixed(1) : "0";
    const win = window.open("", "_blank", "width=720,height=520");
    if (!win) return;
    win.document.write(`
      <html dir="${isAr ? "rtl" : "ltr"}">
        <head><title>${selected.machine_code} - ${selected.operator_name}</title></head>
        <body style="font-family:system-ui,sans-serif;padding:24px;color:#0f172a;">
          <h2 style="margin:0 0 6px;">${isAr ? "تقرير أداء عامل يومي — Garment Planet OS" : "Daily Operator Performance Report"}</h2>
          <div style="color:#475569;font-size:13px;margin-bottom:16px;">
            ${selected.operator_name} · ${selected.machine_code} · ${selected.biometric_id} · ${selected.line_code} · <strong>${selectedDate}</strong>
          </div>
          <table style="width:100%;border-collapse:collapse;font-size:13px;">
            <tr><th style="border:1px solid #cbd5e1;padding:8px;text-align:start;">${isAr ? "الحضور (بصمة)" : "Attendance"}</th><td style="border:1px solid #cbd5e1;padding:8px;">${selected.checked_in ? (isAr ? "حاضر" : "Present") : (isAr ? "غائب" : "Absent")}</td></tr>
            <tr><th style="border:1px solid #cbd5e1;padding:8px;text-align:start;">${isAr ? "إجمالي الإنتاج" : "Produced"}</th><td style="border:1px solid #cbd5e1;padding:8px;">${produced} / ${selected.target_qty} (${effPct}%)</td></tr>
            <tr><th style="border:1px solid #cbd5e1;padding:8px;text-align:start;">${isAr ? "سليم كواليتي" : "QC Pass"}</th><td style="border:1px solid #cbd5e1;padding:8px;">${passQty} (${qualPct}%)</td></tr>
            <tr><th style="border:1px solid #cbd5e1;padding:8px;text-align:start;">${isAr ? "الهالك" : "Reject"}</th><td style="border:1px solid #cbd5e1;padding:8px;">${rejectQty}</td></tr>
            <tr><th style="border:1px solid #cbd5e1;padding:8px;text-align:start;">${isAr ? "المستوى" : "Grade"}</th><td style="border:1px solid #cbd5e1;padding:8px;"><strong>${selectedGrade}</strong></td></tr>
          </table>
          <script>window.onload=function(){window.print();}</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  const selectedGrade = computeGrade({
    ...selected,
    produced_qty: Math.max(produced, passQty + rejectQty),
    pass_qty: passQty,
    reject_qty: rejectQty,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">
            {isAr
              ? "تسجيل إنتاج الـ 80 ماكينة السريع (بصمة + كواليتي)"
              : "80-Machine Quick Daily Check-In (Biometric + QC)"}
          </h1>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            {isAr
              ? "3 ضغطات فقط لكل عامل: اختر الماكينة ← عدّل الأرقام بأزرار اللمس ← اضغط حفظ. يُحسب المستوى والجودة تلقائياً."
              : "3 taps per operator: pick machine -> tap counters -> Save. Daily skill grade & quality rate update automatically."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 font-mono-kpi text-xs">
          <label className="flex items-center gap-1.5 rounded border px-2.5 py-1" style={{ borderColor: "var(--border-subtle)" }}>
            <span style={{ color: "var(--text-muted)" }}>{isAr ? "العدد:" : "Scale:"}</span>
            <input
              type="number"
              min={1}
              max={500}
              value={machineScale}
              onChange={(e) => {
                const nextCount = Math.max(1, Math.min(500, Number(e.target.value) || 1));
                setMachineScale(nextCount);
                const rebuilt = buildOperators(nextCount);
                setOperators(rebuilt);
                setSelectedCode(rebuilt[0].machine_code);
                try {
                  localStorage.setItem(STORAGE_KEY, JSON.stringify(rebuilt));
                } catch {
                  // ignore
                }
              }}
              className="w-14 bg-transparent text-center font-bold text-amber-400 outline-none"
            />
          </label>
          <span className="flex items-center gap-1.5 rounded border px-2.5 py-1.5" style={{ borderColor: "var(--border-subtle)" }}>
            <Fingerprint className="h-3.5 w-3.5 text-amber-400" />
            {stats.presentCount}/{operators.length} {isAr ? "حضور بصمة" : "Present"}
          </span>
          <span className="flex items-center gap-1.5 rounded border px-2.5 py-1.5" style={{ borderColor: "var(--border-subtle)" }}>
            <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
            {stats.loggedCount}/{operators.length} {isAr ? "تم تسجيله" : "Logged"}
          </span>
        </div>
      </div>

      {/* Add Real Worker (Full CRUD) */}
      <form onSubmit={handleAddWorker} className="card-industrial grid grid-cols-2 gap-2.5 p-4 md:grid-cols-6">
        <div className="col-span-2">
          <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            {isAr ? "إضافة عامل حقيقي جديد (الاسم)" : "Add New Operator (Name)"}
          </label>
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={isAr ? "مثال: محمود السيد" : "e.g. Mahmoud El-Sayed"}
            className="mt-1 w-full rounded border px-2.5 py-1.5 text-xs"
            style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
          />
        </div>
        <div>
          <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>{isAr ? "كود الماكينة" : "Machine"}</label>
          <input
            value={newMachine}
            onChange={(e) => setNewMachine(e.target.value)}
            className="font-mono-kpi mt-1 w-full rounded border px-2.5 py-1.5 text-xs"
            style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
          />
        </div>
        <div>
          <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>{isAr ? "رقم البصمة" : "Biometric ID"}</label>
          <input
            value={newBioId}
            onChange={(e) => setNewBioId(e.target.value)}
            className="font-mono-kpi mt-1 w-full rounded border px-2.5 py-1.5 text-xs"
            style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
          />
        </div>
        <div>
          <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>{isAr ? "الخط" : "Line"}</label>
          <select
            value={newLine}
            onChange={(e) => setNewLine(e.target.value)}
            className="font-mono-kpi mt-1 w-full rounded border px-2.5 py-1.5 text-xs"
            style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
          >
            <option value="LINE-01">LINE-01</option>
            <option value="LINE-02">LINE-02</option>
            <option value="LINE-03">LINE-03</option>
            <option value="LINE-04">LINE-04</option>
          </select>
        </div>
        <div className="flex items-end">
          <button type="submit" className="btn-accent flex w-full items-center justify-center gap-1.5 rounded px-3 py-1.5 text-xs">
            <UserPlus className="h-3.5 w-3.5" /> {isAr ? "إضافة عامل" : "Add Worker"}
          </button>
        </div>
      </form>

      {/* Mode Switcher + Date Picker Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveMode("end_of_day")}
            className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-bold transition-all ${
              activeMode === "end_of_day" ? "bg-amber-400 text-slate-950 border-amber-400" : ""
            }`}
            style={activeMode !== "end_of_day" ? { borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" } : undefined}
          >
            <UserCheck className="h-4 w-4" />
            {isAr ? "تقفيل الإنتاج والأداء (آخر اليوم)" : "End-of-Shift Production & QC"}
          </button>
          <button
            onClick={() => setActiveMode("attendance")}
            className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-bold transition-all ${
              activeMode === "attendance" ? "bg-amber-400 text-slate-950 border-amber-400" : ""
            }`}
            style={activeMode !== "attendance" ? { borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" } : undefined}
          >
            <Fingerprint className="h-4 w-4" />
            {isAr ? "البصمة: حضور وانصراف فقط" : "Biometric Attendance Only"}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="font-mono-kpi rounded-lg border px-3 py-2 text-xs font-bold"
            style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
          />
          <button
            type="button"
            onClick={handlePrintOperatorReport}
            className="flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold"
            style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
          >
            <Printer className="h-3.5 w-3.5 text-amber-400" />
            {isAr ? "تقرير العامل" : "Operator Report"}
          </button>
        </div>
      </div>

      {/* Live Shift KPI Bar */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="card-industrial p-3.5">
          <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            {isAr ? "إجمالي الإنتاج المسجل" : "Total Produced"}
          </div>
          <div className="font-mono-kpi mt-1 text-2xl font-bold">{stats.totalProduced}</div>
        </div>
        <div className="card-industrial p-3.5">
          <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            {isAr ? "سليم عدّى الكواليتي" : "QC Passed (Grade A)"}
          </div>
          <div className="font-mono-kpi mt-1 text-2xl font-bold text-emerald-400">{stats.totalPass}</div>
        </div>
        <div className="card-industrial p-3.5">
          <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            {isAr ? "إجمالي الهالك" : "Total Reject / Waste"}
          </div>
          <div className="font-mono-kpi mt-1 text-2xl font-bold text-red-400">{stats.totalReject}</div>
        </div>
        <div className="card-industrial p-3.5">
          <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            {isAr ? "نسبة الجودة الكلية" : "Shift Quality Pass %"}
          </div>
          <div className="font-mono-kpi mt-1 text-2xl font-bold text-amber-400">
            {stats.qualityPct.toFixed(1)}%
          </div>
        </div>
      </div>

      {activeMode === "attendance" ? (
        <div className="card-industrial p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: "var(--border-subtle)" }}>
            <div>
              <h2 className="text-base font-extrabold">
                {isAr ? "سجل بصمة الحضور والانصراف (منفصل تماماً عن الإنتاج)" : "Biometric Check-In / Out Log (Separated from Production)"}
              </h2>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                {isAr
                  ? "يُحدّث تلقائياً من جهاز البصمة (ZKTeco / Hikvision) أو بالضغط على العامل لتعديل حالته."
                  : "Synced automatically from biometric terminals (ZKTeco / Hikvision) or toggle manually."}
              </p>
            </div>
            <span className="font-mono-kpi text-xs font-bold text-emerald-400">
              {stats.presentCount} / 80 {isAr ? "حاضر" : "Present"}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-8">
            {filtered.map((op) => (
              <button
                key={op.machine_code}
                onClick={() => {
                  const next = operators.map((item) =>
                    item.machine_code === op.machine_code
                      ? { ...item, checked_in: !item.checked_in }
                      : item
                  );
                  setOperators(next);
                  try {
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
                  } catch {
                    // ignore
                  }
                }}
                className="rounded-lg border p-2.5 text-start transition-all"
                style={{
                  borderColor: op.checked_in ? "#22c55e" : "#ef4444",
                  backgroundColor: op.checked_in ? "rgba(34, 197, 94, 0.10)" : "rgba(239, 68, 68, 0.08)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-kpi text-xs font-bold">{op.machine_code}</span>
                  <span className={`text-[10px] font-bold ${op.checked_in ? "text-emerald-400" : "text-red-400"}`}>
                    {op.checked_in ? (isAr ? "حاضر" : "IN") : isAr ? "غائب" : "OUT"}
                  </span>
                </div>
                <div className="mt-1 truncate text-[11px]">{op.operator_name}</div>
                <div className="font-mono-kpi text-[10px]" style={{ color: "var(--text-muted)" }}>
                  {op.biometric_id}
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Main 3-Tap Touch Console */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        {/* Left: Touch Counter Console */}
        <div className="card-industrial space-y-4 p-5 lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: "var(--border-subtle)" }}>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-amber-500/20 px-2 py-0.5 font-mono-kpi text-xs font-bold text-amber-400">
                  {selected.machine_code}
                </span>
                <span className="font-mono-kpi text-xs" style={{ color: "var(--text-muted)" }}>
                  {selected.biometric_id} · {selected.line_code}
                </span>
              </div>
              <h2 className="mt-1 text-lg font-extrabold">{selected.operator_name}</h2>
              <button
                onClick={() => handleDeleteWorker(selected.machine_code)}
                type="button"
                className="mt-1 inline-flex items-center gap-1 text-[11px] text-red-400 hover:underline"
              >
                <Trash2 className="h-3 w-3" /> {isAr ? "حذف العامل" : "Remove"}
              </button>
              {lastSavedAt && (
                <div className="mt-1 font-mono-kpi text-[10px]" style={{ color: "var(--text-muted)" }}>
                  {isAr ? `آخر حفظ: ${lastSavedAt}` : `Last saved: ${lastSavedAt}`}
                </div>
              )}
              <div className="mt-2 h-2 w-44 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all"
                  style={{ width: `${Math.min(100, Math.round((produced / Math.max(selected.target_qty, 1)) * 100))}%` }}
                />
              </div>
            </div>
            <div className="text-center">
              <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                {isAr ? "المستوى اليوم" : "Daily Grade"}
              </div>
              <div
                className={`font-mono-kpi mt-0.5 inline-flex h-10 w-10 items-center justify-center rounded-lg text-lg font-black ${
                  selectedGrade === "A"
                    ? "bg-emerald-500/20 text-emerald-400"
                    : selectedGrade === "B"
                    ? "bg-amber-500/20 text-amber-400"
                    : selectedGrade === "C"
                    ? "bg-red-500/20 text-red-400"
                    : "bg-slate-500/20 text-slate-400"
                }`}
              >
                {selectedGrade}
              </div>
            </div>
          </div>

          {/* 1-Tap IN / OUT Attendance Bar */}
          <div
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3.5"
            style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
          >
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="font-medium" style={{ color: "var(--text-secondary)" }}>
                {isAr ? "الحضور والانصراف السريع:" : "Quick IN / OUT:"}
              </span>
              <span
                className="font-mono-kpi rounded border px-2 py-0.5 text-[11px]"
                style={{
                  backgroundColor: selected.check_in_time ? "var(--success-soft)" : "var(--bg-surface)",
                  borderColor: selected.check_in_time ? "var(--success-border)" : "var(--border-subtle)",
                  color: selected.check_in_time ? "var(--success-ink)" : "var(--text-muted)",
                }}
              >
                <bdi dir="ltr">IN: {selected.check_in_time ?? "—"}</bdi>
              </span>
              <span
                className="font-mono-kpi rounded border px-2 py-0.5 text-[11px]"
                style={{
                  backgroundColor: selected.check_out_time ? "var(--info-soft)" : "var(--bg-surface)",
                  borderColor: selected.check_out_time ? "var(--info-border)" : "var(--border-subtle)",
                  color: selected.check_out_time ? "var(--info-ink)" : "var(--text-muted)",
                }}
              >
                <bdi dir="ltr">OUT: {selected.check_out_time ?? "—"}</bdi>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handlePunchInOut("IN")}
                className="btn-brand flex h-8 items-center gap-1.5 px-3.5 text-xs"
              >
                <Fingerprint className="h-3.5 w-3.5" />
                {isAr ? "تسجيل دخول (IN)" : "Clock IN"}
              </button>
              <button
                type="button"
                onClick={() => handlePunchInOut("OUT")}
                className="btn-secondary flex h-8 items-center gap-1.5 px-3.5 text-xs"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {isAr ? "خروج + حفظ (OUT)" : "Clock OUT & Save"}
              </button>
            </div>
          </div>

          {/* 3 Big Touch Steppers */}
          <div className="space-y-3">
            {/* Produced */}
            <div className="rounded-lg border p-3.5" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-bold text-amber-400">
                    {isAr ? "1. أنتج قد إيه (الإجمالي)" : "1. Total Produced"}
                  </div>
                  <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {isAr ? `الهدف اليومي: ${selected.target_qty} قطعة` : `Daily Target: ${selected.target_qty} pcs`}
                  </div>
                </div>
                <div className="font-mono-kpi text-3xl font-black">{produced}</div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => updateCounts(produced - 5, passQty, rejectQty)} className="rounded border px-3 py-2 text-xs font-bold" style={{ borderColor: "var(--border-subtle)" }}>
                  <Minus className="inline h-3.5 w-3.5" /> 5
                </button>
                <button onClick={() => updateCounts(produced - 1, passQty, rejectQty)} className="rounded border px-3 py-2 text-xs font-bold" style={{ borderColor: "var(--border-subtle)" }}>
                  -1
                </button>
                <button onClick={() => updateCounts(produced + 1, passQty + 1, rejectQty)} className="rounded border px-3 py-2 text-xs font-bold" style={{ borderColor: "var(--border-subtle)" }}>
                  +1
                </button>
                <button onClick={() => updateCounts(produced + 10, passQty + 10, rejectQty)} className="rounded bg-amber-500/20 px-4 py-2 text-xs font-bold text-amber-400">
                  <Plus className="inline h-3.5 w-3.5" /> 10
                </button>
                <button onClick={() => updateCounts(produced + 25, passQty + 25, rejectQty)} className="rounded bg-amber-500/20 px-4 py-2 text-xs font-bold text-amber-400">
                  +25
                </button>
                <button
                  onClick={() => updateCounts(produced, produced, 0)}
                  className="ms-auto flex items-center gap-1 rounded bg-emerald-500/20 px-3 py-2 text-xs font-bold text-emerald-400"
                >
                  <Sparkles className="h-3.5 w-3.5" /> {isAr ? "الكل سليم" : "All Good"}
                </button>
              </div>
            </div>

            {/* QC Pass */}
            <div className="rounded-lg border p-3.5" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-bold text-emerald-400">
                  {isAr ? "2. سليم عدّى الكواليتي (Grade-A)" : "2. QC Passed (Grade-A)"}
                </div>
                <div className="font-mono-kpi text-3xl font-black text-emerald-400">{passQty}</div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => updateCounts(produced, passQty - 5, rejectQty)} className="rounded border px-3 py-2 text-xs font-bold" style={{ borderColor: "var(--border-subtle)" }}>
                  -5
                </button>
                <button onClick={() => updateCounts(produced, passQty - 1, rejectQty + 1)} className="rounded border px-3 py-2 text-xs font-bold" style={{ borderColor: "var(--border-subtle)" }}>
                  -1 ({isAr ? "نقل لهالك" : "to reject"})
                </button>
                <button onClick={() => updateCounts(Math.max(produced, passQty + 1 + rejectQty), passQty + 1, rejectQty)} className="rounded bg-emerald-500/20 px-4 py-2 text-xs font-bold text-emerald-400">
                  +1
                </button>
                <button onClick={() => updateCounts(Math.max(produced, passQty + 10 + rejectQty), passQty + 10, rejectQty)} className="rounded bg-emerald-500/20 px-4 py-2 text-xs font-bold text-emerald-400">
                  +10
                </button>
              </div>
            </div>

            {/* Reject / Waste */}
            <div className="rounded-lg border p-3.5" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-sm font-bold text-red-400">
                  <AlertTriangle className="h-4 w-4" />
                  {isAr ? "3. الهالك / المرفوض (Reject)" : "3. Reject / Waste"}
                </div>
                <div className="font-mono-kpi text-3xl font-black text-red-400">{rejectQty}</div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => updateCounts(produced, passQty, rejectQty - 1)} className="rounded border px-3 py-2 text-xs font-bold" style={{ borderColor: "var(--border-subtle)" }}>
                  -1
                </button>
                <button onClick={() => updateCounts(Math.max(produced, passQty + rejectQty + 1), Math.max(0, passQty - 1), rejectQty + 1)} className="rounded bg-red-500/20 px-4 py-2 text-xs font-bold text-red-400">
                  +1 {isAr ? "هالك" : "Reject"}
                </button>
                <button onClick={() => updateCounts(Math.max(produced, passQty + rejectQty + 5), Math.max(0, passQty - 5), rejectQty + 5)} className="rounded bg-red-500/20 px-4 py-2 text-xs font-bold text-red-400">
                  +5
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={handleSave}
            className="btn-accent flex w-full items-center justify-center gap-2 rounded-lg py-4 text-base font-extrabold"
          >
            <CheckCircle2 className="h-5 w-5" />
            {isAr ? "حفظ سجل اليوم وتحديث المستوى" : "SAVE DAILY LOG & UPDATE GRADE"}
          </button>

          {savedBanner && (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 font-mono-kpi text-xs text-emerald-400">
              {savedBanner}
            </div>
          )}
        </div>

        {/* Right: Line Summary Chart */}
        <div className="card-industrial flex flex-col justify-between p-4 lg:col-span-2">
          <div>
            <h2 className="text-sm font-bold">
              {isAr ? "أداء الخطوط الأربعة (سليم مقابل هالك)" : "4-Line Output (QC Pass vs. Reject)"}
            </h2>
            <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              {isAr ? "تحديث فوري مع كل عملية حفظ من الماكينات الـ 80" : "Updates live as operators submit from the 80 machines"}
            </p>
          </div>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={lineChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#242e40" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: "#11161f", borderColor: "#242e40", color: "#f1f5f9", fontSize: "12px" }} />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="Pass" stackId="a" fill="#22c55e" />
                <Bar dataKey="Reject" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 80-Machine Grid Picker */}
      <div className="card-industrial p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {["ALL", "LINE-01", "LINE-02", "LINE-03", "LINE-04"].map((ln) => (
              <button
                key={ln}
                onClick={() => setLineFilter(ln)}
                className={`rounded px-2.5 py-1 font-mono-kpi text-xs font-bold ${
                  lineFilter === ln ? "bg-amber-400 text-slate-950" : "border"
                }`}
                style={lineFilter !== ln ? { borderColor: "var(--border-subtle)" } : undefined}
              >
                {ln}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute start-2.5 top-2 h-3.5 w-3.5" style={{ color: "var(--text-muted)" }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isAr ? "ابحث برقم الماكينة أو الاسم..." : "Search M-01, name, FP ID..."}
              className="w-full rounded border py-1.5 pe-3 ps-8 text-xs"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-8">
          {filtered.map((op) => {
            const active = op.machine_code === selectedCode;
            const grade = computeGrade(op);
            return (
              <button
                key={op.machine_code}
                onClick={() => setSelectedCode(op.machine_code)}
                className="rounded-lg border p-2 text-start transition-all"
                style={{
                  borderColor: active ? "#f5b800" : "var(--border-subtle)",
                  backgroundColor: active ? "rgba(245, 184, 0, 0.14)" : "var(--bg-elevated)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-kpi text-xs font-bold">{op.machine_code}</span>
                  <span
                    className={`font-mono-kpi text-[10px] font-black ${
                      grade === "A"
                        ? "text-emerald-400"
                        : grade === "B"
                        ? "text-amber-400"
                        : grade === "C"
                        ? "text-red-400"
                        : "text-slate-500"
                    }`}
                  >
                    {grade}
                  </span>
                </div>
                <div className="mt-1 truncate text-[11px] font-medium">{op.operator_name}</div>
                <div className="mt-0.5 font-mono-kpi text-[10px]" style={{ color: "var(--text-muted)" }}>
                  {op.logged_today ? `${op.pass_qty}✓ / ${op.reject_qty}✗` : isAr ? "لم يُسجل" : "Pending"}
                </div>
              </button>
            );
          })}
        </div>
      </div>
        </>
      )}
    </div>
  );
}
