"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Box,
  Calendar,
  ClipboardCheck,
  Compass,
  Cpu,
  Factory,
  FileSpreadsheet,
  Globe,
  Layers,
  Menu,
  Moon,
  QrCode,
  Scissors,
  Search,
  Sun,
  Tablet,
  Truck,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import { useApp } from "./AppProvider";
import { LogoMark } from "./brand/Logo";
import { CommandPalette } from "./CommandPalette";
import { OnboardingTour } from "./OnboardingTour";
import { Drawer } from "./ui/Drawer";
import { isSupabaseConfigured } from "@/lib/supabase";

interface NavItem {
  href: string;
  label: string;
  desc: string;
  stationCode?: string;
  badge?: string | number;
  badgeTone?: "accent" | "danger" | "success" | "neutral";
  icon: React.ComponentType<{
    className?: string;
    style?: React.CSSProperties;
    "aria-hidden"?: boolean | "true" | "false";
  }>;
  enabled: boolean;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [dateMenuOpen, setDateMenuOpen] = useState(false);
  const {
    t,
    locale,
    toggleLocale,
    theme,
    toggleTheme,
    density,
    toggleDensity,
    dateRange,
    setDateRange,
    isOnline,
    pendingCount,
    syncOfflineQueue,
    config,
    factoryName,
    logoDataUrl,
    rolls,
    bundles,
    sewingLines,
    subcontractOrders,
    cartons,
    salesOrders,
  } = useApp();

  const isAr = locale === "ar";
  const inProcessSubs = subcontractOrders.filter((s) => s.status === "in_process").length;
  const qcAlertBundles = bundles.filter((b) => b.reject_qty > 0 || b.rework_qty > 0).length;

