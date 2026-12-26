export interface PlatformConfig {
  enable_station_01_fabric_yard: boolean;
  enable_station_02_cutting: boolean;
  enable_station_03_sewing: boolean;
  enable_station_04_subcontracting: boolean;
  enable_station_05_quality: boolean;
  enable_station_06_packing: boolean;
  overhead_rate_per_sam: number;
}

export interface FabricRoll {
  id: string;
  roll_code: string;
  qr_code: string;
  fabric_type: string;
  color: string;
  shade_lot: string;
  gsm: number;
  width_cm: number;
  length_m: number;
  remaining_m: number;
  landed_cost_per_m: number;
  supplier_name: string;
}

export interface TrimItem {
  id: string;
  trim_code: string;
  name: string;
  category: "zipper" | "button" | "label" | "thread" | "interlining" | "packaging";
  unit: string;
  stock_qty: number;
  unit_cost: number;
  bom_per_garment: number;
}

export interface CutPlan {
  id: string;
  cut_plan_code: string;
  order_code: string;
  style_code: string;
  roll_code: string;
  color: string;
  shade_lot: string;
  size_ratio: Record<string, number>;
  plies: number;
  marker_length_m: number;
  planned_marker_efficiency_pct: number;
  actual_marker_efficiency_pct: number;
  end_bit_waste_m: number;
  total_fabric_used_m: number;
  landed_cost_per_m: number;
}

export interface ProductionBundle {
  id: string;
  bundle_code: string;
  order_code: string;
  style_code: string;
  color: string;
  size: string;
  shade_lot: string;
  cut_qty: number;
  current_station: 1 | 2 | 3 | 4 | 5 | 6;
  fabric_cost: number;
  trim_cost: number;
  labor_cost: number;
  overhead_cost: number;
  subcontract_cost: number;
  subcontract_damaged_qty: number;
  grade_a_pass_qty: number;
  rework_qty: number;
  grade_b_qty: number;
  reject_qty: number;
  defect_code?: string;
}

export interface SewingLineMetric {
  line_code: string;
  line_name: string;
  operators_count: number;
  hourly_target_pcs: number;
  hourly_actual_pcs: number;
  earned_sam_minutes: number;
  actual_minutes_spent: number;
  piece_rate_payroll: number;
  bottleneck_op: string;
  status: "optimal" | "warning" | "critical";
}

export interface StyleOperation {
  op_code: string;
  op_name: string;
  machine_type: string;
  sam_minutes: number;
  piece_rate: number;
}

export interface SubcontractOrder {
  id: string;
  bundle_code: string;
  vendor_name: string;
  process_type: "washing" | "dyeing" | "printing" | "embroidery" | "pressing";
  sent_qty: number;
  returned_good_qty: number;
  damaged_qty: number;
  unit_cost: number;
  status: "in_process" | "returned";
}

export interface PackingCarton {
  carton_code: string;
  order_code: string;
  pack_type: "ratio_pack" | "solid_size" | "assorted";
  size_breakdown: Record<string, number>;
  total_pcs: number;
  gross_weight_kg: number;
  net_weight_kg: number;
  shade_lot: string;
}

export interface SalesOrder {
  order_code: string;
  buyer_name: string;
  style_code: string;
  style_name: string;
  pricing_mode: "FOB" | "CM";
  unit_price: number;
  ordered_qty: number;
  ship_date: string;
  status: "in_production" | "packed" | "shipped";
}

export interface HourlyProductionPoint {
  hour: string;
  target: number;
  actual: number;
  efficiency: number;
  defects: number;
}

export interface WeeklyThroughputPoint {
  dayEn: string;
  dayAr: string;
  output: number;
  gradeA: number;
  defects: number;
  revenue: number;
}

export interface DefectBreakdownItem {
  code: string;
  labelEn: string;
  labelAr: string;
  count: number;
  pct: number;
  color: string;
}

export interface OperationLogItem {
  id: string;
  station: 1 | 2 | 3 | 4 | 5 | 6;
  refCode: string;
  titleEn: string;
  titleAr: string;
  detailEn: string;
  detailAr: string;
  actor: string;
  timeAgoEn: string;
  timeAgoAr: string;
  tone: "success" | "warning" | "danger" | "info";
}

export interface FactoryAlert {
  id: string;
  severity: "critical" | "warning" | "info";
  station: string;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  metric: string;
}

/**
 * Mirrors SQL view `public.v_bundle_unit_economics` (zero-drift math).
 */
