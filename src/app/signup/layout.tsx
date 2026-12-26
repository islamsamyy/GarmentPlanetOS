import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "إنشاء حساب مصنع جديد",
  description: "تسجيل حساب مصنع جديد وضبط إعدادات التشغيل والماكينات والبصمة والمحطات في Garment Planet OS.",
  alternates: { canonical: "/signup" },
  robots: {
    index: false,
    follow: false,
  },
};

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
