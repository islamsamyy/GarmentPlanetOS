"use client";

import React, { useEffect, useState } from "react";
import { Calculator, DollarSign, Plus, Trash2, TrendingUp } from "lucide-react";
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

interface LedgerEntry {
  id: string;
  date: string;
  account: string;
  description: string;
  type: "revenue" | "cogs" | "payroll" | "expense";
  amount: number;
  status: "posted" | "pending";
}

const INITIAL_ENTRIES: LedgerEntry[] = [
  { id: "INV-2026-881", date: "2026-12-21", account: "4010 · Export Sales (AR)", description: "Nordic Apparel Group · SO-EU-4410", type: "revenue", amount: 18450, status: "posted" },
  { id: "BILL-2026-412", date: "2026-12-21", account: "5010 · Fabric & Trims (AP)", description: "Delta Textile Mills · Cotton Pique Rolls", type: "cogs", amount: 7240, status: "posted" },
  { id: "PAY-2026-091", date: "2026-12-22", account: "5120 · Piece-Rate Payroll", description: "80-Machine Shift Accrual (Lines 01-04)", type: "payroll", amount: 3855, status: "posted" },
  { id: "SUB-2026-119", date: "2026-12-23", account: "5210 · Subcontracting (AP)", description: "Cairo Enzyme Wash House", type: "cogs", amount: 1420, status: "pending" },
  { id: "EXP-2026-044", date: "2026-12-24", account: "6010 · Factory Utilities & Overhead", description: "Power, Steam Boilers & Maintenance", type: "expense", amount: 1890, status: "posted" },
];