export function computeBundleEconomics(b: ProductionBundle) {
  const total_accumulated_cost =
    b.fabric_cost + b.trim_cost + b.labor_cost + b.overhead_cost + b.subcontract_cost;
  const surviving_grade_a_qty = Math.max(b.grade_a_pass_qty, 0);
  const total_loss_qty = b.reject_qty + b.grade_b_qty + b.subcontract_damaged_qty;
  const nominal_unit_cost = b.cut_qty > 0 ? total_accumulated_cost / b.cut_qty : 0;
  const redistributed_grade_a_unit_cost =
    surviving_grade_a_qty > 0 ? total_accumulated_cost / surviving_grade_a_qty : 0;
  const uplift_per_unit = redistributed_grade_a_unit_cost - nominal_unit_cost;
  const uplift_pct = nominal_unit_cost > 0 ? (uplift_per_unit / nominal_unit_cost) * 100 : 0;

  return {
    total_accumulated_cost,
    surviving_grade_a_qty,
    total_loss_qty,
    nominal_unit_cost,
    redistributed_grade_a_unit_cost,
    uplift_per_unit,
    uplift_pct,
  };
}

export const defaultPlatformConfig: PlatformConfig = {
  enable_station_01_fabric_yard: true,
  enable_station_02_cutting: true,
  enable_station_03_sewing: true,
  enable_station_04_subcontracting: true,
  enable_station_05_quality: true,
  enable_station_06_packing: true,
  overhead_rate_per_sam: 0.045,
};

export const initialFabricRolls: FabricRoll[] = [
  {
    id: "roll-1",
    roll_code: "RL-2026-0811",
    qr_code: "SP:ROLL:RL-2026-0811:LOT-A2",
    fabric_type: "100% Combed Cotton Pique",
    color: "Navy Midnight",
    shade_lot: "LOT-A2",
    gsm: 220,
    width_cm: 185,
    length_m: 140,
    remaining_m: 62.5,
    landed_cost_per_m: 4.85,
    supplier_name: "Delta Textile Mills",
  },
  {
    id: "roll-2",
    roll_code: "RL-2026-0812",
    qr_code: "SP:ROLL:RL-2026-0812:LOT-A3",
    fabric_type: "100% Combed Cotton Pique",
    color: "Navy Midnight",
    shade_lot: "LOT-A3",
    gsm: 220,
    width_cm: 185,
    length_m: 135,
    remaining_m: 135,
    landed_cost_per_m: 4.85,
    supplier_name: "Delta Textile Mills",
  },
  {
    id: "roll-3",
    roll_code: "RL-2026-0904",
    qr_code: "SP:ROLL:RL-2026-0904:LOT-D1",
    fabric_type: "12oz Rigid Selvedge Denim",
    color: "Raw Indigo",
    shade_lot: "LOT-D1",
    gsm: 380,
    width_cm: 152,
    length_m: 110,
    remaining_m: 38.0,
    landed_cost_per_m: 7.4,
    supplier_name: "Nile Denim Co.",
  },
  {
    id: "roll-4",
    roll_code: "RL-2026-0919",
    qr_code: "SP:ROLL:RL-2026-0919:LOT-C4",
    fabric_type: "3-End Brushed Fleece",
    color: "Heather Gunmetal",
    shade_lot: "LOT-C4",
    gsm: 320,
    width_cm: 190,
    length_m: 160,
    remaining_m: 94.2,
    landed_cost_per_m: 6.1,
    supplier_name: "Alexandria Knits",
  },
  {
    id: "roll-5",
    roll_code: "RL-2026-0932",
    qr_code: "SP:ROLL:RL-2026-0932:LOT-B7",
    fabric_type: "Organic Single Jersey",
    color: "Optic White",
    shade_lot: "LOT-B7",
    gsm: 180,
    width_cm: 175,
    length_m: 180,
    remaining_m: 118.4,
    landed_cost_per_m: 3.65,
    supplier_name: "Delta Textile Mills",
  },
  {
    id: "roll-6",
    roll_code: "RL-2026-0945",
    qr_code: "SP:ROLL:RL-2026-0945:LOT-E2",
    fabric_type: "Stretch Cotton Twill 98/2",
    color: "Sand Khaki",
    shade_lot: "LOT-E2",
    gsm: 265,
    width_cm: 150,
    length_m: 125,
    remaining_m: 51.0,
    landed_cost_per_m: 5.3,
    supplier_name: "Suez Woven Fabrics",
  },
  {
    id: "roll-7",
    roll_code: "RL-2026-0958",
    qr_code: "SP:ROLL:RL-2026-0958:LOT-F1",
    fabric_type: "French Terry Loopback",
    color: "Forest Olive",
    shade_lot: "LOT-F1",
    gsm: 290,
    width_cm: 188,
    length_m: 155,
    remaining_m: 141.6,
    landed_cost_per_m: 5.75,
    supplier_name: "Alexandria Knits",
  },
  {
    id: "roll-8",
    roll_code: "RL-2026-0963",
    qr_code: "SP:ROLL:RL-2026-0963:LOT-D2",
    fabric_type: "12oz Rigid Selvedge Denim",
    color: "Washed Charcoal",
    shade_lot: "LOT-D2",
    gsm: 380,
    width_cm: 152,
    length_m: 115,
    remaining_m: 115.0,
    landed_cost_per_m: 7.55,
    supplier_name: "Nile Denim Co.",
  },
];

