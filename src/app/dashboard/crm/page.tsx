"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, Plus, Trash2, Users } from "lucide-react";
import { useApp } from "@/components/AppProvider";

interface BuyerDeal {
  id: string;
  buyer_name: string;
  country: string;
  style_inquiry: string;
  est_qty: number;
  est_value: number;
  stage: "lead" | "sampling" | "quoted" | "won";
}

const INITIAL_DEALS: BuyerDeal[] = [
  { id: "CRM-101", buyer_name: "Nordic Apparel Group", country: "Germany", style_inquiry: "220gsm Pique Polo (Spring '27)", est_qty: 12000, est_value: 165600, stage: "won" },
  { id: "CRM-102", buyer_name: "Pacific Heritage Denim", country: "USA", style_inquiry: "12oz Selvedge Straight Jean", est_qty: 8500, est_value: 208250, stage: "won" },
  { id: "CRM-103", buyer_name: "Maison Lumiere Paris", country: "France", style_inquiry: "320gsm Brushed Fleece Hoodie", est_qty: 6000, est_value: 114000, stage: "sampling" },
  { id: "CRM-104", buyer_name: "Gulf Retail Brands", country: "UAE", style_inquiry: "Kids Cotton Jersey Set", est_qty: 15000, est_value: 127500, stage: "quoted" },
];

export default function CrmPage() {
  const { locale } = useApp();
  const isAr = locale === "ar";
  const [deals, setDeals] = useState<BuyerDeal[]>(INITIAL_DEALS);
  const [buyerName, setBuyerName] = useState("");
  const [styleInquiry, setStyleInquiry] = useState("");
  const [estQty, setEstQty] = useState(5000);
  const [estValue, setEstValue] = useState(65000);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("stitchplant_crm_deals_v1");
      if (raw) setDeals(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  const persistDeals = (next: BuyerDeal[]) => {
    setDeals(next);
    try {
      localStorage.setItem("stitchplant_crm_deals_v1", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleAddDeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim()) return;
    persistDeals([
      {
        id: `CRM-${Math.floor(200 + Math.random() * 799)}`,
        buyer_name: buyerName.trim(),
        country: "Export",
        style_inquiry: styleInquiry.trim() || "Custom Apparel Style",
        est_qty: estQty,
        est_value: estValue,
        stage: "lead",
      },
      ...deals,
    ]);
    setBuyerName("");
    setStyleInquiry("");
  };

  const handleAdvanceStage = (id: string) => {
    const order: BuyerDeal["stage"][] = ["lead", "sampling", "quoted", "won"];
    persistDeals(
      deals.map((d) => {
        if (d.id !== id) return d;
        const nextIdx = Math.min(order.length - 1, order.indexOf(d.stage) + 1);
        return { ...d, stage: order[nextIdx] };
      })
    );
  };

  const handleDeleteDeal = (id: string) => {
    persistDeals(deals.filter((d) => d.id !== id));
  };

  const stages: { key: BuyerDeal["stage"]; ar: string; en: string }[] = [
    { key: "lead", ar: "عميل محتمل", en: "New Lead" },
    { key: "sampling", ar: "مرحلة العينات", en: "Sampling" },
    { key: "quoted", ar: "عرض سعر FOB/CM", en: "Quoted" },
    { key: "won", ar: "أمر تصدير مؤكد", en: "Won Order" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight">
          {isAr ? "إدارة العملاء والصفقات (Apparel CRM)" : "Apparel Buyers & Export CRM Pipeline"}
        </h1>
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          {isAr
            ? "متابعة عملاء التصدير والمحلي من أول طلب عينة حتى تسعير FOB/CM وتحويلها مباشرة إلى أمر تشغيل."
            : "Track export & local buyers from initial inquiry and sample approval through FOB/CM quoting to production orders."}
        </p>
      </div>

      <form onSubmit={handleAddDeal} className="card-industrial grid grid-cols-1 gap-3 p-4 md:grid-cols-5">
        <input
          value={buyerName}
          onChange={(e) => setBuyerName(e.target.value)}
          placeholder={isAr ? "اسم العميل / البراند" : "Buyer / Brand name"}
          className="rounded border px-3 py-2 text-xs"
          style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
        />
        <input
          value={styleInquiry}
          onChange={(e) => setStyleInquiry(e.target.value)}
          placeholder={isAr ? "الموديل المطلوب" : "Style / fabric inquiry"}
          className="rounded border px-3 py-2 text-xs"
          style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
        />
        <input
          type="number"
          value={estQty}
          onChange={(e) => setEstQty(Number(e.target.value))}
          placeholder="Qty"
          className="font-mono-kpi rounded border px-3 py-2 text-xs"
          style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
        />
        <input
          type="number"
          value={estValue}
          onChange={(e) => setEstValue(Number(e.target.value))}
          placeholder="Value $"
          className="font-mono-kpi rounded border px-3 py-2 text-xs"
          style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
        />
        <button type="submit" className="btn-accent flex items-center justify-center gap-1.5 rounded px-3 py-2 text-xs">
          <Plus className="h-3.5 w-3.5" /> {isAr ? "إضافة عميل / صفقة" : "Add Buyer Deal"}
        </button>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stages.map((st) => {
          const items = deals.filter((d) => d.stage === st.key);
          return (
            <div key={st.key} className="card-industrial flex flex-col p-3.5">
              <div className="mb-3 flex items-center justify-between border-b pb-2" style={{ borderColor: "var(--border-subtle)" }}>
                <span className="flex items-center gap-1.5 text-xs font-bold">
                  <Users className="h-3.5 w-3.5 text-amber-400" />
                  {isAr ? st.ar : st.en}
                </span>
                <span className="font-mono-kpi text-[11px]" style={{ color: "var(--text-muted)" }}>
                  {items.length}
                </span>
              </div>
              <div className="space-y-2.5">
                {items.map((d) => (
                  <div
                    key={d.id}
                    className="rounded border p-3 text-xs"
                    style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
                  >
                    <div className="font-bold">{d.buyer_name}</div>
                    <div className="mt-0.5 text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {d.style_inquiry}
                    </div>
                    <div className="mt-2 flex items-center justify-between font-mono-kpi text-[11px]">
                      <span>{d.est_qty.toLocaleString()} pcs</span>
                      <span className="font-bold text-emerald-400">${d.est_value.toLocaleString()}</span>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between border-t pt-2 text-[11px]" style={{ borderColor: "var(--border-subtle)" }}>
                      {d.stage !== "won" ? (
                        <button onClick={() => handleAdvanceStage(d.id)} className="inline-flex items-center gap-1 font-bold text-amber-400 hover:underline">
                          <ArrowRight className="h-3 w-3" /> {isAr ? "نقل للمرحلة التالية" : "Advance"}
                        </button>
                      ) : (
                        <span className="text-emerald-400 font-bold">{isAr ? "مؤكد" : "Won"}</span>
                      )}
                      <button onClick={() => handleDeleteDeal(d.id)} className="inline-flex items-center gap-1 text-red-400 hover:underline">
                        <Trash2 className="h-3 w-3" /> {isAr ? "حذف" : "Delete"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
