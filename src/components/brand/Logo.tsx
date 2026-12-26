"use client";

import React from "react";
import Image from "next/image";

interface LogoProps {
  size?: number;
  variant?: "mark" | "lockup" | "compact";
  descriptor?: string;
  className?: string;
}

export function LogoMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  const width = Math.round(size * 1.45);
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-lg border px-1.5 py-1 ${className}`}
      style={{
        width,
        height: size,
        backgroundColor: "var(--bg-elevated)",
        borderColor: "var(--accent-border)",
      }}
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
  size = 32,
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
          className="font-mono-kpi text-sm font-semibold tracking-tight truncate"
          style={{ color: "var(--text-primary)" }}
        >
          {variant === "compact" ? "Garment Planet" : "Garment Planet OS"}
        </span>
        {variant === "lockup" && descriptor && (
          <span className="text-[11px] truncate" style={{ color: "var(--text-muted)" }}>
            {descriptor}
          </span>
        )}
      </span>
    </span>
  );
}