export const initialTrims: TrimItem[] = [
  { id: "tr-1", trim_code: "TRM-ZIP-18", name: "YKK #5 Brass Zipper 18cm", category: "zipper", unit: "pcs", stock_qty: 14200, unit_cost: 0.42, bom_per_garment: 1 },
  { id: "tr-2", trim_code: "TRM-BTN-14", name: "4-Hole Horn Placket Button 14L", category: "button", unit: "pcs", stock_qty: 48500, unit_cost: 0.06, bom_per_garment: 3 },
  { id: "tr-3", trim_code: "TRM-LBL-MN", name: "Woven Satin Main + Care Label", category: "label", unit: "set", stock_qty: 29000, unit_cost: 0.11, bom_per_garment: 1 },
  { id: "tr-4", trim_code: "TRM-THD-40", name: "Coats Epic Core-Spun 40/2 Thread", category: "thread", unit: "cones", stock_qty: 860, unit_cost: 2.35, bom_per_garment: 0.08 },
  { id: "tr-5", trim_code: "TRM-INT-F2", name: "Fusible Collar Interlining 65gsm", category: "interlining", unit: "m", stock_qty: 3400, unit_cost: 0.85, bom_per_garment: 0.12 },
  { id: "tr-6", trim_code: "TRM-RIV-08", name: "Antique Copper Denim Rivet", category: "button", unit: "pcs", stock_qty: 62000, unit_cost: 0.04, bom_per_garment: 6 },
  { id: "tr-7", trim_code: "TRM-PKG-PL", name: "Biodegradable Frosted Polybag", category: "packaging", unit: "pcs", stock_qty: 38400, unit_cost: 0.09, bom_per_garment: 1 },
  { id: "tr-8", trim_code: "TRM-TAG-EX", name: "Export Barcode Hangtag + Pin", category: "packaging", unit: "set", stock_qty: 21500, unit_cost: 0.07, bom_per_garment: 1 },
];

export const initialCutPlans: CutPlan[] = [
  {
    id: "cp-1",
    cut_plan_code: "CUT-2026-104",
    order_code: "SO-EU-4410",
    style_code: "POLO-220-NVY",
    roll_code: "RL-2026-0811",
    color: "Navy Midnight",
    shade_lot: "LOT-A2",
    size_ratio: { S: 1, M: 2, L: 2, XL: 1 },
    plies: 12,
    marker_length_m: 6.15,
    planned_marker_efficiency_pct: 86.5,
    actual_marker_efficiency_pct: 84.8,
    end_bit_waste_m: 3.7,
    total_fabric_used_m: 77.5,
    landed_cost_per_m: 4.85,
  },
  {
    id: "cp-2",
    cut_plan_code: "CUT-2026-105",
    order_code: "SO-US-4418",
    style_code: "DNM-501-IND",
    roll_code: "RL-2026-0904",
    color: "Raw Indigo",
    shade_lot: "LOT-D1",
    size_ratio: { "30": 1, "32": 2, "34": 2, "36": 1 },
    plies: 10,
    marker_length_m: 6.9,
    planned_marker_efficiency_pct: 84.0,
    actual_marker_efficiency_pct: 78.6,
    end_bit_waste_m: 3.0,
    total_fabric_used_m: 72.0,
    landed_cost_per_m: 7.4,
  },
  {
    id: "cp-3",
    cut_plan_code: "CUT-2026-106",
    order_code: "SO-UK-4422",
    style_code: "HOD-320-GRY",
    roll_code: "RL-2026-0919",
    color: "Heather Gunmetal",
    shade_lot: "LOT-C4",
    size_ratio: { S: 1, M: 2, L: 2, XL: 1 },
    plies: 14,
    marker_length_m: 7.2,
    planned_marker_efficiency_pct: 85.0,
    actual_marker_efficiency_pct: 86.1,
    end_bit_waste_m: 2.8,
    total_fabric_used_m: 65.8,
    landed_cost_per_m: 6.1,
  },
  {
    id: "cp-4",
    cut_plan_code: "CUT-2026-107",
    order_code: "SO-IT-4429",
    style_code: "TEE-180-WHT",
    roll_code: "RL-2026-0932",
    color: "Optic White",
    shade_lot: "LOT-B7",
    size_ratio: { S: 2, M: 3, L: 3, XL: 2 },
    plies: 16,
    marker_length_m: 5.4,
    planned_marker_efficiency_pct: 88.0,
    actual_marker_efficiency_pct: 87.4,
    end_bit_waste_m: 1.9,
    total_fabric_used_m: 61.6,
    landed_cost_per_m: 3.65,
  },
  {
    id: "cp-5",
    cut_plan_code: "CUT-2026-108",
    order_code: "SO-AE-4435",
    style_code: "CHN-265-KHK",
    roll_code: "RL-2026-0945",
    color: "Sand Khaki",
    shade_lot: "LOT-E2",
    size_ratio: { "30": 1, "32": 2, "34": 2, "36": 1 },
    plies: 11,
    marker_length_m: 6.45,
    planned_marker_efficiency_pct: 85.5,
    actual_marker_efficiency_pct: 83.2,
    end_bit_waste_m: 3.1,
    total_fabric_used_m: 74.0,
    landed_cost_per_m: 5.3,
  },
];

