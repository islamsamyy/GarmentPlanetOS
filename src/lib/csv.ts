import type { FabricRoll } from "./factory-data";

function parseLocalizedNumber(raw: string): number {
  const normalized = raw
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/٫/g, ".")
    .replace(/٬|,/g, "")
    .trim();
  const num = Number(normalized);
  return Number.isFinite(num) ? num : 0;
}

function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  const str = value == null ? "" : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Serialize headers and rows into RFC-4180 CSV with UTF-8 BOM so Microsoft Excel
 * opens Arabic and Latin text without encoding corruption.
 */
export function toCsv(
  headers: string[],
  rows: Array<Array<string | number | boolean | null | undefined>>
): string {
  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ];
  return `\uFEFF${lines.join("\r\n")}`;
}

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | boolean | null | undefined>>
): void {
  const csv = toCsv(headers, rows);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Parse RFC-4180 CSV text (handles UTF-8 BOM, CRLF/LF, and quoted commas/quotes).
 */
export function parseCsv(text: string): { headers: string[]; rows: string[][] } {
  const clean = text.replace(/^\uFEFF/, "");
  const records: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell.trim());
      cell = "";
    } else if (ch === "\r") {
      if (clean[i + 1] === "\n") i++;
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) records.push(row);
      row = [];
      cell = "";
    } else if (ch === "\n") {
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) records.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((c) => c.length > 0)) records.push(row);
  }

  if (records.length === 0) return { headers: [], rows: [] };
  const [headers, ...rows] = records;
  return { headers, rows };
}

const HEADER_ALIASES: Record<string, string> = {
  roll_code: "roll_code",
  "كود الرول": "roll_code",
  fabric_type: "fabric_type",
  "نوع القماش": "fabric_type",
  color: "color",
  "اللون": "color",
  shade_lot: "shade_lot",
  "لوط الصباغة": "shade_lot",
  gsm: "gsm",
  width_cm: "width_cm",
  "العرض": "width_cm",
  length_m: "length_m",
  "الطول": "length_m",
  remaining_m: "remaining_m",
  "المتبقي": "remaining_m",
  landed_cost_per_m: "landed_cost_per_m",
  "التكلفة": "landed_cost_per_m",
  supplier_name: "supplier_name",
  "المورد": "supplier_name",
};

export function parseFabricRollsCsv(text: string): {
  rolls: FabricRoll[];
  errors: string[];
} {
  const { headers, rows } = parseCsv(text);
  if (headers.length === 0 || rows.length === 0) {
    return { rolls: [], errors: ["Empty CSV file or missing data rows."] };
  }

  const colIndex: Record<string, number> = {};
  headers.forEach((h, idx) => {
    const key = HEADER_ALIASES[h.trim().toLowerCase()] ?? HEADER_ALIASES[h.trim()];
    if (key) colIndex[key] = idx;
  });

  if (colIndex.roll_code === undefined || colIndex.length_m === undefined) {
    return {
      rolls: [],
      errors: ["CSV must include roll_code (كود الرول) and length_m (الطول) columns."],
    };
  }

  const rolls: FabricRoll[] = [];
  const errors: string[] = [];

  rows.forEach((cols, rowIdx) => {
    const rollCode = (cols[colIndex.roll_code] ?? "").trim();
    const lengthM = parseLocalizedNumber(cols[colIndex.length_m] ?? "");
    if (!rollCode || lengthM <= 0) {
      errors.push(`Row ${rowIdx + 2}: invalid roll_code or length_m.`);
      return;
    }

    const shadeLot =
      (colIndex.shade_lot !== undefined ? cols[colIndex.shade_lot] : "")?.trim() || "LOT-A1";
    const remainingM =
      colIndex.remaining_m !== undefined && cols[colIndex.remaining_m]
        ? parseLocalizedNumber(cols[colIndex.remaining_m])
        : lengthM;
    const costPerM =
      colIndex.landed_cost_per_m !== undefined && cols[colIndex.landed_cost_per_m]
        ? parseLocalizedNumber(cols[colIndex.landed_cost_per_m])
        : 4.5;
    const gsm =
      colIndex.gsm !== undefined && cols[colIndex.gsm]
        ? parseLocalizedNumber(cols[colIndex.gsm])
        : 200;
    const widthCm =
      colIndex.width_cm !== undefined && cols[colIndex.width_cm]
        ? parseLocalizedNumber(cols[colIndex.width_cm])
        : 180;

    rolls.push({
      id: `roll-csv-${Date.now()}-${rowIdx}`,
      roll_code: rollCode,
      qr_code: `SP:ROLL:${rollCode}:${shadeLot}`,
      fabric_type:
        (colIndex.fabric_type !== undefined ? cols[colIndex.fabric_type] : "")?.trim() ||
        "Cotton Fabric",
      color:
        (colIndex.color !== undefined ? cols[colIndex.color] : "")?.trim() || "Default",
      shade_lot: shadeLot,
      gsm: gsm > 0 ? gsm : 200,
      width_cm: widthCm > 0 ? widthCm : 180,
      length_m: lengthM,
      remaining_m: remainingM > 0 ? Math.min(remainingM, lengthM) : lengthM,
      landed_cost_per_m: costPerM >= 0 ? costPerM : 4.5,
      supplier_name:
        (colIndex.supplier_name !== undefined ? cols[colIndex.supplier_name] : "")?.trim() ||
        "CSV Import",
    });
  });

  return { rolls, errors };
}
