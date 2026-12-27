"use client";

import React from "react";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div
      className="card-industrial mx-auto flex max-w-lg flex-col items-center gap-3 p-6 text-center"
      role="alert"
    >
      <h2 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
        تعذر عرض هذه الصفحة
      </h2>
      <p className="text-xs" style={{ color: "var(--text-muted)" }}>
        حدث خطأ أثناء تحميل بيانات الشاشة. بياناتك المحفوظة لم تتأثر.
      </p>
      {error.digest && (
        <code className="font-mono-kpi text-[11px]" style={{ color: "var(--text-muted)" }}>
          <bdi dir="ltr">{error.digest}</bdi>
        </code>
      )}
      <button type="button" onClick={reset} className="btn-accent rounded-lg px-4 py-2 text-xs">
        إعادة المحاولة
      </button>
    </div>
  );
}