export const initialBundles: ProductionBundle[] = [
  {
    id: "bnd-1",
    bundle_code: "BND-2026-0041",
    order_code: "SO-EU-4410",
    style_code: "POLO-220-NVY",
    color: "Navy Midnight",
    size: "L",
    shade_lot: "LOT-A2",
    cut_qty: 25,
    current_station: 5,
    fabric_cost: 130.5,
    trim_cost: 12.25,
    labor_cost: 46.25,
    overhead_cost: 18.4,
    subcontract_cost: 27.5,
    subcontract_damaged_qty: 1,
    grade_a_pass_qty: 22,
    rework_qty: 1,
    grade_b_qty: 1,
    reject_qty: 1,
    defect_code: "DEF-04 · Open Seam",
  },
  {
    id: "bnd-2",
    bundle_code: "BND-2026-0042",
    order_code: "SO-EU-4410",
    style_code: "POLO-220-NVY",
    color: "Navy Midnight",
    size: "M",
    shade_lot: "LOT-A2",
    cut_qty: 25,
    current_station: 6,
    fabric_cost: 126.0,
    trim_cost: 12.25,
    labor_cost: 46.25,
    overhead_cost: 18.4,
    subcontract_cost: 27.5,
    subcontract_damaged_qty: 0,
    grade_a_pass_qty: 25,
    rework_qty: 0,
    grade_b_qty: 0,
    reject_qty: 0,
  },
  {
    id: "bnd-3",
    bundle_code: "BND-2026-0043",
    order_code: "SO-US-4418",
    style_code: "DNM-501-IND",
    color: "Raw Indigo",
    size: "32",
    shade_lot: "LOT-D1",
    cut_qty: 20,
    current_station: 5,
    fabric_cost: 177.6,
    trim_cost: 18.4,
    labor_cost: 64.0,
    overhead_cost: 29.8,
    subcontract_cost: 54.0,
    subcontract_damaged_qty: 1,
    grade_a_pass_qty: 17,
    rework_qty: 0,
    grade_b_qty: 1,
    reject_qty: 1,
    defect_code: "DEF-11 · Wash Abrasion",
  },
  {
    id: "bnd-4",
    bundle_code: "BND-2026-0044",
    order_code: "SO-US-4418",
    style_code: "DNM-501-IND",
    color: "Raw Indigo",
    size: "34",
    shade_lot: "LOT-D1",
    cut_qty: 20,
    current_station: 4,
    fabric_cost: 177.6,
    trim_cost: 18.4,
    labor_cost: 58.2,
    overhead_cost: 26.1,
    subcontract_cost: 19.0,
    subcontract_damaged_qty: 0,
    grade_a_pass_qty: 20,
    rework_qty: 0,
    grade_b_qty: 0,
    reject_qty: 0,
  },
  {
    id: "bnd-5",
    bundle_code: "BND-2026-0045",
    order_code: "SO-UK-4422",
    style_code: "HOD-320-GRY",
    color: "Heather Gunmetal",
    size: "M",
    shade_lot: "LOT-C4",
    cut_qty: 30,
    current_station: 6,
    fabric_cost: 215.4,
    trim_cost: 24.0,
    labor_cost: 76.5,
    overhead_cost: 31.2,
    subcontract_cost: 36.0,
    subcontract_damaged_qty: 0,
    grade_a_pass_qty: 29,
    rework_qty: 0,
    grade_b_qty: 0,
    reject_qty: 1,
    defect_code: "DEF-07 · Skip Stitch",
  },
  {
    id: "bnd-6",
    bundle_code: "BND-2026-0046",
    order_code: "SO-UK-4422",
    style_code: "HOD-320-GRY",
    color: "Heather Gunmetal",
    size: "L",
    shade_lot: "LOT-C4",
    cut_qty: 30,
    current_station: 3,
    fabric_cost: 215.4,
    trim_cost: 24.0,
    labor_cost: 42.0,
    overhead_cost: 18.5,
    subcontract_cost: 0,
    subcontract_damaged_qty: 0,
    grade_a_pass_qty: 30,
    rework_qty: 0,
    grade_b_qty: 0,
    reject_qty: 0,
  },
  {
    id: "bnd-7",
    bundle_code: "BND-2026-0047",
    order_code: "SO-IT-4429",
    style_code: "TEE-180-WHT",
    color: "Optic White",
    size: "M",
    shade_lot: "LOT-B7",
    cut_qty: 40,
    current_station: 6,
    fabric_cost: 148.0,
    trim_cost: 14.8,
    labor_cost: 52.0,
    overhead_cost: 20.4,
    subcontract_cost: 28.0,
    subcontract_damaged_qty: 0,
    grade_a_pass_qty: 39,
    rework_qty: 1,
    grade_b_qty: 0,
    reject_qty: 0,
  },
  {
    id: "bnd-8",
    bundle_code: "BND-2026-0048",
    order_code: "SO-IT-4429",
    style_code: "TEE-180-WHT",
    color: "Optic White",
    size: "L",
    shade_lot: "LOT-B7",
    cut_qty: 40,
    current_station: 2,
    fabric_cost: 148.0,
    trim_cost: 14.8,
    labor_cost: 0,
    overhead_cost: 0,
    subcontract_cost: 0,
    subcontract_damaged_qty: 0,
    grade_a_pass_qty: 40,
    rework_qty: 0,
    grade_b_qty: 0,
    reject_qty: 0,
  },
  {
    id: "bnd-9",
    bundle_code: "BND-2026-0049",
    order_code: "SO-AE-4435",
    style_code: "CHN-265-KHK",
    color: "Sand Khaki",
    size: "32",
    shade_lot: "LOT-E2",
    cut_qty: 28,
    current_station: 5,
    fabric_cost: 189.2,
    trim_cost: 19.6,
    labor_cost: 68.4,
    overhead_cost: 26.8,
    subcontract_cost: 30.8,
    subcontract_damaged_qty: 1,
    grade_a_pass_qty: 26,
    rework_qty: 0,
    grade_b_qty: 1,
    reject_qty: 0,
    defect_code: "DEF-09 · Oil Stain",
  },
  {
    id: "bnd-10",
    bundle_code: "BND-2026-0050",
    order_code: "SO-AE-4435",
    style_code: "CHN-265-KHK",
    color: "Sand Khaki",
    size: "34",
    shade_lot: "LOT-E2",
    cut_qty: 28,
    current_station: 3,
    fabric_cost: 189.2,
    trim_cost: 19.6,
    labor_cost: 34.2,
    overhead_cost: 14.1,
    subcontract_cost: 0,
    subcontract_damaged_qty: 0,
    grade_a_pass_qty: 28,
    rework_qty: 0,
    grade_b_qty: 0,
    reject_qty: 0,
  },
];

