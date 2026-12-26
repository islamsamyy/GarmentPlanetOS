"use client";

import React, { useEffect, useMemo, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useRouter } from "next/navigation";
import {
  Activity,
  Box,
  ClipboardCheck,
  Cpu,
  FileSpreadsheet,
  Layers,
  QrCode,
  Scissors,
  Search,
  Truck,
  X,
} from "lucide-react";
import { useApp } from "./AppProvider";

interface SearchResult {
  id: string;
  group: string;
  title: string;
  meta: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const { locale, t, rolls, bundles, sewingLines, salesOrders } = useApp();
  const isAr = locale === "ar";
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const items = useMemo<SearchResult[]>(() => {
    const pagesLabel = isAr ? "المحطات والصفحات" : "Stations & Pages";
    const pages: SearchResult[] = [
      { id: "p-home", group: pagesLabel, title: t.nav.overview, meta: t.nav.overviewDesc, href: "/dashboard", icon: Activity },
      { id: "p-01", group: pagesLabel, title: `01 · ${t.nav.fabricYard}`, meta: t.nav.fabricYardDesc, href: "/dashboard/fabric-yard", icon: Layers },
      { id: "p-02", group: pagesLabel, title: `02 · ${t.nav.cutting}`, meta: t.nav.cuttingDesc, href: "/dashboard/cutting", icon: Scissors },
      { id: "p-03", group: pagesLabel, title: `03 · ${t.nav.sewingLines}`, meta: t.nav.sewingLinesDesc, href: "/dashboard/sewing-lines", icon: Cpu },
      { id: "p-qr", group: pagesLabel, title: `03 · ${t.nav.floorTerminal}`, meta: t.nav.floorTerminalDesc, href: "/dashboard/floor-terminal", icon: QrCode },
      { id: "p-04", group: pagesLabel, title: `04 · ${t.nav.subcontracting}`, meta: t.nav.subcontractingDesc, href: "/dashboard/subcontracting", icon: Truck },
      { id: "p-05", group: pagesLabel, title: `05 · ${t.nav.quality}`, meta: t.nav.qualityDesc, href: "/dashboard/quality", icon: ClipboardCheck },
      { id: "p-06", group: pagesLabel, title: `06 · ${t.nav.packing}`, meta: t.nav.packingDesc, href: "/dashboard/packing", icon: Box },
      { id: "p-so", group: pagesLabel, title: `06 · ${t.nav.orders}`, meta: t.nav.ordersDesc, href: "/dashboard/orders", icon: FileSpreadsheet },
    ];

    const rollItems: SearchResult[] = rolls.map((r) => ({
      id: `r-${r.id}`,
      group: isAr ? "رولات القماش" : "Fabric Rolls",
      title: r.roll_code,
      meta: `${r.fabric_type} · ${r.shade_lot} · ${r.remaining_m}m`,
      href: "/dashboard/fabric-yard",
      icon: Layers,
    }));

    const bundleItems: SearchResult[] = bundles.map((b) => ({
      id: `b-${b.id}`,
      group: isAr ? "الباندلات" : "Bundles",
      title: b.bundle_code,
      meta: `${b.style_code} · ${b.size} · ${b.shade_lot}`,
      href: "/dashboard/quality",
      icon: QrCode,
    }));

    const lineItems: SearchResult[] = sewingLines.map((l) => ({
      id: `l-${l.line_code}`,
      group: isAr ? "خطوط الحياكة" : "Sewing Lines",
      title: `${l.line_code} · ${l.line_name}`,
      meta: `${l.hourly_actual_pcs}/${l.hourly_target_pcs} pcs`,
      href: "/dashboard/sewing-lines",
      icon: Cpu,
    }));

    const orderItems: SearchResult[] = salesOrders.map((o) => ({
      id: `o-${o.order_code}`,
      group: isAr ? "أوامر التصدير" : "Export Orders",
      title: `${o.order_code} · ${o.buyer_name}`,
      meta: `${o.style_code} · ${o.pricing_mode}`,
      href: "/dashboard/orders",
      icon: FileSpreadsheet,
    }));

    const all = [...pages, ...rollItems, ...bundleItems, ...lineItems, ...orderItems];
    const q = query.trim().toLowerCase();
    if (!q) return pages;
    return all.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [bundles, isAr, query, rolls, salesOrders, sewingLines, t]);

  const handleSelect = (href: string) => {
    onOpenChange(false);
    router.push(href);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay
          className="fixed inset-0 z-50 backdrop-blur-[2px]"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.55)" }}
        />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed start-1/2 top-[12vh] z-50 w-[min(92vw,34rem)] -translate-x-1/2 rtl:translate-x-1/2 overflow-hidden rounded-xl border"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-strong)",
            boxShadow: "var(--shadow-overlay)",
          }}
        >
          <Dialog.Title className="sr-only">
            {isAr ? "البحث السريع والانتقال" : "Quick search and navigation"}
          </Dialog.Title>
          <div
            className="flex items-center gap-2.5 border-b px-4 py-3"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <Search className="h-4 w-4 shrink-0" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isAr
                  ? "ابحث عن محطة، رول، باندل، خط أو أمر تصدير"
                  : "Jump to station, roll, bundle, line, or order"
              }
              className="w-full bg-transparent text-sm outline-none"
              style={{ color: "var(--text-primary)" }}
            />
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label={isAr ? "إغلاق" : "Close"}
                className="rounded-md p-1 transition-colors"
                style={{ color: "var(--text-muted)" }}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          <div className="max-h-80 overflow-y-auto p-2">
            {items.length === 0 ? (
              <div className="py-8 text-center text-xs" style={{ color: "var(--text-muted)" }}>
                {isAr ? "لا توجد نتائج مطابقة" : "No matching records"}
              </div>
            ) : (
              items.slice(0, 18).map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.href)}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start transition-colors hover:bg-[var(--bg-elevated)]"
                  >
                    <div
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border"
                      style={{
                        backgroundColor: "var(--bg-elevated)",
                        borderColor: "var(--border-subtle)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                        <bdi>{item.title}</bdi>
                      </div>
                      <div className="truncate text-[11px]" style={{ color: "var(--text-muted)" }}>
                        <bdi>{item.meta}</bdi>
                      </div>
                    </div>
                    <span className="shrink-0 text-[10px]" style={{ color: "var(--text-muted)" }}>
                      {item.group}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          <div
            className="flex items-center justify-between border-t px-4 py-2 text-[10px]"
            style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}
          >
            <span>{isAr ? "اضغط Esc للإغلاق" : "Press Esc to close"}</span>
            <kbd
              className="font-mono-kpi rounded border px-1.5 py-0.5"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
            >
              Ctrl+K
            </kbd>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
