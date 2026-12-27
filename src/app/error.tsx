"use client";

import React from "react";

export default function GlobalRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div
      dir="rtl"
      className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center"
      style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-primary)" }}
    >
      <h1 className="text-lg font-bold">حدث خطأ غير متوقع</h1>
      <p className="max-w-md text-xs" style={{ color: "var(--text-muted)" }}>
        تعذر تحميل هذا الجزء من النظام. جرّب إعادة المحاولة، وإذا استمرت المشكلة راجع سجل الأخطاء.
      </p>
      {error.digest && (
        <code className="font-mono-kpi rounded border px-2 py-1 text-[11px]" style={{ borderColor: "var(--border-subtle)" }}>
          <bdi dir="ltr">{error.digest}</bdi>
        </code>
      )}
      <button type="button" onClick={reset} className="btn-accent rounded-lg px-4 py-2 text-xs">
        إعادة المحاولة
      </button>
    </div>
  );
}