export const initialSewingLines: SewingLineMetric[] = [
  {
    line_code: "LINE-01",
    line_name: "Line 01 · Knit Polo",
    operators_count: 24,
    hourly_target_pcs: 110,
    hourly_actual_pcs: 104,
    earned_sam_minutes: 9640,
    actual_minutes_spent: 11520,
    piece_rate_payroll: 1184.5,
    bottleneck_op: "OP-04 Placket Attach",
    status: "optimal",
  },
  {
    line_code: "LINE-02",
    line_name: "Line 02 · Heavy Denim",
    operators_count: 32,
    hourly_target_pcs: 75,
    hourly_actual_pcs: 63,
    earned_sam_minutes: 11210,
    actual_minutes_spent: 15360,
    piece_rate_payroll: 1642.0,
    bottleneck_op: "OP-07 Waistband Chainstitch",
    status: "critical",
  },
  {
    line_code: "LINE-03",
    line_name: "Line 03 · Fleece Hoodie",
    operators_count: 20,
    hourly_target_pcs: 95,
    hourly_actual_pcs: 99,
    earned_sam_minutes: 8420,
    actual_minutes_spent: 9600,
    piece_rate_payroll: 1028.75,
    bottleneck_op: "None (Balanced)",
    status: "optimal",
  },
  {
    line_code: "LINE-04",
    line_name: "Line 04 · Organic Tee",
    operators_count: 18,
    hourly_target_pcs: 145,
    hourly_actual_pcs: 142,
    earned_sam_minutes: 7910,
    actual_minutes_spent: 8640,
    piece_rate_payroll: 912.3,
    bottleneck_op: "OP-03 Neck Rib Bind",
    status: "optimal",
  },
  {
    line_code: "LINE-05",
    line_name: "Line 05 · Stretch Chino",
    operators_count: 26,
    hourly_target_pcs: 88,
    hourly_actual_pcs: 76,
    earned_sam_minutes: 9880,
    actual_minutes_spent: 12480,
    piece_rate_payroll: 1318.6,
    bottleneck_op: "OP-08 Welt Pocket Auto",
    status: "warning",
  },
];

