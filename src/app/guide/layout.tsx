import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "دليل تشغيل المصنع في 14 يوماً",
  description:
    "دليل خطوة بخطوة لتشغيل مصنع الملابس الجاهزة على نظام Garment Planet OS خلال 14 يوماً: من مخزن الأقمشة وعزل لوط الصباغة حتى فحص AQL والتصدير.",
  alternates: { canonical: "/guide" },
  openGraph: {
    title: "دليل تشغيل المصنع في 14 يوماً | Garment Planet OS",
    description:
      "دليل خطوة بخطوة لتشغيل مصنع الملابس الجاهزة خلال 14 يوماً من القماش حتى التصدير.",
    url: "/guide",
  },
};

export default function GuideLayout({ children }: { children: React.ReactNode }) {
  return children;
}
