"use client";

import React, { useMemo, useState } from "react";

interface Assumptions {
  machines: number;
  pcsPerMachineDay: number;
  workDays: number;
  fabricCostPerPc: number;
  laborPerMachineMonth: number;
  markerEffNow: number;
  markerEffGain: number;
  rejectNow: number;
  rejectCutPct: number;
  lineEffNow: number;
  lineEffGain: number;
}

const DEFAULTS: Assumptions = {
  machines: 80,
  pcsPerMachineDay: 45,
  workDays: 26,
  fabricCostPerPc: 85,
  laborPerMachineMonth: 8000,
  markerEffNow: 82,
  markerEffGain: 2,
  rejectNow: 4,
  rejectCutPct: 25,
  lineEffNow: 55,
  lineEffGain: 3,
};

function fmt(n: number) {
  return Math.round(n).toLocaleString("en-US");
}

function Field({
  label,
  value,
  onChange,
  suffix,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  suffix?: string;
}) {
  return (
    <label className="block">
      <span className="label-control">{label}</span>
      <div className="relative">
        <input
          type="number"
          min={0}
          value={value}
          onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
          className="input-control font-mono-kpi w-full px-2.5 py-1.5 text-xs"
        />
        {suffix && (
          <span
            className="pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2 text-[10px]"
            style={{ color: "var(--text-muted)" }}
          >
            {suffix}
          </span>
        )}
      </div>
    </label>
  );
}