export const styleOperations: StyleOperation[] = [
  { op_code: "OP-01", op_name: "Shoulder Join (4-Thread Overlock)", machine_type: "Overlock 4T", sam_minutes: 0.72, piece_rate: 0.18 },
  { op_code: "OP-02", op_name: "Collar Attach & Topstitch", machine_type: "Lockstitch SNLS", sam_minutes: 1.45, piece_rate: 0.36 },
  { op_code: "OP-03", op_name: "Neck Rib Binding & Tape", machine_type: "Flatlock", sam_minutes: 0.88, piece_rate: 0.22 },
  { op_code: "OP-04", op_name: "Front Placket Box-Stitch", machine_type: "Double Needle", sam_minutes: 2.15, piece_rate: 0.54 },
  { op_code: "OP-05", op_name: "Hood Drawstring & Eyelet Set", machine_type: "Bartack / Eyelet", sam_minutes: 1.15, piece_rate: 0.29 },
  { op_code: "OP-06", op_name: "Sleeve Hem & Side Seam Close", machine_type: "Overlock 5T", sam_minutes: 1.30, piece_rate: 0.32 },
  { op_code: "OP-07", op_name: "Waistband Chainstitch (Denim)", machine_type: "Feed-off-Arm", sam_minutes: 2.85, piece_rate: 0.72 },
  { op_code: "OP-08", op_name: "Back Welt Pocket Automatic", machine_type: "APW Auto", sam_minutes: 2.40, piece_rate: 0.60 },
];

export const initialSubcontractOrders: SubcontractOrder[] = [
  {
    id: "sub-1",
    bundle_code: "BND-2026-0041",
    vendor_name: "Cairo Enzyme Wash House",
    process_type: "washing",
    sent_qty: 25,
    returned_good_qty: 24,
    damaged_qty: 1,
    unit_cost: 1.1,
    status: "returned",
  },
  {
    id: "sub-2",
    bundle_code: "BND-2026-0043",
    vendor_name: "Pyramid Laser & Stone Wash",
    process_type: "washing",
    sent_qty: 20,
    returned_good_qty: 19,
    damaged_qty: 1,
    unit_cost: 2.7,
    status: "returned",
  },
  {
    id: "sub-3",
    bundle_code: "BND-2026-0044",
    vendor_name: "MasterStitch Embroidery Unit",
    process_type: "embroidery",
    sent_qty: 20,
    returned_good_qty: 0,
    damaged_qty: 0,
    unit_cost: 0.95,
    status: "in_process",
  },
  {
    id: "sub-4",
    bundle_code: "BND-2026-0045",
    vendor_name: "Delta Screen & Puff Print",
    process_type: "printing",
    sent_qty: 30,
    returned_good_qty: 30,
    damaged_qty: 0,
    unit_cost: 1.2,
    status: "returned",
  },
  {
    id: "sub-5",
    bundle_code: "BND-2026-0047",
    vendor_name: "Alexandria Reactive Dye Lab",
    process_type: "dyeing",
    sent_qty: 40,
    returned_good_qty: 40,
    damaged_qty: 0,
    unit_cost: 0.7,
    status: "returned",
  },
  {
    id: "sub-6",
    bundle_code: "BND-2026-0049",
    vendor_name: "Nile Steam & Vacuum Pressing",
    process_type: "pressing",
    sent_qty: 28,
    returned_good_qty: 27,
    damaged_qty: 1,
    unit_cost: 1.1,
    status: "returned",
  },
];

export const initialCartons: PackingCarton[] = [
  {
    carton_code: "CTN-4410-001",
    order_code: "SO-EU-4410",
    pack_type: "ratio_pack",
    size_breakdown: { S: 4, M: 8, L: 8, XL: 4 },
    total_pcs: 24,
    gross_weight_kg: 7.8,
    net_weight_kg: 6.9,
    shade_lot: "LOT-A2",
  },
  {
    carton_code: "CTN-4418-001",
    order_code: "SO-US-4418",
    pack_type: "ratio_pack",
    size_breakdown: { "30": 2, "32": 4, "34": 4, "36": 2 },
    total_pcs: 12,
    gross_weight_kg: 9.4,
    net_weight_kg: 8.6,
    shade_lot: "LOT-D1",
  },
  {
    carton_code: "CTN-4422-001",
    order_code: "SO-UK-4422",
    pack_type: "ratio_pack",
    size_breakdown: { S: 4, M: 8, L: 8, XL: 4 },
    total_pcs: 24,
    gross_weight_kg: 11.2,
    net_weight_kg: 10.3,
    shade_lot: "LOT-C4",
  },
  {
    carton_code: "CTN-4429-001",
    order_code: "SO-IT-4429",
    pack_type: "solid_size",
    size_breakdown: { M: 30 },
    total_pcs: 30,
    gross_weight_kg: 6.8,
    net_weight_kg: 6.0,
    shade_lot: "LOT-B7",
  },
  {
    carton_code: "CTN-4435-001",
    order_code: "SO-AE-4435",
    pack_type: "assorted",
    size_breakdown: { "30": 4, "32": 8, "34": 8, "36": 4 },
    total_pcs: 24,
    gross_weight_kg: 10.6,
    net_weight_kg: 9.7,
    shade_lot: "LOT-E2",
  },
];

