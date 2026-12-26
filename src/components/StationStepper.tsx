"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export interface StationStepItem {
  code: string;
  arTitle: string;
  enTitle: string;
  arDesc: string;
  enDesc: string;
  metric: string;
  metricEn: string;
  href: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  tokenVar: string;
}

interface StationStepperProps {
  steps: StationStepItem[];
  activeIndex: number;
  onSelect: (idx: number) => void;
  isAr: boolean;
  mode?: "showcase" | "live";
}

export function StationStepper({
  steps,
  activeIndex,
  onSelect,
  isAr,
  mode = "showcase",
}: StationStepperProps) {
  const selected = steps[activeIndex] ?? steps[0];
  const SelectedIcon = selected.icon;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const nextKey = isAr ? "ArrowLeft" : "ArrowRight";
    const prevKey = isAr ? "ArrowRight" : "ArrowLeft";
    if (e.key === nextKey) {
      e.preventDefault();
      onSelect((idx + 1) % steps.length);
    } else if (e.key === prevKey) {
      e.preventDefault();
      onSelect((idx - 1 + steps.length) % steps.length);
    } else if (e.key === "Home") {
      e.preventDefault();
      onSelect(0);
    } else if (e.key === "End") {
      e.preventDefault();
      onSelect(steps.length - 1);
    }
  };

  return (
    <div className="space-y-4">
      {/* Accessible horizontal step rail */}
      <div
        role="tablist"
        aria-label={isAr ? "مراحل التصنيع الستة" : "Six manufacturing stations"}
        className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
      >
        {steps.map((stage, idx) => {
          const isActive = idx === activeIndex;
          const Icon = stage.icon;
          return (
            <button
              key={stage.code}
              type="button"
              role="tab"
              id={`station-tab-${stage.code}`}
              aria-selected={isActive}
              aria-controls={`station-panel-${stage.code}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onSelect(idx)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className="flex items-center gap-2 rounded-lg border px-3 py-2.5 text-start transition-colors"
              style={{
                backgroundColor: isActive ? "var(--accent-soft)" : "var(--bg-surface)",
                borderColor: isActive ? "var(--accent-border)" : "var(--border-subtle)",
                color: isActive ? "var(--accent-ink)" : "var(--text-secondary)",
              }}
            >
              <span className="factory-ticket px-1.5 py-0.5 text-[11px] font-semibold">
                <bdi dir="ltr">{stage.code}</bdi>
              </span>
              <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: isActive ? stage.tokenVar : "var(--text-muted)" }} />
              <span className="truncate text-xs font-medium">
                {isAr ? stage.arTitle : stage.enTitle}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active station detail panel */}
      <div
        role="tabpanel"
        id={`station-panel-${selected.code}`}
        aria-labelledby={`station-tab-${selected.code}`}
        className="card-industrial p-5"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-strong)" }}
            >
              <SelectedIcon className="h-5 w-5" style={{ color: selected.tokenVar }} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="factory-ticket px-2 py-0.5 text-[11px] font-semibold" style={{ color: "var(--accent-ink)" }}>
                  <bdi dir="ltr">{selected.code}</bdi>
                </span>
                <h3 className="text-base font-semibold">
                  {isAr ? selected.arTitle : selected.enTitle}
                </h3>
                {mode === "live" && (
                  <span className="rounded px-2 py-0.5 text-[10px] font-medium" style={{ backgroundColor: "var(--success-soft)", color: "var(--success-ink)" }}>
                    {isAr ? "نشط" : "Live"}
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                {isAr ? selected.arDesc : selected.enDesc}
              </p>
              <div className="mt-2 font-mono-kpi text-xs font-semibold" style={{ color: "var(--accent-ink)" }}>
                <bdi dir="ltr">{isAr ? selected.metric : selected.metricEn}</bdi>
              </div>
            </div>
          </div>

          <Link
            href={selected.href}
            className="btn-brand inline-flex h-10 shrink-0 items-center justify-center gap-2 px-4 text-xs whitespace-nowrap"
          >
            {isAr ? "افتح المحطة" : "Open Station"}
            <ArrowLeft className="icon-directional h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* All 6 stations always readable in a clean grid (no scroll-jacking trap) */}
      <div className="stitch-rule pt-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {steps.map((stage, idx) => {
            const Icon = stage.icon;
            const isCurrent = idx === activeIndex;
            return (
              <div
                key={stage.code}
                className="card-industrial card-industrial-hover flex flex-col justify-between p-5"
                style={{
                  borderColor: isCurrent ? "var(--accent-border)" : "var(--border-subtle)",
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelect(idx)}
                      className="factory-ticket px-2 py-0.5 text-[11px] font-semibold hover:opacity-90"
                      style={{ color: "var(--accent-ink)" }}
                    >
                      {isAr ? `محطة ${stage.code}` : `Station ${stage.code}`}
                    </button>
                    <Icon className="h-4 w-4" style={{ color: stage.tokenVar }} />
                  </div>
                  <h3 className="mt-3 text-sm font-semibold">{isAr ? stage.arTitle : stage.enTitle}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                    {isAr ? stage.arDesc : stage.enDesc}
                  </p>
                </div>
                <div className="stitch-rule mt-4 flex items-center justify-between pt-3 font-mono-kpi text-[11px]">
                  <span style={{ color: "var(--text-secondary)" }}>
                    <bdi dir="ltr">{isAr ? stage.metric : stage.metricEn}</bdi>
                  </span>
                  <Link href={stage.href} className="font-medium hover:underline" style={{ color: "var(--accent-ink)" }}>
                    {isAr ? "افتح" : "Open"}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
