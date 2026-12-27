"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface TouchActionTileProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  sublabel?: string;
  icon?: React.ReactNode;
  active?: boolean;
}

export function TouchActionTile({
  label,
  sublabel,
  icon,
  active = false,
  className = "",
  ...props
}: TouchActionTileProps) {
  return (
    <button
      type="button"
      className={cn(
        "floor-target flex min-h-12 w-full items-center gap-3 rounded-xl border px-4 py-3 text-start transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.985]",
        className
      )}
      style={{
        backgroundColor: active ? "var(--accent-soft)" : "var(--bg-surface)",
        borderColor: active ? "var(--accent-border)" : "var(--border-strong)",
        color: active ? "var(--accent-ink)" : "var(--text-primary)",
      }}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold leading-snug">{label}</span>
        {sublabel && (
          <span className="mt-0.5 block text-xs" style={{ color: "var(--text-muted)" }}>
            {sublabel}
          </span>
        )}
      </span>
    </button>
  );
}