export const initialSalesOrders: SalesOrder[] = [
  {
    order_code: "SO-EU-4410",
    buyer_name: "Nordic Apparel Group (DE)",
    style_code: "POLO-220-NVY",
    style_name: "220gsm Pique Export Polo",
    pricing_mode: "FOB",
    unit_price: 13.8,
    ordered_qty: 50,
    ship_date: "2026-12-30",
    status: "in_production",
  },
  {
    order_code: "SO-US-4418",
    buyer_name: "Pacific Heritage Denim (US)",
    style_code: "DNM-501-IND",
    style_name: "12oz Selvedge Straight Jean",
    pricing_mode: "FOB",
    unit_price: 24.5,
    ordered_qty: 40,
    ship_date: "2027-01-08",
    status: "in_production",
  },
  {
    order_code: "SO-UK-4422",
    buyer_name: "Thames Streetwear Ltd (UK)",
    style_code: "HOD-320-GRY",
    style_name: "320gsm Brushed Fleece Hoodie",
    pricing_mode: "FOB",
    unit_price: 19.2,
    ordered_qty: 60,
    ship_date: "2027-01-04",
    status: "packed",
  },
  {
    order_code: "SO-IT-4429",
    buyer_name: "Milano Knitwear Casa (IT)",
    style_code: "TEE-180-WHT",
    style_name: "Organic Combed Crew Tee",
    pricing_mode: "CM",
    unit_price: 9.6,
    ordered_qty: 80,
    ship_date: "2027-01-12",
    status: "in_production",
  },
  {
    order_code: "SO-AE-4435",
    buyer_name: "Gulf Retail Collective (UAE)",
    style_code: "CHN-265-KHK",
    style_name: "Stretch Cotton Export Chino",
    pricing_mode: "FOB",
    unit_price: 18.4,
    ordered_qty: 56,
    ship_date: "2026-12-28",
    status: "shipped",
  },
];

export const hourlyProductionTrend: HourlyProductionPoint[] = [
  { hour: "08:00", target: 460, actual: 432, efficiency: 78.4, defects: 7 },
  { hour: "09:00", target: 513, actual: 486, efficiency: 82.1, defects: 6 },
  { hour: "10:00", target: 513, actual: 502, efficiency: 84.6, defects: 5 },
  { hour: "11:00", target: 513, actual: 518, efficiency: 87.2, defects: 4 },
  { hour: "12:00", target: 420, actual: 398, efficiency: 81.5, defects: 8 },
  { hour: "13:00", target: 513, actual: 495, efficiency: 85.0, defects: 5 },
  { hour: "14:00", target: 513, actual: 509, efficiency: 86.3, defects: 4 },
  { hour: "15:00", target: 513, actual: 484, efficiency: 83.4, defects: 6 },
  { hour: "16:00", target: 513, actual: 521, efficiency: 88.1, defects: 3 },
  { hour: "17:00", target: 480, actual: 472, efficiency: 86.8, defects: 4 },
];

export const weeklyThroughput: WeeklyThroughputPoint[] = [
  { dayEn: "Sat", dayAr: "السبت", output: 4120, gradeA: 3995, defects: 125, revenue: 58400 },
  { dayEn: "Sun", dayAr: "الأحد", output: 4480, gradeA: 4350, defects: 130, revenue: 63900 },
  { dayEn: "Mon", dayAr: "الاثنين", output: 4690, gradeA: 4588, defects: 102, revenue: 67200 },
  { dayEn: "Tue", dayAr: "الثلاثاء", output: 4815, gradeA: 4712, defects: 103, revenue: 69150 },
  { dayEn: "Wed", dayAr: "الأربعاء", output: 4560, gradeA: 4445, defects: 115, revenue: 65300 },
  { dayEn: "Thu", dayAr: "الخميس", output: 4980, gradeA: 4892, defects: 88, revenue: 72480 },
  { dayEn: "Fri", dayAr: "الجمعة", output: 3840, gradeA: 3774, defects: 66, revenue: 54920 },
];

export const defectBreakdown: DefectBreakdownItem[] = [
  { code: "DEF-04", labelEn: "Open Seam", labelAr: "غرزة مفتوحة", count: 38, pct: 32, color: "#f5b800" },
  { code: "DEF-11", labelEn: "Wash Abrasion", labelAr: "خدش غسيل", count: 26, pct: 22, color: "#ef4444" },
  { code: "DEF-07", labelEn: "Skip Stitch", labelAr: "غرزة ساقطة", count: 21, pct: 18, color: "#38bdf8" },
  { code: "DEF-09", labelEn: "Oil Stain", labelAr: "بقعة زيت", count: 16, pct: 14, color: "#a855f7" },
  { code: "DEF-02", labelEn: "Shade Mismatch", labelAr: "فرق درجة لون", count: 11, pct: 9, color: "#fb923c" },
  { code: "DEF-15", labelEn: "Measurement", labelAr: "فرق مقاس", count: 6, pct: 5, color: "#22c55e" },
];