export default function AccountingPage() {
  const { locale } = useApp();
  const isAr = locale === "ar";
  const [entries, setEntries] = useState<LedgerEntry[]>(INITIAL_ENTRIES);
  const [desc, setDesc] = useState("");
  const [type, setType] = useState<LedgerEntry["type"]>("revenue");
  const [amount, setAmount] = useState(1200);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("stitchplant_accounting_v1");
      if (raw) setEntries(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  const persistEntries = (next: LedgerEntry[]) => {
    setEntries(next);
    try {
      localStorage.setItem("stitchplant_accounting_v1", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const revenue = entries.filter((e) => e.type === "revenue").reduce((s, e) => s + e.amount, 0);
  const cogs = entries.filter((e) => e.type === "cogs" || e.type === "payroll").reduce((s, e) => s + e.amount, 0);
  const expenses = entries.filter((e) => e.type === "expense").reduce((s, e) => s + e.amount, 0);
  const netProfit = revenue - cogs - expenses;

  const chartData = [
    { name: isAr ? "الإيرادات" : "Revenue", Amount: revenue },
    { name: isAr ? "تكلفة الإنتاج (COGM)" : "COGM & Payroll", Amount: cogs },
    { name: isAr ? "مصروفات تشغيل" : "OpEx", Amount: expenses },
    { name: isAr ? "صافي الربح" : "Net Profit", Amount: Math.max(netProfit, 0) },
  ];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!desc.trim()) return;
    persistEntries([
      {
        id: `JRN-${Math.floor(1000 + Math.random() * 9000)}`,
        date: "2026-12-26",
        account:
          type === "revenue"
            ? "4010 · Export Sales (AR)"
            : type === "payroll"
            ? "5120 · Piece-Rate Payroll"
            : type === "cogs"
            ? "5010 · Raw Materials (AP)"
            : "6010 · Factory OpEx",
        description: desc.trim(),
        type,
        amount,
        status: "posted",
      },
      ...entries,
    ]);
    setDesc("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight">
          {isAr ? "المحاسبة العامة والتكاليف (بديل Odoo Accounting)" : "General Ledger, COGM & Garment Accounting"}
        </h1>
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          {isAr
            ? "شجرة حسابات متكاملة، فواتير عملاء وموردين (AR/AP)، استحقاق أجور القطعة، وقائمة دخل لحظية مرتبطة بخطوط الإنتاج."
            : "AR/AP invoices, Chart of Accounts, piece-rate payroll accruals, and real-time P&L tied directly to factory COGM."}
        </p>
      </div>

      {/* P&L KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card-industrial p-4">
          <div className="flex items-center justify-between text-xs" style={{ color: "var(--text-muted)" }}>
            <span>{isAr ? "إجمالي الإيرادات (AR)" : "Total Revenue"}</span>
            <DollarSign className="h-4 w-4 text-sky-400" />
          </div>
          <div className="font-mono-kpi mt-2 text-2xl font-bold text-sky-400">${revenue.toLocaleString()}</div>
        </div>
        <div className="card-industrial p-4">
          <div className="text-xs" style={{ color: "var(--text-muted)" }}>
            {isAr ? "تكلفة البضاعة والأجور" : "COGM & Piece-Rate"}
          </div>
          <div className="font-mono-kpi mt-2 text-2xl font-bold text-amber-400">${cogs.toLocaleString()}</div>
        </div>
        <div className="card-industrial p-4">
          <div className="text-xs" style={{ color: "var(--text-muted)" }}>
            {isAr ? "مصروفات التشغيل" : "Operating Expenses"}
          </div>
          <div className="font-mono-kpi mt-2 text-2xl font-bold text-red-400">${expenses.toLocaleString()}</div>
        </div>
        <div className="card-industrial p-4">
          <div className="flex items-center justify-between text-xs" style={{ color: "var(--text-muted)" }}>
            <span>{isAr ? "صافي الربح" : "Net Profit"}</span>
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="font-mono-kpi mt-2 text-2xl font-bold text-emerald-400">${netProfit.toLocaleString()}</div>
        </div>
      </div>

      {/* Chart + Quick Journal Entry */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card-industrial p-4 lg:col-span-2">
          <h2 className="mb-3 text-sm font-bold">{isAr ? "ملخص قائمة الدخل (P&L)" : "Live Profit & Loss Breakdown ($)"}</h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#242e40" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: "#11161f", borderColor: "#242e40", color: "#f1f5f9", fontSize: "12px" }} />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="Amount" fill="#f5b800" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <form onSubmit={handleAdd} className="card-industrial space-y-3 p-4">
          <div className="flex items-center gap-2 border-b pb-2" style={{ borderColor: "var(--border-subtle)" }}>
            <Calculator className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-bold">{isAr ? "قيد محاسبي سريع" : "Post Journal Entry"}</h2>
          </div>
          <div>
            <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>{isAr ? "البيان" : "Description"}</label>
            <input
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder={isAr ? "فاتورة عميل / شراء خيوط..." : "Invoice or supplier bill..."}
              className="mt-1 w-full rounded border px-2.5 py-2 text-xs"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>{isAr ? "النوع" : "Type"}</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as LedgerEntry["type"])}
                className="mt-1 w-full rounded border px-2 py-2 text-xs"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              >
                <option value="revenue">{isAr ? "إيراد (AR)" : "Revenue"}</option>
                <option value="cogs">{isAr ? "خامات (AP)" : "COGS / AP"}</option>
                <option value="payroll">{isAr ? "أجور" : "Payroll"}</option>
                <option value="expense">{isAr ? "مصروف" : "OpEx"}</option>
              </select>
            </div>
            <div>
              <label className="text-[11px]" style={{ color: "var(--text-muted)" }}>{isAr ? "المبلغ ($)" : "Amount ($)"}</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="font-mono-kpi mt-1 w-full rounded border px-2 py-2 text-xs"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              />
            </div>
          </div>
          <button type="submit" className="btn-accent flex w-full items-center justify-center gap-1.5 rounded py-2 text-xs">
            <Plus className="h-3.5 w-3.5" /> {isAr ? "ترحيل القيد" : "Post Entry"}
          </button>
        </form>
      </div>

      {/* Accountant Formula & Double-Entry Guide */}
      <div className="card-industrial grid grid-cols-1 gap-3 p-4 text-xs md:grid-cols-3">
        <div className="rounded border p-3" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}>
          <div className="font-bold text-amber-400">{isAr ? "1. تكلفة البضاعة المصنعة (COGM)" : "1. Cost of Goods Manufactured"}</div>
          <div className="mt-1 font-mono-kpi text-[11px]" style={{ color: "var(--text-muted)" }}>
            COGM = Fabric + Trims + Piece-Rate Payroll + Overhead + Subcontract
          </div>
        </div>
        <div className="rounded border p-3" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}>
          <div className="font-bold text-sky-400">{isAr ? "2. مجمل الربح (Gross Profit)" : "2. Gross Profit"}</div>
          <div className="mt-1 font-mono-kpi text-[11px]" style={{ color: "var(--text-muted)" }}>
            Gross Profit = Export Revenue (AR) - COGM
          </div>
        </div>
        <div className="rounded border p-3" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}>
          <div className="font-bold text-emerald-400">{isAr ? "3. صافي الربح (Net Profit)" : "3. Net Profit"}</div>
          <div className="mt-1 font-mono-kpi text-[11px]" style={{ color: "var(--text-muted)" }}>
            Net Profit = Gross Profit - Factory OpEx
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="card-industrial overflow-hidden">
        <div className="border-b px-4 py-3" style={{ borderColor: "var(--border-subtle)" }}>
          <h2 className="text-sm font-bold">{isAr ? "دفتر اليومية العام" : "General Ledger Entries"}</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead style={{ backgroundColor: "var(--bg-elevated)", color: "var(--text-muted)" }}>
              <tr>
                <th className="px-4 py-2.5">Ref</th>
                <th className="px-4 py-2.5">Account</th>
                <th className="px-4 py-2.5">Description</th>
                <th className="px-4 py-2.5 text-right">Amount</th>
                <th className="px-4 py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "var(--border-subtle)" }}>
              {entries.map((row) => (
                <tr key={row.id}>
                  <td className="font-mono-kpi px-4 py-2.5 font-bold">{row.id}</td>
                  <td className="font-mono-kpi px-4 py-2.5 text-[11px]">{row.account}</td>
                  <td className="px-4 py-2.5">{row.description}</td>
                  <td
                    className={`font-mono-kpi px-4 py-2.5 text-right font-bold ${
                      row.type === "revenue" ? "text-emerald-400" : "text-amber-400"
                    }`}
                  >
                    {row.type === "revenue" ? "+" : "-"}${row.amount.toLocaleString()}
                  </td>
                  <td className="px-4 py-2.5 text-right uppercase font-mono-kpi text-[10px]">
                    <span className="me-2">{row.status}</span>
                    <button
                      onClick={() => persistEntries(entries.filter((x) => x.id !== row.id))}
                      className="text-red-400 hover:underline"
                      title={isAr ? "حذف القيد" : "Delete"}
                    >
                      <Trash2 className="inline h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
