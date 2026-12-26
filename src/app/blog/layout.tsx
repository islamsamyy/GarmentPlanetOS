import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "مدونة المصانع: مقالات تشغيل الملابس الجاهزة",
  description:
    "مقالات عملية لإدارة مصانع الملابس الجاهزة: عزل لوط الصباغة، رفع كفاءة الماركر، حساب دقائق SAM/SMV، وتقليل هالك الإنتاج ورفع هامش التصدير.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "مدونة المصانع: مقالات تشغيل الملابس الجاهزة | Garment Planet OS",
    description:
      "مقالات عملية لإدارة مصانع الملابس الجاهزة ورفع كفاءة الماركر وجودة الإنتاج.",
    url: "/blog",
  },
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return children;
}
