"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface ChartCardProps {
  title: string;
  subtitle?: string;
  legend?: React.ReactNode;
  isEmpty?: boolean;
  emptyLabel?: string;
  loading?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function ChartCard({
  title,
  subtitle,
  legend,
  isEmpty = false,
  emptyLabel = "لا توجد بيانات متاحة حالياً",
  loading = false,
  className = "",
  children,
}: ChartCardProps) {
  return (
    <div className={cn("card-industrial flex flex-col justify-between p-5", className)}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold">{title}</h3>
          {subtitle && (
            <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
              {subtitle}
            </p>
          )}
        </div>
        {legend && <div className="flex flex-wrap items-center gap-2 text-[11px]">{legend}</div>}
      </div>

      {loading ? (
        <div
          className="flex h-60 items-center justify-center rounded-lg border text-xs"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)", color: "var(--text-muted)" }}
        >
          جاري تحميل الرسم البياني...
        </div>
      ) : isEmpty ? (
        <div
          className="flex h-60 items-center justify-center rounded-lg border text-xs"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)", color: "var(--text-muted)" }}
        >
          {emptyLabel}
        </div>
      ) : (
        <div className="w-full">{children}</div>
      )}
    </div>
  );
}
