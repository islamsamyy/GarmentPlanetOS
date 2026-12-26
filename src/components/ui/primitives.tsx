"use client";

import React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export type Tone = "accent" | "success" | "danger" | "info" | "purple" | "neutral";

const TONE_VARS: Record<Tone, { bg: string; color: string; border: string }> = {
  accent: { bg: "var(--accent-soft)", color: "var(--accent-ink)", border: "var(--accent-border)" },
  success: { bg: "var(--success-soft)", color: "var(--success-ink)", border: "var(--success-border)" },
  danger: { bg: "var(--danger-soft)", color: "var(--danger-ink)", border: "var(--danger-border)" },
  info: { bg: "var(--info-soft)", color: "var(--info-ink)", border: "var(--info-border)" },
  purple: { bg: "var(--purple-soft)", color: "var(--purple-ink)", border: "var(--purple-border)" },
  neutral: { bg: "var(--bg-elevated)", color: "var(--text-secondary)", border: "var(--border-subtle)" },
};

/* ============================================================================
   shadcn/ui Core Primitives (CVA + Radix Slot + cn)
   ============================================================================ */

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs font-medium transition-colors disabled:pointer-events-none disabled:opacity-45",
  {
    variants: {
      variant: {
        default: "btn-accent",
        brand: "btn-brand",
        secondary: "btn-secondary",
        ghost: "hover:bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
        destructive:
          "border border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger-ink)] hover:opacity-90",
      },
      size: {
        sm: "h-8 px-2.5 text-xs",
        default: "h-9 px-3.5 text-xs",
        lg: "h-10 px-4 text-sm",
        icon: "h-8 w-8 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
  }
);
Button.displayName = "Button";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("card-industrial", className)} {...props} />;
}

/* ============================================================================
   Garment Planet Domain Primitives
   ============================================================================ */

export function StationTag({ code, label }: { code: string; label?: string }) {
  return (
    <span
      className="factory-ticket inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-medium"
      style={{
        color: "var(--text-secondary)",
      }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--accent)" }} />
      <bdi dir="ltr">{code}</bdi>
      {label ? <span>{label}</span> : null}
    </span>
  );
}

export function PageHeader({
  stationCode,
  stationLabel,
  title,
  description,
  actions,
}: {
  stationCode?: string;
  stationLabel?: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <div
      className="flex flex-col gap-3 border-b pb-5 sm:flex-row sm:items-end sm:justify-between"
      style={{ borderColor: "var(--border-subtle)" }}
    >
      <div className="min-w-0">
        {stationCode && (
          <div className="mb-2">
            <StationTag code={stationCode} label={stationLabel} />
          </div>
        )}
        <h1 className="text-xl font-semibold leading-snug lg:text-2xl">{title}</h1>
        <p className="mt-1 text-xs leading-relaxed sm:text-[13px]" style={{ color: "var(--text-muted)" }}>
          {description}
        </p>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function StatusBadge({
  children,
  tone = "neutral",
  className = "",
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  const v = TONE_VARS[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium leading-tight whitespace-nowrap",
        className
      )}
      style={{ backgroundColor: v.bg, color: v.color, borderColor: v.border }}
    >
      {children}
    </span>
  );
}

export function LotBadge({ code }: { code: string }) {
  return (
    <span
      className="factory-ticket inline-flex items-center px-2 py-0.5 text-[11px] font-medium whitespace-nowrap"
      style={{
        backgroundColor: "var(--accent-soft)",
        color: "var(--accent-ink)",
        borderColor: "var(--accent-border)",
      }}
    >
      <bdi dir="ltr">{code}</bdi>
    </span>
  );
}

export function KpiCard({
  label,
  value,
  suffix,
  meta,
  tone = "neutral",
}: {
  label: string;
  value: React.ReactNode;
  suffix?: React.ReactNode;
  meta: React.ReactNode;
  tone?: "neutral" | "success" | "danger" | "accent";
}) {
  const valueColor =
    tone === "success"
      ? "var(--success-ink)"
      : tone === "danger"
      ? "var(--danger-ink)"
      : tone === "accent"
      ? "var(--accent-ink)"
      : "var(--text-primary)";

  return (
    <div className="card-industrial card-industrial-hover flex flex-col justify-between p-4">
      <span className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
        {label}
      </span>
      <div
        className="font-mono-kpi mt-2.5 flex items-baseline gap-1.5 text-2xl font-semibold leading-none"
        style={{ color: valueColor }}
      >
        <bdi dir="ltr">{value}</bdi>
        {suffix && (
          <span className="text-xs font-normal" style={{ color: "var(--text-muted)" }}>
            <bdi dir="ltr">{suffix}</bdi>
          </span>
        )}
      </div>
      <div className="mt-2.5 text-[11px]" style={{ color: "var(--text-muted)" }}>
        {meta}
      </div>
    </div>
  );
}

export function FeedbackBanner({
  tone = "success",
  message,
  onDismiss,
}: {
  tone?: "success" | "danger" | "info";
  message: string;
  onDismiss?: () => void;
}) {
  const v = TONE_VARS[tone];
  const Icon = tone === "danger" ? AlertTriangle : tone === "info" ? Info : CheckCircle2;
  return (
    <div
      role="status"
      className="flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-xs"
      style={{ backgroundColor: v.bg, borderColor: v.border, color: v.color }}
    >
      <div className="flex min-w-0 items-center gap-2">
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="truncate font-medium">{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 rounded px-1.5 py-0.5 text-[11px] font-medium opacity-80 hover:opacity-100"
        >
          ×
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
      <div
        className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border"
        style={{
          backgroundColor: "var(--bg-elevated)",
          borderColor: "var(--border-subtle)",
          color: "var(--text-muted)",
        }}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
        {title}
      </div>
      {description && (
        <p className="mt-1 max-w-sm text-[11px]" style={{ color: "var(--text-muted)" }}>
          {description}
        </p>
      )}
    </div>
  );
}