export const recentOperations: OperationLogItem[] = [
  {
    id: "op-101",
    station: 5,
    refCode: "BND-2026-0041",
    titleEn: "AQL Inspection Completed · Reject Uplift Applied",
    titleAr: "إتمام فحص الجودة AQL وتطبيق إعادة توزيع الهالك",
    detailEn: "22 Grade-A pass, 1 rework, 1 Grade-B, 1 reject (DEF-04)",
    detailAr: "٢٢ درجة أولى، ١ إعادة تشغيل، ١ درجة ثانية، ١ مرفوض",
    actor: "Mona El-Sayed",
    timeAgoEn: "4m ago",
    timeAgoAr: "منذ ٤ دقائق",
    tone: "warning",
  },
  {
    id: "op-102",
    station: 3,
    refCode: "LINE-03",
    titleEn: "Hourly Output Target Exceeded (104%)",
    titleAr: "خط ٠٣ تجاوز المستهدف بالساعة بنسبة ١٠٤٪",
    detailEn: "99 / 95 pcs · Fleece Hoodie · SAM Eff 87.7%",
    detailAr: "٩٩ من ٩٥ قطعة · هودي فليس · كفاءة SAM ٨٧.٧٪",
    actor: "Karim Fathy",
    timeAgoEn: "11m ago",
    timeAgoAr: "منذ ١١ دقيقة",
    tone: "success",
  },
  {
    id: "op-103",
    station: 4,
    refCode: "BND-2026-0044",
    titleEn: "Dispatched to MasterStitch Embroidery",
    titleAr: "إرسال باندل إلى وحدة التطريز الخارجي",
    detailEn: "20 pcs Raw Indigo Denim · $0.95/pc · ETA 18:30",
    detailAr: "٢٠ قطعة جينز إنديجو · ٠.٩٥$ للقطعة",
    actor: "Tarek Mansour",
    timeAgoEn: "19m ago",
    timeAgoAr: "منذ ١٩ دقيقة",
    tone: "info",
  },
  {
    id: "op-104",
    station: 2,
    refCode: "CUT-2026-105",
    titleEn: "Marker Efficiency Drop Alert (-5.4%)",
    titleAr: "تنبيه انخفاض كفاءة الماركر (-٥.٤٪)",
    detailEn: "Planned 84.0% vs Actual 78.6% on RL-2026-0904",
    detailAr: "المخطط ٨٤.٠٪ مقابل الفعلي ٧٨.٦٪ على رول 0904",
    actor: "System Telemetry",
    timeAgoEn: "27m ago",
    timeAgoAr: "منذ ٢٧ دقيقة",
    tone: "danger",
  },
  {
    id: "op-105",
    station: 6,
    refCode: "CTN-4422-001",
    titleEn: "Ratio Pack Carton Sealed & QR Printed",
    titleAr: "إغلاق كرتونة راتيو باك وطباعة ملصق QR",
    detailEn: "24 pcs · LOT-C4 locked · 11.2kg gross",
    detailAr: "٢٤ قطعة · لوط LOT-C4 مقفل · وزن ١١.٢ كجم",
    actor: "Hany Adel",
    timeAgoEn: "34m ago",
    timeAgoAr: "منذ ٣٤ دقيقة",
    tone: "success",
  },
  {
    id: "op-106",
    station: 1,
    refCode: "RL-2026-0963",
    titleEn: "New Denim Roll Received & Shade-Locked",
    titleAr: "استلام رول جينز جديد وتثبيت لوط الصباغة",
    detailEn: "115.0m · 380 GSM · Nile Denim Co. · LOT-D2",
    detailAr: "١١٥ متر · ٣٨٠ جم · لوط LOT-D2",
    actor: "Youssef Samir",
    timeAgoEn: "48m ago",
    timeAgoAr: "منذ ٤٨ دقيقة",
    tone: "info",
  },
];

export const factoryAlerts: FactoryAlert[] = [
  {
    id: "alt-1",
    severity: "critical",
    station: "03",
    titleEn: "LINE-02 Waistband Bottleneck",
    titleAr: "اختناق عملية الكمر في خط ٠٢",
    descEn: "Actual 63 vs target 75 pcs/hr. Add 1 floater on OP-07.",
    descAr: "الإنتاج الفعلي ٦٣ مقابل ٧٥ قطعة/ساعة. يُنصح بإضافة مشغل احتياطي.",
    metric: "-16%",
  },
  {
    id: "alt-2",
    severity: "warning",
    station: "02",
    titleEn: "CUT-105 Low Marker Efficiency",
    titleAr: "كفاءة ماركر منخفضة في خطة CUT-105",
    descEn: "5.4% below target on Selvedge Denim roll RL-2026-0904.",
    descAr: "أقل من المستهدف بـ ٥.٤٪ على رول الجينز RL-2026-0904.",
    metric: "78.6%",
  },
  {
    id: "alt-3",
    severity: "warning",
    station: "04",
    titleEn: "Wash Damage Loss Detected",
    titleAr: "فاقد غسيل مرتفع في المغسلة الخارجية",
    descEn: "3 pcs damaged across Cairo Enzyme & Pyramid Wash units.",
    descAr: "تلف ٣ قطع خلال عمليات الغسيل والكي الخارجية.",
    metric: "+2.9%",
  },
];