  const navGroups: NavGroup[] = [
    {
      title: t.navGroups.executive,
      items: [
        {
          href: "/dashboard",
          label: t.nav.overview,
          desc: t.nav.overviewDesc,
          icon: Activity,
          enabled: true,
        },
        {
          href: "/dashboard/lean-or",
          label: isAr ? "التصنيع الرشيق وبحوث العمليات" : "Lean & OR Optimizer",
          desc: isAr ? "موازنة الخطوط، Andon، وهالك القص" : "Line balancing, WIP & cutting OR",
          icon: Cpu,
          enabled: true,
        },
        {
          href: "/dashboard/reports",
          label: isAr ? "مركز التقارير التنفيذية (20)" : "Reporting Center (20)",
          desc: isAr ? "تحليل شامل وطباعة A4 وتصدير CSV" : "20 reports, A4 print & CSV export",
          badge: 20,
          badgeTone: "accent",
          icon: FileSpreadsheet,
          enabled: true,
        },
        {
          href: "/dashboard/crm",
          label: isAr ? "إدارة العملاء والصفقات (CRM)" : "Buyers & Export CRM",
          desc: isAr ? "العينات، عروض السعر، العملاء" : "Leads, sampling & FOB quotes",
          icon: Globe,
          enabled: true,
        },
        {
          href: "/dashboard/accounting",
          label: isAr ? "المحاسبة العامة والتكاليف" : "Accounting & COGM",
          desc: isAr ? "الفواتير، الأجور، قائمة الدخل" : "AR/AP, payroll & live P&L",
          icon: FileSpreadsheet,
          enabled: true,
        },
        {
          href: "/dashboard/settings",
          label: isAr ? "إعدادات المصنع والبصمة" : "Factory Settings",
          desc: isAr ? "تفعيل المراحل، العملة، البصمة" : "Modules, currency & biometric",
          icon: Factory,
          enabled: true,
        },
      ],
    },
    {
      title: t.navGroups.materials,
      items: [
        {
          href: "/dashboard/fabric-yard",
          label: t.nav.fabricYard,
          desc: t.nav.fabricYardDesc,
          stationCode: "01",
          badge: rolls.length,
          badgeTone: "neutral",
          icon: Layers,
          enabled: config.enable_station_01_fabric_yard,
        },
        {
          href: "/dashboard/cutting",
          label: t.nav.cutting,
          desc: t.nav.cuttingDesc,
          stationCode: "02",
          badge: bundles.length,
          badgeTone: "neutral",
          icon: Scissors,
          enabled: config.enable_station_02_cutting,
        },
      ],
    },
    {
      title: t.navGroups.production,
      items: [
        {
          href: "/dashboard/sewing-lines",
          label: t.nav.sewingLines,
          desc: t.nav.sewingLinesDesc,
          stationCode: "03",
          badge: sewingLines.length,
          badgeTone: "neutral",
          icon: Cpu,
          enabled: config.enable_station_03_sewing,
        },
        {
          href: "/dashboard/floor-terminal",
          label: t.nav.floorTerminal,
          desc: t.nav.floorTerminalDesc,
          stationCode: "03",
          badge: pendingCount > 0 ? pendingCount : "QR",
          badgeTone: pendingCount > 0 ? "danger" : "accent",
          icon: QrCode,
          enabled: config.enable_station_03_sewing,
        },
        {
          href: "/dashboard/operator-check",
          label: isAr ? "03 · تسجيل 80 ماكينة (بصمة)" : "03 · 80-Machine Daily Log",
          desc: isAr ? "3 ضغطات: أنتج / سليم / هالك" : "3-tap produced, QC pass & waste",
          stationCode: "03",
          badge: 80,
          badgeTone: "success",
          icon: ClipboardCheck,
          enabled: config.enable_station_03_sewing,
        },
      ],
    },
    {
      title: t.navGroups.finishing,
      items: [
        {
          href: "/dashboard/subcontracting",
          label: t.nav.subcontracting,
          desc: t.nav.subcontractingDesc,
          stationCode: "04",
          badge: inProcessSubs > 0 ? inProcessSubs : subcontractOrders.length,
          badgeTone: inProcessSubs > 0 ? "accent" : "neutral",
          icon: Truck,
          enabled: config.enable_station_04_subcontracting,
        },
        {
          href: "/dashboard/quality",
          label: t.nav.quality,
          desc: t.nav.qualityDesc,
          stationCode: "05",
          badge: qcAlertBundles > 0 ? qcAlertBundles : undefined,
          badgeTone: "danger",
          icon: ClipboardCheck,
          enabled: config.enable_station_05_quality,
        },
      ],
    },
    {
      title: t.navGroups.export,
      items: [
        {
          href: "/dashboard/packing",
          label: t.nav.packing,
          desc: t.nav.packingDesc,
          stationCode: "06",
          badge: cartons.length,
          badgeTone: "success",
          icon: Box,
          enabled: config.enable_station_06_packing,
        },
        {
          href: "/dashboard/orders",
          label: t.nav.orders,
          desc: t.nav.ordersDesc,
          stationCode: "06",
          badge: salesOrders.length,
          badgeTone: "neutral",
          icon: FileSpreadsheet,
          enabled: config.enable_station_06_packing,
        },
      ],
    },
  ];

  const badgeStyle = (tone: NonNullable<NavItem["badgeTone"]>): React.CSSProperties => {
    if (tone === "accent") {
      return {
        backgroundColor: "var(--accent-soft)",
        color: "var(--accent-ink)",
        borderColor: "var(--accent-border)",
      };
    }
    if (tone === "danger") {
      return {
        backgroundColor: "var(--danger-soft)",
        color: "var(--danger-ink)",
        borderColor: "var(--danger-border)",
      };
    }
    if (tone === "success") {
      return {
        backgroundColor: "var(--success-soft)",
        color: "var(--success-ink)",
        borderColor: "var(--success-border)",
      };
    }
    return {
      backgroundColor: "var(--bg-elevated)",
      color: "var(--text-muted)",
      borderColor: "var(--border-subtle)",
    };
  };

