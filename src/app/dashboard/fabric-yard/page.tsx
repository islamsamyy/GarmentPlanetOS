"use client";

import React, { useRef, useState } from "react";
import { Download, FileSpreadsheet, Layers, Plus, QrCode, Upload } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { downloadCsv, parseFabricRollsCsv } from "@/lib/csv";
import { parseLocalizedNumber } from "@/lib/i18n";
import { FabricYardChart } from "@/components/StationVisualizations";
import { WarehouseQrScanner } from "@/components/WarehouseQrScanner";
import { FeedbackBanner, LotBadge, PageHeader } from "@/components/ui/primitives";

export default function FabricYardPage() {
  const { locale, rolls, addRoll, trims } = useApp();
  const isAr = locale === "ar";

  const [rollCode, setRollCode] = useState("RL-2026-0950");
  const [fabricType, setFabricType] = useState("100% Combed Cotton Pique");
  const [color, setColor] = useState("Navy Midnight");
  const [shadeLot, setShadeLot] = useState("LOT-A4");
  const [gsm] = useState("220");
  const [widthCm] = useState("185");
  const [lengthM, setLengthM] = useState("150");
  const [costPerM, setCostPerM] = useState("4.90");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackTone, setFeedbackTone] = useState<"success" | "danger">("success");
  const csvInputRef = useRef<HTMLInputElement>(null);

  const handleExportRollsCsv = () => {
    downloadCsv(
      "fabric-rolls-garmentplanet.csv",
      ["roll_code", "fabric_type", "color", "shade_lot", "gsm", "width_cm", "length_m", "remaining_m", "landed_cost_per_m", "supplier_name"],
      rolls.map((r) => [
        r.roll_code,
        r.fabric_type,
        r.color,
        r.shade_lot,
        r.gsm,
        r.width_cm,
        r.length_m,
        r.remaining_m,
        r.landed_cost_per_m,
        r.supplier_name,
      ])
    );
  };

  const handleDownloadTemplate = () => {
    downloadCsv(
      "fabric-rolls-template.csv",
      ["roll_code", "fabric_type", "color", "shade_lot", "gsm", "width_cm", "length_m", "landed_cost_per_m", "supplier_name"],
      [["RL-2026-1001", "100% Combed Cotton Pique", "Navy Midnight", "LOT-A4", 220, 185, 150, 4.9, "Delta Textile Mills"]]
    );
  };

  const handleImportRollsCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const text = await file.text();
    const { rolls: parsed, errors } = parseFabricRollsCsv(text);
    if (parsed.length === 0) {
      setFeedbackTone("danger");
      setFeedback(errors[0] ?? (isAr ? "تعذر قراءة ملف CSV." : "Could not parse CSV file."));
      return;
    }
    parsed.forEach((roll) => addRoll(roll));
    setFeedbackTone("success");
    setFeedback(
      isAr
        ? `تم استيراد ${parsed.length} رول قماش${errors.length > 0 ? ` (تم تخطي ${errors.length} صف)` : ""}`
        : `Imported ${parsed.length} fabric rolls${errors.length > 0 ? ` (${errors.length} rows skipped)` : ""}`
    );
  };

  const handleRegisterRoll = (e: React.FormEvent) => {
    e.preventDefault();
    const code = rollCode.trim() || `RL-${Date.now()}`;
    const lot = shadeLot.trim() || "LOT-A1";
    const len = parseLocalizedNumber(lengthM);
    if (len <= 0) return;

    addRoll({
      id: `roll-${Date.now()}`,
      roll_code: code,
      qr_code: `SP:ROLL:${code}:${lot}`,
      fabric_type: fabricType.trim() || "Cotton Fabric",
      color: color.trim() || "Default",
      shade_lot: lot,
      gsm: parseLocalizedNumber(gsm),
      width_cm: parseLocalizedNumber(widthCm),
      length_m: len,
      remaining_m: len,
      landed_cost_per_m: parseLocalizedNumber(costPerM),
      supplier_name: "Delta Textile Mills",
    });

    setFeedbackTone("success");
    setFeedback(
      isAr
        ? `تم تسجيل الرول ${code} (${len} متر · ${lot})`
        : `Registered roll ${code} (${len}m · ${lot})`
    );
    setRollCode(`RL-2026-${Math.floor(1000 + Math.random() * 9000)}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        stationCode="01"
        stationLabel={isAr ? "الخامات" : "Materials"}
        title={isAr ? "مخزن الأقمشة والإكسسوار" : "Fabric Roll & Trim Yard"}
        description={
          isAr
            ? "عزل صارم للوط الصباغة يمنع خلط الدرجات اللونية في شحنات التصدير. يدعم الأرقام العربية (٠-٩)."
            : "Strict shade-lot isolation prevents dye-lot mixing across export shipments. Supports Arabic-Indic numerals."
        }
        actions={
          <>
            <input
              ref={csvInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleImportRollsCsv}
              className="hidden"
              aria-label={isAr ? "استيراد ملف CSV للأقمشة" : "Import fabric rolls CSV"}
            />
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="btn-secondary inline-flex h-9 items-center gap-1.5 px-3 text-xs"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              {isAr ? "نموذج CSV" : "CSV Template"}
            </button>
            <button
              type="button"
              onClick={() => csvInputRef.current?.click()}
              className="btn-secondary inline-flex h-9 items-center gap-1.5 px-3 text-xs"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              {isAr ? "استيراد CSV" : "Import CSV"}
            </button>
            <button
              type="button"
              onClick={handleExportRollsCsv}
              className="btn-accent inline-flex h-9 items-center gap-1.5 px-3 text-xs"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {isAr ? "تصدير Excel/CSV" : "Export CSV"}
            </button>
          </>
        }
      />

      {feedback && (
        <FeedbackBanner tone={feedbackTone} message={feedback} onDismiss={() => setFeedback(null)} />
      )}

      {/* Register Incoming Roll */}
      <form
        onSubmit={handleRegisterRoll}
        className="card-industrial grid grid-cols-2 gap-3 p-4 md:grid-cols-4 lg:grid-cols-8"
      >
        <div>
          <label htmlFor="roll-code" className="label-control">
            {isAr ? "كود الرول" : "Roll Code"}
          </label>
          <input
            id="roll-code"
            dir="ltr"
            value={rollCode}
            onChange={(e) => setRollCode(e.target.value)}
            className="input-control font-mono-kpi w-full px-2.5 py-1.5 text-xs text-end"
          />
        </div>
        <div className="col-span-2">
          <label htmlFor="fabric-type" className="label-control">
            {isAr ? "نوع القماش" : "Fabric Type"}
          </label>
          <input
            id="fabric-type"
            value={fabricType}
            onChange={(e) => setFabricType(e.target.value)}
            className="input-control w-full px-2.5 py-1.5 text-xs"
          />
        </div>
        <div>
          <label htmlFor="fabric-color" className="label-control">
            {isAr ? "اللون" : "Color"}
          </label>
          <input
            id="fabric-color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="input-control w-full px-2.5 py-1.5 text-xs"
          />
        </div>
        <div>
          <label htmlFor="shade-lot" className="label-control">
            {isAr ? "لوط الصباغة" : "Shade Lot"}
          </label>
          <input
            id="shade-lot"
            dir="ltr"
            value={shadeLot}
            onChange={(e) => setShadeLot(e.target.value)}
            className="input-control font-mono-kpi w-full px-2.5 py-1.5 text-xs font-medium text-end"
            style={{ color: "var(--accent-ink)" }}
          />
        </div>
        <div>
          <label htmlFor="length-m" className="label-control">
            {isAr ? "الطول (م)" : "Length (m)"}
          </label>
          <input
            id="length-m"
            dir="ltr"
            value={lengthM}
            onChange={(e) => setLengthM(e.target.value)}
            className="input-control font-mono-kpi w-full px-2.5 py-1.5 text-xs text-end"
          />
        </div>
        <div>
          <label htmlFor="cost-per-m" className="label-control">
            {isAr ? "التكلفة $/م" : "Cost $/m"}
          </label>
          <input
            id="cost-per-m"
            dir="ltr"
            value={costPerM}
            onChange={(e) => setCostPerM(e.target.value)}
            className="input-control font-mono-kpi w-full px-2.5 py-1.5 text-xs text-end"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            className="btn-accent flex h-[34px] w-full items-center justify-center gap-1.5 px-3 text-xs"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {isAr ? "إضافة رول" : "Add Roll"}
          </button>
        </div>
      </form>

      {/* Hardware QR Scanner for Audit & Issue */}
      <WarehouseQrScanner isAr={isAr} rolls={rolls} trims={trims} />

      {/* Shade Lot Chart */}
      <FabricYardChart rolls={rolls} />

      {/* Fabric Rolls Table */}
      <section className="card-industrial overflow-hidden">
        <div
          className="flex items-center justify-between gap-2 border-b px-4 py-3"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
            <h2 className="text-sm font-semibold">
              {isAr ? "رولات القماش النشطة" : "Active Fabric Rolls"}
            </h2>
          </div>
          <span className="font-mono-kpi text-xs" style={{ color: "var(--text-muted)" }}>
            <bdi dir="ltr">{rolls.length}</bdi>
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="table-industrial">
            <thead>
              <tr>
                <th className="text-start">{isAr ? "الرول ورمز QR" : "Roll & QR"}</th>
                <th className="text-start">{isAr ? "القماش واللون" : "Fabric & Color"}</th>
                <th className="text-start">{isAr ? "لوط الصباغة" : "Shade Lot"}</th>
                <th className="text-end">{isAr ? "الجرام / العرض" : "GSM / Width"}</th>
                <th className="text-end">{isAr ? "المتبقي / الإجمالي" : "Remaining / Total"}</th>
                <th className="text-end">{isAr ? "التكلفة $/م" : "Landed $/m"}</th>
              </tr>
            </thead>
            <tbody>
              {rolls.map((r) => (
                <tr key={r.id}>
                  <td>
                    <div className="font-mono-kpi font-medium">
                      <bdi dir="ltr">{r.roll_code}</bdi>
                    </div>
                    <div
                      className="font-mono-kpi mt-0.5 flex items-center gap-1 text-[10px]"
                      style={{ color: "var(--text-muted)" }}
                    >
                      <QrCode className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <bdi dir="ltr">{r.qr_code}</bdi>
                    </div>
                  </td>
                  <td>
                    <div className="font-medium">{r.fabric_type}</div>
                    <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {r.color}
                    </div>
                  </td>
                  <td>
                    <LotBadge code={r.shade_lot} />
                  </td>
                  <td className="font-mono-kpi text-end">
                    <bdi dir="ltr">
                      {r.gsm}g · {r.width_cm}cm
                    </bdi>
                  </td>
                  <td className="font-mono-kpi text-end">
                    <bdi dir="ltr">
                      {r.remaining_m.toFixed(1)}m / {r.length_m.toFixed(1)}m
                    </bdi>
                  </td>
                  <td className="font-mono-kpi text-end font-semibold">
                    <bdi dir="ltr">${r.landed_cost_per_m.toFixed(2)}</bdi>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Trims & BOM */}
      <section className="card-industrial overflow-hidden">
        <div
          className="border-b px-4 py-3"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <h2 className="text-sm font-semibold">
            {isAr ? "مخزون الإكسسوار واستهلاك BOM" : "Trims & Accessories Inventory (BOM)"}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="table-industrial">
            <thead>
              <tr>
                <th className="text-start">{isAr ? "الكود" : "Code"}</th>
                <th className="text-start">{isAr ? "الصنف" : "Trim Item"}</th>
                <th className="text-start">{isAr ? "الفئة" : "Category"}</th>
                <th className="text-end">{isAr ? "الرصيد" : "Stock"}</th>
                <th className="text-end">{isAr ? "المعدل / قطعة" : "BOM / Garment"}</th>
                <th className="text-end">{isAr ? "سعر الوحدة" : "Unit Cost"}</th>
              </tr>
            </thead>
            <tbody>
              {trims.map((tr) => (
                <tr key={tr.id}>
                  <td className="font-mono-kpi font-medium">
                    <bdi dir="ltr">{tr.trim_code}</bdi>
                  </td>
                  <td className="font-medium">{tr.name}</td>
                  <td className="text-[11px] capitalize" style={{ color: "var(--text-muted)" }}>
                    {tr.category}
                  </td>
                  <td className="font-mono-kpi text-end">
                    <bdi dir="ltr">
                      {tr.stock_qty.toLocaleString()} {tr.unit}
                    </bdi>
                  </td>
                  <td className="font-mono-kpi text-end">
                    <bdi dir="ltr">
                      {tr.bom_per_garment} {tr.unit}
                    </bdi>
                  </td>
                  <td className="font-mono-kpi text-end">
                    <bdi dir="ltr">${tr.unit_cost.toFixed(2)}</bdi>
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
