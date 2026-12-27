"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { MotionConfig } from "framer-motion";
import { Locale, translations, TranslationDict } from "@/lib/i18n";
import {
  defaultPlatformConfig,
  initialBundles,
  initialCartons,
  initialCutPlans,
  initialFabricRolls,
  initialSalesOrders,
  initialSewingLines,
  initialSubcontractOrders,
  initialTrims,
  recentOperations as initialOperations,
  CutPlan,
  FabricRoll,
  OperationLogItem,
  PackingCarton,
  PlatformConfig,
  ProductionBundle,
  SalesOrder,
  SewingLineMetric,
  SubcontractOrder,
  TrimItem,
} from "@/lib/factory-data";
import {
  enqueueScanMutation,
  FloorScanMutation,
  getAllScanMutations,
  markMutationsSynced,
} from "@/lib/offline-queue";
import { isSupabaseConfigured } from "@/lib/supabase";

const REMOTE_ENABLED = isSupabaseConfigured();

type Theme = "dark" | "light";
export type Density = "comfortable" | "floor";

export type DatePreset = "today" | "7d" | "month" | "quarter" | "year" | "custom";

export interface DateRangeFilter {
  preset: DatePreset;
  from: string;
  to: string;
}

interface AppContextValue {
  locale: Locale;
  dir: "ltr" | "rtl";
  t: TranslationDict;
  toggleLocale: () => void;
  theme: Theme;
  toggleTheme: () => void;
  density: Density;
  toggleDensity: () => void;
  dateRange: DateRangeFilter;
  setDateRange: (next: DateRangeFilter) => void;
  isOnline: boolean;
  config: PlatformConfig;
  toggleStation: (key: keyof Omit<PlatformConfig, "overhead_rate_per_sam">) => void;
  factoryName: string;
  logoDataUrl: string;
  updateBranding: (name: string, logo: string) => void;
  rolls: FabricRoll[];
  addRoll: (roll: FabricRoll) => void;
  deductRollMeters: (rollCode: string, meters: number) => void;
  trims: TrimItem[];
  cutPlans: CutPlan[];
  addCutPlanAndBundles: (plan: CutPlan, newBundles: ProductionBundle[]) => void;
  bundles: ProductionBundle[];
  deleteBundle: (bundleId: string) => void;
  updateBundleQc: (
    bundleId: string,
    qc: { pass_qty: number; rework_qty: number; grade_b_qty: number; reject_qty: number; defect_code?: string }
  ) => void;
  sewingLines: SewingLineMetric[];
  subcontractOrders: SubcontractOrder[];
  addSubcontractOrder: (order: SubcontractOrder) => void;
  cartons: PackingCarton[];
  addCarton: (carton: PackingCarton) => void;
  salesOrders: SalesOrder[];
  operations: OperationLogItem[];
  scanQueue: FloorScanMutation[];
  pendingCount: number;
  recordFloorScan: (mutation: FloorScanMutation) => Promise<void>;
  syncOfflineQueue: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>("ar");
  const [theme, setTheme] = useState<Theme>("dark");
  const [density, setDensity] = useState<Density>("comfortable");
  const [dateRange, setDateRange] = useState<DateRangeFilter>({
    preset: "month",
    from: "2026-12-01",
    to: "2026-12-31",
  });
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [config, setConfig] = useState<PlatformConfig>(defaultPlatformConfig);
  const [factoryName, setFactoryName] = useState<string>("");
  const [logoDataUrl, setLogoDataUrl] = useState<string>("");
  const [rolls, setRolls] = useState<FabricRoll[]>(initialFabricRolls);
  const [trims, setTrims] = useState<TrimItem[]>(initialTrims);
  const [cutPlans, setCutPlans] = useState<CutPlan[]>(initialCutPlans);
  const [bundles, setBundles] = useState<ProductionBundle[]>(initialBundles);
  const [sewingLines, setSewingLines] = useState<SewingLineMetric[]>(initialSewingLines);
  const [subcontractOrders, setSubcontractOrders] = useState<SubcontractOrder[]>(initialSubcontractOrders);
  const [cartons, setCartons] = useState<PackingCarton[]>(initialCartons);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>(initialSalesOrders);
  const [operations, setOperations] = useState<OperationLogItem[]>(initialOperations);
  const [scanQueue, setScanQueue] = useState<FloorScanMutation[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [remoteReady, setRemoteReady] = useState(false);

  useEffect(() => {
    const readWithMigration = (newKey: string, oldKey: string): string | null => {
      const current = localStorage.getItem(newKey);
      if (current !== null) return current;
      const legacy = localStorage.getItem(oldKey);
      if (legacy !== null) {
        localStorage.setItem(newKey, legacy);
        return legacy;
      }
      return null;
    };

    try {
      const savedPrefs = readWithMigration("garmentplanet_ui_prefs_v1", "stitchplant_ui_prefs_v1");
      if (savedPrefs) {
        const prefs = JSON.parse(savedPrefs) as { locale?: Locale; theme?: Theme; density?: Density };
        if (prefs.locale === "ar" || prefs.locale === "en") setLocale(prefs.locale);
        if (prefs.theme === "dark" || prefs.theme === "light") setTheme(prefs.theme);
        if (prefs.density === "comfortable" || prefs.density === "floor") setDensity(prefs.density);
      }
      const brandRaw = readWithMigration("garmentplanet_factory_settings_v1", "stitchplant_factory_settings_v1");
      if (brandRaw) {
        const b = JSON.parse(brandRaw);
        if (typeof b.factoryName === "string") setFactoryName(b.factoryName);
        if (typeof b.logoDataUrl === "string") setLogoDataUrl(b.logoDataUrl);
      }
      const saved = readWithMigration("garmentplanet_factory_state_v1", "stitchplant_factory_state_v1");
      if (saved) {
        const p = JSON.parse(saved);
        if (Array.isArray(p.rolls)) setRolls(p.rolls);
        if (Array.isArray(p.cutPlans)) setCutPlans(p.cutPlans);
        if (Array.isArray(p.bundles)) setBundles(p.bundles);
        if (Array.isArray(p.sewingLines)) setSewingLines(p.sewingLines);
        if (Array.isArray(p.subcontractOrders)) setSubcontractOrders(p.subcontractOrders);
        if (Array.isArray(p.cartons)) setCartons(p.cartons);
      }
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  // When Supabase is configured, load the tenant's saved snapshot from the server
  // (overrides demo/local data) and only allow saving back after this resolves.
  useEffect(() => {
    let cancelled = false;
    if (!REMOTE_ENABLED) {
      setRemoteReady(true);
      return;
    }
    (async () => {
      try {
        const res = await fetch("/api/state", { cache: "no-store" });
        if (res.ok) {
          const payload = (await res.json()) as { state?: Record<string, unknown> | null };
          const state = payload.state;
          if (state && !cancelled) {
            if (Array.isArray(state.rolls)) setRolls(state.rolls as FabricRoll[]);
            if (Array.isArray(state.trims)) setTrims(state.trims as TrimItem[]);
            if (Array.isArray(state.cutPlans)) setCutPlans(state.cutPlans as CutPlan[]);
            if (Array.isArray(state.bundles)) setBundles(state.bundles as ProductionBundle[]);
            if (Array.isArray(state.sewingLines)) setSewingLines(state.sewingLines as SewingLineMetric[]);
            if (Array.isArray(state.subcontractOrders)) setSubcontractOrders(state.subcontractOrders as SubcontractOrder[]);
            if (Array.isArray(state.cartons)) setCartons(state.cartons as PackingCarton[]);
            if (Array.isArray(state.salesOrders)) setSalesOrders(state.salesOrders as SalesOrder[]);
            if (Array.isArray(state.operations)) setOperations(state.operations as OperationLogItem[]);
            if (state.config && typeof state.config === "object") {
              setConfig((prev) => ({ ...prev, ...(state.config as Partial<PlatformConfig>) }));
            }
          }
        }
      } catch {
        // Keep local data if the server is unreachable.
      } finally {
        if (!cancelled) setRemoteReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        "garmentplanet_factory_state_v1",
        JSON.stringify({ rolls, trims, cutPlans, bundles, sewingLines, subcontractOrders, cartons, salesOrders })
      );
    } catch {
      // ignore
    }
  }, [hydrated, rolls, trims, cutPlans, bundles, sewingLines, subcontractOrders, cartons, salesOrders]);

  // Debounced save of the tenant snapshot to Supabase (cross-device persistence).
  useEffect(() => {
    if (!REMOTE_ENABLED || !hydrated || !remoteReady) return;
    const timer = setTimeout(() => {
      fetch("/api/state", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          state: { rolls, trims, cutPlans, bundles, sewingLines, subcontractOrders, cartons, salesOrders, operations, config },
        }),
      }).catch(() => undefined);
    }, 1200);
    return () => clearTimeout(timer);
  }, [hydrated, remoteReady, rolls, trims, cutPlans, bundles, sewingLines, subcontractOrders, cartons, salesOrders, operations, config]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsOnline(navigator.onLine);
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    getAllScanMutations().then(setScanQueue);

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const html = document.documentElement;
    html.dir = locale === "ar" ? "rtl" : "ltr";
    html.lang = locale;
    html.classList.toggle("light", theme === "light");
    html.classList.toggle("dark", theme === "dark");
    html.style.colorScheme = theme;
    if (hydrated) {
      try {
        localStorage.setItem("garmentplanet_ui_prefs_v1", JSON.stringify({ locale, theme, density }));
      } catch {
        // ignore
      }
    }
  }, [locale, theme, density, hydrated]);

  const toggleLocale = () => setLocale((prev) => (prev === "en" ? "ar" : "en"));
  const toggleTheme = () => setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  const toggleDensity = () => setDensity((prev) => (prev === "comfortable" ? "floor" : "comfortable"));

  const toggleStation = (key: keyof Omit<PlatformConfig, "overhead_rate_per_sam">) => {
    setConfig((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const updateBranding = (name: string, logo: string) => {
    setFactoryName(name);
    setLogoDataUrl(logo);
  };

  const pushOp = (op: Omit<OperationLogItem, "id" | "timeAgoEn" | "timeAgoAr">) => {
    setOperations((prev) => [
      { ...op, id: `op-${Date.now()}`, timeAgoEn: "Just now", timeAgoAr: "الآن" },
      ...prev.slice(0, 14),
    ]);
  };

  const addRoll = (roll: FabricRoll) => {
    setRolls((prev) => [roll, ...prev]);
    pushOp({
      station: 1,
      refCode: roll.roll_code,
      titleEn: "New Fabric Roll Registered",
      titleAr: "تسجيل رول قماش جديد في المخزن",
      detailEn: `${roll.length_m}m · ${roll.color} · ${roll.shade_lot}`,
      detailAr: `${roll.length_m} متر · ${roll.color} · ${roll.shade_lot}`,
      actor: "Yard Supervisor",
      tone: "info",
    });
  };

  const deductRollMeters = (rollCode: string, meters: number) => {
    setRolls((prev) =>
      prev.map((r) =>
        r.roll_code === rollCode
          ? { ...r, remaining_m: Math.max(0, Number((r.remaining_m - meters).toFixed(2))) }
          : r
      )
    );
    pushOp({
      station: 1,
      refCode: rollCode,
      titleEn: `Issued ${meters}m to Cutting`,
      titleAr: `صرف ${meters} متر للقص عبر QR`,
      detailEn: `Roll ${rollCode} deducted live`,
      detailAr: `تم خصم ${meters} متر من الرول ${rollCode}`,
      actor: "QR Scanner",
      tone: "warning",
    });
  };

  const deleteBundle = (bundleId: string) => {
    setBundles((prev) => prev.filter((b) => b.id !== bundleId));
  };

  const addCutPlanAndBundles = (plan: CutPlan, newBundles: ProductionBundle[]) => {
    setCutPlans((prev) => [plan, ...prev]);
    setBundles((prev) => [...newBundles, ...prev]);

    // Real BOM consumption: deduct trims by cut quantity × qty per garment.
    const totalCutQty = newBundles.reduce((sum, b) => sum + b.cut_qty, 0);
    if (totalCutQty > 0) {
      setTrims((prev) =>
        prev.map((t) => ({
          ...t,
          stock_qty: Math.max(0, Number((t.stock_qty - totalCutQty * t.bom_per_garment).toFixed(3))),
        }))
      );
    }

    pushOp({
      station: 2,
      refCode: plan.cut_plan_code,
      titleEn: `Generated ${newBundles.length} QR Bundles`,
      titleAr: `توليد ${newBundles.length} باندل QR جديد`,
      detailEn: `Eff ${plan.actual_marker_efficiency_pct}% · ${plan.shade_lot}`,
      detailAr: `كفاءة الماركر ${plan.actual_marker_efficiency_pct}% · ${plan.shade_lot}`,
      actor: "Cut Room Lead",
      tone: "success",
    });
  };

  const updateBundleQc = (
    bundleId: string,
    qc: { pass_qty: number; rework_qty: number; grade_b_qty: number; reject_qty: number; defect_code?: string }
  ) => {
    const target = bundles.find((b) => b.id === bundleId);
    setBundles((prev) =>
      prev.map((b) =>
        b.id === bundleId
          ? {
              ...b,
              current_station: 5,
              grade_a_pass_qty: qc.pass_qty,
              rework_qty: qc.rework_qty,
              grade_b_qty: qc.grade_b_qty,
              reject_qty: qc.reject_qty,
              defect_code: qc.defect_code,
            }
          : b
      )
    );
    if (target) {
      pushOp({
        station: 5,
        refCode: target.bundle_code,
        titleEn: "QC Inspection Updated",
        titleAr: "تحديث نتيجة فحص الجودة AQL",
        detailEn: `Pass ${qc.pass_qty}, Rework ${qc.rework_qty}, Reject ${qc.reject_qty}`,
        detailAr: `سليم ${qc.pass_qty}، إعادة ${qc.rework_qty}، مرفوض ${qc.reject_qty}`,
        actor: "QC Inspector",
        tone: qc.reject_qty > 0 ? "warning" : "success",
      });
    }
  };

  const addSubcontractOrder = (order: SubcontractOrder) => {
    setSubcontractOrders((prev) => [order, ...prev]);
    setBundles((prev) =>
      prev.map((b) =>
        b.bundle_code === order.bundle_code
          ? {
              ...b,
              current_station: 4,
              subcontract_cost: b.subcontract_cost + order.sent_qty * order.unit_cost,
              subcontract_damaged_qty: b.subcontract_damaged_qty + order.damaged_qty,
              grade_a_pass_qty: Math.max(0, b.grade_a_pass_qty - order.damaged_qty),
            }
          : b
      )
    );
    pushOp({
      station: 4,
      refCode: order.bundle_code,
      titleEn: `Subcontract Logged (${order.process_type})`,
      titleAr: `تسجيل عملية تصنيع خارجي (${order.process_type})`,
      detailEn: `${order.vendor_name} · ${order.sent_qty} pcs · Dmg ${order.damaged_qty}`,
      detailAr: `${order.vendor_name} · ${order.sent_qty} قطعة · تالف ${order.damaged_qty}`,
      actor: "Finishing Lead",
      tone: order.damaged_qty > 0 ? "danger" : "info",
    });
  };

  const addCarton = (carton: PackingCarton) => {
    setCartons((prev) => [carton, ...prev]);
    pushOp({
      station: 6,
      refCode: carton.carton_code,
      titleEn: "Export Carton Packed & Labeled",
      titleAr: "تجهيز كرتونة تصدير وملصق QR",
      detailEn: `${carton.total_pcs} pcs · ${carton.shade_lot} · ${carton.gross_weight_kg}kg`,
      detailAr: `${carton.total_pcs} قطعة · ${carton.shade_lot} · ${carton.gross_weight_kg} كجم`,
      actor: "Packing Team",
      tone: "success",
    });
  };

  const pushMutationsToServer = async (mutations: FloorScanMutation[]): Promise<Set<string>> => {
    if (mutations.length === 0) return new Set();
    try {
      const res = await fetch("/api/floor/scans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mutations }),
      });
      if (!res.ok) return new Set();
      const data = (await res.json()) as { synced?: string[] };
      return new Set(Array.isArray(data.synced) ? data.synced : []);
    } catch {
      return new Set();
    }
  };

  const recordFloorScan = async (mutation: FloorScanMutation) => {
    // Always queue first, then mark synced only after the server acknowledges.
    const entry: FloorScanMutation = { ...mutation, status: "pending" };
    await enqueueScanMutation(entry);
    setScanQueue((prev) => [entry, ...prev]);

    setSewingLines((prev) =>
      prev.map((line) =>
        line.line_code === mutation.line_code
          ? {
              ...line,
              hourly_actual_pcs: line.hourly_actual_pcs + mutation.completed_qty,
              earned_sam_minutes: line.earned_sam_minutes + mutation.completed_qty * mutation.sam_minutes,
              actual_minutes_spent: line.actual_minutes_spent + mutation.actual_minutes_spent,
              piece_rate_payroll: line.piece_rate_payroll + mutation.completed_qty * mutation.piece_rate,
            }
          : line
      )
    );

    pushOp({
      station: 3,
      refCode: mutation.bundle_code,
      titleEn: `Floor Scan Logged (${mutation.completed_qty} pcs)`,
      titleAr: `تسجيل مسح إنتاجي (${mutation.completed_qty} قطعة)`,
      detailEn: `${mutation.line_code} · ${mutation.op_code} · ${mutation.operator_name}`,
      detailAr: `${mutation.line_code} · ${mutation.op_code} · ${mutation.operator_name}`,
      actor: mutation.operator_name,
      tone: "success",
    });

    if (isOnline) {
      const synced = await pushMutationsToServer([entry]);
      if (synced.has(entry.client_mutation_id)) {
        await markMutationsSynced([entry.client_mutation_id]);
        setScanQueue((prev) =>
          prev.map((m) =>
            m.client_mutation_id === entry.client_mutation_id ? { ...m, status: "synced" } : m
          )
        );
      }
    }
  };

  const syncOfflineQueue = async () => {
    const pending = scanQueue.filter((m) => m.status === "pending");
    if (pending.length === 0) return;
    const synced = await pushMutationsToServer(pending);
    const syncedIds = pending
      .filter((m) => synced.has(m.client_mutation_id))
      .map((m) => m.client_mutation_id);
    if (syncedIds.length === 0) return;
    await markMutationsSynced(syncedIds);
    setScanQueue((prev) =>
      prev.map((m) => (syncedIds.includes(m.client_mutation_id) ? { ...m, status: "synced" } : m))
    );
  };

  const pendingCount = useMemo(() => scanQueue.filter((m) => m.status === "pending").length, [scanQueue]);

  // Auto-flush the offline queue as soon as connectivity returns.
  useEffect(() => {
    if (!isOnline || pendingCount === 0) return;
    void syncOfflineQueue();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOnline, scanQueue]);

  const value: AppContextValue = {
    locale,
    dir: locale === "ar" ? "rtl" : "ltr",
    t: translations[locale],
    toggleLocale,
    theme,
    toggleTheme,
    density,
    toggleDensity,
    dateRange,
    setDateRange,
    isOnline,
    config,
    toggleStation,
    factoryName,
    logoDataUrl,
    updateBranding,
    rolls,
    addRoll,
    deductRollMeters,
    trims,
    cutPlans,
    addCutPlanAndBundles,
    bundles,
    deleteBundle,
    updateBundleQc,
    sewingLines,
    subcontractOrders,
    addSubcontractOrder,
    cartons,
    addCarton,
    salesOrders,
    operations,
    scanQueue,
    pendingCount,
    recordFloorScan,
    syncOfflineQueue,
  };

  return (
    <MotionConfig reducedMotion="user">
      <AppContext.Provider value={value}>{children}</AppContext.Provider>
    </MotionConfig>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