  const renderSidebarContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div
        className="flex h-14 items-center justify-between border-b px-4"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <Link href="/dashboard" onClick={onNavigate} className="flex items-center gap-2.5 min-w-0">
          {logoDataUrl ? (
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-strong)",
              }}
            >
              <img src={logoDataUrl} alt={factoryName || "Garment Planet OS"} className="h-6 w-6 object-contain" />
            </div>
          ) : (
            <LogoMark size={32} />
          )}
          <div className="min-w-0">
            <div dir="ltr" className="font-mono-kpi truncate text-[13px] font-semibold leading-tight" style={{ color: "var(--text-primary)" }}>
              {factoryName || "Garment Planet OS"}
            </div>
            <div className="truncate text-[11px] leading-tight" style={{ color: "var(--text-muted)" }}>
              {t.subtitle}
            </div>
          </div>
        </Link>
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            className="rounded-lg p-1.5 lg:hidden"
            style={{ color: "var(--text-muted)" }}
            aria-label={isAr ? "إغلاق القائمة" : "Close navigation"}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Grouped Navigation */}
      <nav aria-label={isAr ? "محطات المصنع" : "Factory stations"} className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {navGroups.map((group) => {
          const visibleItems = group.items.filter((item) => item.enabled);
          if (visibleItems.length === 0) return null;
          return (
            <div key={group.title} className="space-y-1">
              <div
                className="px-2.5 pb-1 text-[11px] font-medium"
                style={{ color: "var(--text-muted)" }}
              >
                {group.title}
              </div>
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className="group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                    style={{
                      backgroundColor: active ? "var(--bg-elevated)" : undefined,
                      color: active ? "var(--text-primary)" : "var(--text-secondary)",
                    }}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-1.5 start-0 w-[3px] rounded-full"
                        style={{ backgroundColor: "var(--accent)" }}
                      />
                    )}
                    <Icon
                      className="h-4 w-4 shrink-0"
                      style={{ color: active ? "var(--accent-ink)" : "var(--text-muted)" }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[13px] font-medium leading-tight">
                          {item.stationCode && (
                            <span
                              className="font-mono-kpi me-1.5 text-[10px]"
                              style={{ color: "var(--text-muted)" }}
                            >
                              {item.stationCode}
                            </span>
                          )}
                          {item.label}
                        </span>
                        {item.badge !== undefined && (
                          <span
                            className="font-mono-kpi shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-medium leading-none"
                            style={badgeStyle(item.badgeTone ?? "neutral")}
                          >
                            <bdi dir="ltr">{item.badge}</bdi>
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Bottom Plant Status */}
      <div className="border-t p-3" style={{ borderColor: "var(--border-subtle)" }}>
        <div
          className="rounded-lg border p-3"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <div
                className="font-mono-kpi flex h-8 w-8 shrink-0 items-center justify-center rounded-md border text-[11px] font-semibold"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-strong)",
                  color: "var(--text-primary)",
                }}
              >
                DA
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-medium" style={{ color: "var(--text-primary)" }}>
                  <bdi>Delta Apparel · P01</bdi>
                </div>
                <div
                  className="flex items-center gap-1.5 text-[11px]"
                  style={{ color: isOnline ? "var(--success-ink)" : "var(--accent-ink)" }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: isOnline ? "var(--success)" : "var(--accent)" }}
                  />
                  <span>{isOnline ? t.status.online : t.status.offline}</span>
                </div>
              </div>
            </div>
            {isOnline ? (
              <Wifi className="h-4 w-4 shrink-0" style={{ color: "var(--success-ink)" }} aria-hidden="true" />
            ) : (
              <WifiOff className="h-4 w-4 shrink-0" style={{ color: "var(--accent-ink)" }} aria-hidden="true" />
            )}
          </div>
          {pendingCount > 0 && (
            <button
              type="button"
              onClick={syncOfflineQueue}
              className="btn-accent mt-2.5 w-full px-2.5 py-1.5 text-xs"
            >
              {t.status.syncNow} (<bdi dir="ltr">{pendingCount}</bdi>)
            </button>
          )}
          <Link
            href="/logout"
            className="mt-2.5 block w-full rounded-md border px-2.5 py-1.5 text-center text-[11px] font-semibold transition-colors hover:bg-[var(--bg-elevated)]"
            style={{ borderColor: "var(--border-subtle)", color: "var(--text-secondary)" }}
          >
            {isAr ? "تسجيل الخروج" : "Sign Out"}
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen" data-density={density}>
      <a href="#main-content" className="skip-link">
        {isAr ? "انتقل إلى المحتوى الرئيسي" : "Skip to main content"}
      </a>

      {/* Desktop Sidebar */}
      <aside
        className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-e lg:flex"
        style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
      >
        {renderSidebarContent()}
      </aside>

      {/* Accessible Mobile Drawer */}
      <Drawer
        open={mobileOpen}
        onOpenChange={setMobileOpen}
        title={factoryName || "Garment Planet OS"}
        dir={isAr ? "rtl" : "ltr"}
        side="start"
      >
        {renderSidebarContent(() => setMobileOpen(false))}
      </Drawer>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="card-glass sticky top-0 z-30 flex h-14 items-center justify-between gap-2 px-4 lg:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="btn-secondary flex h-8 w-8 shrink-0 items-center justify-center lg:hidden"
              aria-label={isAr ? "القائمة" : "Open navigation"}
              aria-expanded={mobileOpen}
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="input-control flex h-8 w-44 items-center justify-between gap-2 px-2.5 text-xs sm:w-64 lg:w-80"
              style={{ color: "var(--text-muted)" }}
            >
              <span className="flex min-w-0 items-center gap-2">
                <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{t.common.search}</span>
              </span>
              <kbd
                className="font-mono-kpi hidden rounded border px-1.5 py-0.5 text-[10px] sm:inline-block"
                style={{
                  borderColor: "var(--border-strong)",
                  backgroundColor: "var(--bg-surface)",
                  color: "var(--text-muted)",
                }}
              >
                Ctrl+K
              </kbd>
            </button>

            <span
              className="hidden items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium md:inline-flex"
              style={{
                borderColor: "var(--success-border)",
                backgroundColor: "var(--success-soft)",
                color: "var(--success-ink)",
              }}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--success)" }} />
              {t.status.shiftLive}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Global Historical Date-Range Filter */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setDateMenuOpen((v) => !v)}
                className="btn-secondary flex h-8 items-center gap-1.5 px-2.5 text-xs"
              >
                <Calendar className="h-3.5 w-3.5" style={{ color: "var(--accent-ink)" }} aria-hidden="true" />
                <span className="font-mono-kpi hidden text-[11px] md:inline">
                  <bdi dir="ltr">
                    {dateRange.from} → {dateRange.to}
                  </bdi>
                </span>
                <span className="md:hidden">{isAr ? "الفترة" : "Period"}</span>
              </button>

              {dateMenuOpen && (
                <div
                  className="absolute end-0 top-10 z-50 w-72 rounded-xl border p-3.5"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-strong)",
                    boxShadow: "var(--shadow-overlay)",
                  }}
                >
                  <div className="mb-2.5 flex items-center justify-between text-xs font-medium">
                    <span>{isAr ? "فلترة الفترة التاريخية" : "Historical Date Filter"}</span>
                    <button
                      type="button"
                      onClick={() => setDateMenuOpen(false)}
                      className="rounded p-0.5 hover:bg-[var(--bg-elevated)]"
                      style={{ color: "var(--text-muted)" }}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: "today" as const, ar: "اليوم", en: "Today", from: "2026-12-26", to: "2026-12-26" },
                      { id: "7d" as const, ar: "7 أيام", en: "7 Days", from: "2026-12-19", to: "2026-12-26" },
                      { id: "month" as const, ar: "الشهر", en: "Month", from: "2026-12-01", to: "2026-12-31" },
                      { id: "quarter" as const, ar: "ربع سنة", en: "Quarter", from: "2026-10-01", to: "2026-12-31" },
                      { id: "year" as const, ar: "السنة", en: "Year", from: "2026-01-01", to: "2026-12-31" },
                    ].map((p) => {
                      const active = dateRange.preset === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setDateRange({ preset: p.id, from: p.from, to: p.to });
                            setDateMenuOpen(false);
                          }}
                          className="rounded-md border px-2 py-1.5 text-[11px] font-medium transition-colors"
                          style={{
                            backgroundColor: active ? "var(--accent-soft)" : "var(--bg-elevated)",
                            borderColor: active ? "var(--accent-border)" : "var(--border-subtle)",
                            color: active ? "var(--accent-ink)" : "var(--text-secondary)",
                          }}
                        >
                          {isAr ? p.ar : p.en}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-3 space-y-2 border-t pt-3" style={{ borderColor: "var(--border-subtle)" }}>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="label-control">{isAr ? "من تاريخ" : "From"}</label>
                        <input
                          type="date"
                          value={dateRange.from}
                          onChange={(e) =>
                            setDateRange({ preset: "custom", from: e.target.value, to: dateRange.to })
                          }
                          className="input-control font-mono-kpi w-full px-2 py-1 text-[11px]"
                        />
                      </div>
                      <div>
                        <label className="label-control">{isAr ? "إلى تاريخ" : "To"}</label>
                        <input
                          type="date"
                          value={dateRange.to}
                          onChange={(e) =>
                            setDateRange({ preset: "custom", from: dateRange.from, to: e.target.value })
                          }
                          className="input-control font-mono-kpi w-full px-2 py-1 text-[11px]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={toggleDensity}
              aria-pressed={density === "floor"}
              className="btn-secondary flex h-8 items-center gap-1.5 px-2.5 text-xs whitespace-nowrap"
              style={
                density === "floor"
                  ? {
                      backgroundColor: "var(--accent-soft)",
                      borderColor: "var(--accent-border)",
                      color: "var(--accent-ink)",
                    }
                  : undefined
              }
              title={isAr ? "تبديل وضع الأرضية للتابلت" : "Toggle Floor Mode for tablets"}
            >
              <Tablet className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{isAr ? "وضع الأرضية" : "Floor Mode"}</span>
            </button>

            {(!isOnline || pendingCount > 0) && (
              <button
                type="button"
                onClick={syncOfflineQueue}
                className="flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium whitespace-nowrap"
                style={{
                  backgroundColor: "var(--warning-soft)",
                  borderColor: "var(--warning-border)",
                  color: "var(--warning-ink)",
                }}
              >
                <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {!isOnline
                    ? isAr
                      ? "أوفلاين"
                      : "Offline"
                    : isAr
                    ? `مزامنة (${pendingCount})`
                    : `Sync (${pendingCount})`}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setTourOpen(true)}
              className="btn-secondary hidden h-8 items-center gap-1.5 px-2.5 text-xs sm:flex"
            >
              <Compass className="h-3.5 w-3.5" style={{ color: "var(--accent-ink)" }} aria-hidden="true" />
              <span>{isAr ? "جولة تعريفية" : "Tour"}</span>
            </button>
            <button
              type="button"
              onClick={toggleLocale}
              className="btn-secondary flex h-8 items-center gap-1.5 px-2.5 text-xs"
            >
              <Globe className="h-3.5 w-3.5" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
              <span>{locale === "en" ? "العربية" : "English"}</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="btn-secondary flex h-8 w-8 items-center justify-center"
              aria-label={isAr ? "تغيير المظهر" : "Toggle theme"}
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" style={{ color: "var(--accent-ink)" }} aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" style={{ color: "var(--text-secondary)" }} aria-hidden="true" />
              )}
            </button>
          </div>
        </header>

        {!isSupabaseConfigured() && (
          <div
            role="status"
            className="mx-4 mt-3 rounded-lg border px-3 py-2 text-[11px] font-medium lg:mx-6"
            style={{
              borderColor: "var(--accent-border)",
              backgroundColor: "var(--accent-soft)",
              color: "var(--accent-ink)",
            }}
          >
            {isAr
              ? "وضع العرض التجريبي — البيانات تجريبية ومحفوظة محلياً على هذا المتصفح فقط. اربط Supabase لحفظ البيانات ومزامنتها بين الأجهزة."
              : "Demo mode — data is sample data stored only in this browser. Connect Supabase to persist and sync data across devices."}
          </div>
        )}

        <main id="main-content" className="mx-auto w-full max-w-[1600px] flex-1 p-4 lg:p-6">
          {children}
        </main>
      </div>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
      <OnboardingTour open={tourOpen} onOpenChange={setTourOpen} />
    </div>
  );
}