export function RoiCalculator({ isAr }: { isAr: boolean }) {
  const [a, setA] = useState<Assumptions>(DEFAULTS);
  const set = <K extends keyof Assumptions>(k: K, v: number) => setA((p) => ({ ...p, [k]: v }));

  const r = useMemo(() => {
    const pieces = a.machines * a.pcsPerMachineDay * a.workDays;
    const fabricSpend = pieces * a.fabricCostPerPc;
    const laborSpend = a.machines * a.laborPerMachineMonth;
    const effAfter = Math.min(99, a.markerEffNow + a.markerEffGain);
    const fabricSaved = a.markerEffNow > 0 ? fabricSpend * (1 - a.markerEffNow / effAfter) : 0;
    const unitCost = a.fabricCostPerPc + (pieces > 0 ? laborSpend / pieces : 0);
    const rejectsAvoided = pieces * (a.rejectNow / 100) * (a.rejectCutPct / 100);
    const rejectSaved = rejectsAvoided * unitCost;
    const lineAfter = Math.min(99, a.lineEffNow + a.lineEffGain);
    const laborSaved = a.lineEffNow > 0 ? laborSpend * (1 - a.lineEffNow / lineAfter) : 0;
    const monthly = fabricSaved + rejectSaved + laborSaved;
    const baseCost = fabricSpend + laborSpend;
    return {
      pieces,
      fabricSaved,
      rejectSaved,
      rejectsAvoided,
      laborSaved,
      monthly,
      annual: monthly * 12,
      pctOfCost: baseCost > 0 ? (monthly / baseCost) * 100 : 0,
      perPiece: pieces > 0 ? monthly / pieces : 0,
      fabricPct: fabricSpend > 0 ? (fabricSaved / fabricSpend) * 100 : 0,
    };
  }, [a]);

  const bars = [
    { label: isAr ? "هالك القماش (كفاءة الماركر)" : "Fabric waste (marker efficiency)", v: r.fabricSaved },
    { label: isAr ? "خفض المرفوض وإعادة التشغيل" : "Fewer rejects and rework", v: r.rejectSaved },
    { label: isAr ? "كفاءة الخطوط وتقليل الوقت الضائع" : "Line efficiency and idle time", v: r.laborSaved },
  ];
  const maxBar = Math.max(...bars.map((b) => b.v), 1);

  const kpis = [
    { label: isAr ? "إنتاج شهري تقديري" : "Estimated monthly output", value: `${fmt(r.pieces)} ${isAr ? "قطعة" : "pcs"}` },
    { label: isAr ? "وفر القماش" : "Fabric saved", value: `${r.fabricPct.toFixed(1)}%` },
    { label: isAr ? "قطع مرفوضة يتم تجنبها" : "Rejects avoided", value: `${fmt(r.rejectsAvoided)} ${isAr ? "قطعة/شهر" : "pcs/mo"}` },
    { label: isAr ? "وفر لكل قطعة" : "Saving per piece", value: `${r.perPiece.toFixed(2)} EGP` },
    { label: isAr ? "من إجمالي تكلفة الإنتاج" : "Of total production cost", value: `${r.pctOfCost.toFixed(1)}%` },
  ];

  return (
    <section id="roi" className="mx-auto max-w-7xl px-4 pb-14 lg:px-8">
      <div className="card-industrial overflow-hidden p-6 lg:p-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            <span
              className="font-mono-kpi inline-block rounded-md border px-2.5 py-1 text-[11px] font-medium"
              style={{
                backgroundColor: "var(--accent-soft)",
                borderColor: "var(--accent-border)",
                color: "var(--accent-ink)",
              }}
            >
              {isAr ? "حاسبة الوفر بأرقام واقعية" : "Realistic savings estimator"}
            </span>
            <h2 className="text-2xl font-semibold leading-tight">
              {isAr ? "كم يوفر Garment Planet لمصنعك؟" : "What could Garment Planet save your factory?"}
            </h2>
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
              {isAr
                ? "الحساب مبني على افتراضات متحفظة: تحسن كفاءة الماركر بنقطتين، خفض المرفوض بالربع، وتحسن كفاءة الخطوط بثلاث نقاط. عدّل الأرقام لتطابق مصنعك."
                : "Built on conservative assumptions: a 2-point marker efficiency gain, a quarter fewer rejects and a 3-point line efficiency gain. Adjust the numbers to match your factory."}
            </p>

            <div>
              <div className="flex items-center justify-between text-xs font-medium">
                <span>{isAr ? "عدد ماكينات الحياكة" : "Sewing machines"}</span>
                <span className="font-mono-kpi text-lg font-semibold" style={{ color: "var(--accent-ink)" }}>
                  {a.machines}
                </span>
              </div>
              <input
                type="range"
                min={20}
                max={300}
                step={10}
                value={a.machines}
                aria-label={isAr ? "عدد ماكينات الحياكة" : "Sewing machines"}
                onChange={(e) => set("machines", Number(e.target.value))}
                className="mt-2 w-full accent-[var(--accent)]"
              />
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                {isAr ? "الافتراضات (قابلة للتعديل)" : "Assumptions (editable)"}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <Field label={isAr ? "قطعة/ماكينة/يوم" : "Pcs / machine / day"} value={a.pcsPerMachineDay} onChange={(v) => set("pcsPerMachineDay", v)} />
                <Field label={isAr ? "أيام العمل/شهر" : "Work days / month"} value={a.workDays} onChange={(v) => set("workDays", v)} />
                <Field label={isAr ? "تكلفة قماش/قطعة" : "Fabric cost / pc"} value={a.fabricCostPerPc} onChange={(v) => set("fabricCostPerPc", v)} suffix="EGP" />
                <Field label={isAr ? "أجر/ماكينة/شهر" : "Labor / machine / mo"} value={a.laborPerMachineMonth} onChange={(v) => set("laborPerMachineMonth", v)} suffix="EGP" />
                <Field label={isAr ? "كفاءة الماركر الحالية" : "Marker eff. now"} value={a.markerEffNow} onChange={(v) => set("markerEffNow", v)} suffix="%" />
                <Field label={isAr ? "تحسن الماركر" : "Marker gain"} value={a.markerEffGain} onChange={(v) => set("markerEffGain", v)} suffix="pts" />
                <Field label={isAr ? "نسبة المرفوض الحالية" : "Reject rate now"} value={a.rejectNow} onChange={(v) => set("rejectNow", v)} suffix="%" />
                <Field label={isAr ? "خفض المرفوض" : "Reject reduction"} value={a.rejectCutPct} onChange={(v) => set("rejectCutPct", v)} suffix="%" />
                <Field label={isAr ? "كفاءة الخطوط الحالية" : "Line eff. now"} value={a.lineEffNow} onChange={(v) => set("lineEffNow", v)} suffix="%" />
                <Field label={isAr ? "تحسن الخطوط" : "Line gain"} value={a.lineEffGain} onChange={(v) => set("lineEffGain", v)} suffix="pts" />
              </div>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-3">
            <div
              className="rounded-lg border p-4"
              style={{ borderColor: "var(--accent-border)", backgroundColor: "var(--accent-soft)" }}
            >
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-[11px] font-medium" style={{ color: "var(--accent-ink)" }}>
                    {isAr ? "الوفر الشهري المتوقع" : "Estimated monthly saving"}
                  </div>
                  <div className="font-mono-kpi mt-1 text-2xl font-semibold" style={{ color: "var(--accent-ink)" }}>
                    <bdi dir="ltr">{fmt(r.monthly)} EGP</bdi>
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
                    {isAr ? "الوفر السنوي" : "Annual saving"}
                  </div>
                  <div className="font-mono-kpi mt-1 text-2xl font-semibold">
                    <bdi dir="ltr">{fmt(r.annual)} EGP</bdi>
                  </div>
                </div>
              </div>
            </div>

            <div
              className="space-y-3 rounded-lg border p-4"
              style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
            >
              <div className="text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
                {isAr ? "من أين يأتي الوفر (شهرياً)" : "Where the saving comes from (monthly)"}
              </div>
              {bars.map((b) => (
                <div key={b.label} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span style={{ color: "var(--text-secondary)" }}>{b.label}</span>
                    <span className="font-mono-kpi">
                      <bdi dir="ltr">{fmt(b.v)} EGP</bdi>
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: "var(--bg-surface)" }}>
                    <div
                      className="h-full rounded-full transition-[width] duration-200 ease-[var(--ease-out)]"
                      style={{ width: `${(b.v / maxBar) * 100}%`, backgroundColor: "var(--accent)" }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {kpis.map((k) => (
                <div
                  key={k.label}
                  className="rounded-lg border p-3"
                  style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
                >
                  <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {k.label}
                  </div>
                  <div className="font-mono-kpi mt-1 text-sm font-semibold">
                    <bdi dir="ltr">{k.value}</bdi>
                  </div>
                </div>
              ))}
            </div>

            <p className="text-[11px] leading-relaxed" style={{ color: "var(--text-muted)" }}>
              {isAr
                ? "تقدير مبني على الافتراضات الظاهرة فقط وليس وعداً بنتيجة. النتائج الفعلية تختلف حسب المصنع والمنتج."
                : "An estimate based only on the assumptions shown, not a guaranteed result. Actual outcomes vary by factory and product."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
