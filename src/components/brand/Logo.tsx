"use client";

import React from "react";
import Image from "next/image";

interface LogoProps {
  size?: number;
  variant?: "mark" | "lockup" | "compact";
  descriptor?: string;
  className?: string;
}

export function LogoMark({ size = 34, className = "" }: { size?: number; className?: string }) {
  const width = Math.round(size * 1.35);
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center bg-transparent ${className}`}
      style={{ width, height: size }}
    >
      <Image
        src="/brand/garment-planet-logo.png"
        alt="Garment Planet OS"
        width={width}
        height={size}
        className="h-full w-full object-contain"
        priority
      />
    </span>
  );
}

export function BrandLogo({
  size = 34,
  variant = "lockup",
  descriptor = "نظام تشغيل مصانع الملابس الجاهزة",
  className = "",
}: LogoProps) {
  if (variant === "mark") {
    return <LogoMark size={size} className={className} />;
  }

  return (
    <span className={`inline-flex items-center gap-2.5 min-w-0 ${className}`}>
      <LogoMark size={size} />
      <span className="flex flex-col min-w-0 leading-tight">
        <span
          dir="ltr"
          className="inline-flex items-center gap-1.5 text-sm sm:text-[15px] font-bold tracking-tight truncate"
          style={{ color: "var(--text-primary)" }}
        >
          <span>Garment Planet</span>
          {variant !== "compact" && (
            <span
              className="font-mono-kpi rounded px-1.5 py-0.5 text-[10px] font-semibold leading-none border"
              style={{
                backgroundColor: "var(--accent-soft)",
                borderColor: "var(--accent-border)",
                color: "var(--accent-ink)",
              }}
            >
              OS
            </span>
          )}
        </span>
        {variant === "lockup" && descriptor && (
          <span className="text-[11px] font-medium truncate" style={{ color: "var(--text-muted)" }}>
            {descriptor}
          </span>
        )}
      </span>
    </span>
  );
}
