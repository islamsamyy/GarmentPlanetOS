import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "تسجيل الدخول",
  description: "بوابة دخول المصانع إلى نظام Garment Planet OS لإدارة الإنتاج والتكاليف.",
  alternates: { canonical: "/login" },
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
