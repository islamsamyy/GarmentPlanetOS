import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "خطة تطبيق النظام في المصنع",
  description:
    "خطة تطبيق Garment Planet OS في مصانع الملابس خلال أسبوعين بدون تعطيل الإنتاج: تجهيز الباركود، تدريب فريق المخزن والقص والجودة، وتشغيل شاشة الأرضية.",
  alternates: { canonical: "/implementation" },
  openGraph: {
    title: "خطة تطبيق النظام في المصنع | Garment Planet OS",
    description:
      "خطة تطبيق نظام تشغيل مصانع الملابس خلال أسبوعين بدون تعطيل خطوط الإنتاج.",
    url: "/implementation",
  },
};

export default function ImplementationLayout({ children }: { children: React.ReactNode }) {
  return children;
}
