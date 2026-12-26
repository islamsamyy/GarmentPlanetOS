export interface FaqItem {
  qAr: string;
  aAr: string;
  qEn: string;
  aEn: string;
}

export const HOME_FAQS: FaqItem[] = [
  {
    qAr: "ما هو عزل لوط الصباغة (Shade Lot) ولماذا هو مهم في مصانع الملابس؟",
    aAr: "عزل لوط الصباغة يمنع خلط أثواب القماش ذات درجات اللون المختلفة لنفس الموديل داخل نفس الباندل أو كرتونة الشحن، مما يحمي المصنع من رفض الشحنة عند المراجعة النهائية.",
    qEn: "What is Shade Lot isolation and why does it matter?",
    aEn: "Shade Lot isolation prevents fabric rolls from different dye lots from mixing inside the same bundle or export carton, protecting shipments from buyer rejections.",
  },
  {
    qAr: "كيف يحسب النظام كفاءة الماركر (Marker Efficiency) وهالك القص؟",
    aAr: "يقارن النظام كفاءة الماركر الفعلية بالمخططة (الهدف 85% فأكثر)، ويرصد هالك نهايات الأثواب (End-bit Waste) بالمتر تلقائياً عند توليد باندلات QR.",
    qEn: "How does the system track Marker Efficiency and cutting waste?",
    aEn: "It compares actual vs. planned marker utilization (target ≥ 85%) and logs end-bit waste in meters when generating QR bundles.",
  },
  {
    qAr: "كيف يعمل النظام على أرضية المصنع بدون إنترنت (Offline PWA)؟",
    aAr: "تحفظ شاشة الأرضية عمليات المسح والإنتاج محلياً في IndexedDB مع معرف فريد لمنع التكرار، ثم تزامن البيانات تلقائياً بمجرد عودة الشبكة.",
    qEn: "How does the Offline PWA work on the factory floor?",
    aEn: "The floor terminal stores scans locally in IndexedDB with idempotency keys to avoid duplicates, then syncs automatically when connectivity returns.",
  },
  {
    qAr: "كيف تتم إعادة توزيع تكلفة الهالك والمرفوض على القطع السليمة؟",
    aAr: "عند تسجيل أي مرفوض في فحص الجودة AQL أو تالف عند المغاسل والمطابع، يعيد النظام توزيع إجمالي التكلفة آلياً على القطع السليمة من الدرجة الأولى لحساب هامش FOB/CM الحقيقي.",
    qEn: "How is reject cost redistributed onto Grade-A pieces?",
    aEn: "When AQL rejects or vendor damages are logged, the system automatically spreads total accumulated cost across surviving Grade-A pieces for true FOB/CM margin.",
  },
  {
    qAr: "ما الفرق بين Garment Planet OS والأنظمة العامة مثل Odoo؟",
    aAr: "الأنظمة العامة تعامل الملابس كـ SKU عام، بينما Garment Planet OS مبني خصيصاً لعزل لوط الصباغة، كفاءة الماركر، ربط البصمة بدقائق SAM/SMV، وإعادة توزيع تكلفة المرفوض لحظياً.",
    qEn: "How does Garment Planet OS differ from generic ERPs like Odoo?",
    aEn: "Generic ERPs treat garments as plain SKUs, whereas Garment Planet OS natively enforces Shade Lot isolation, marker efficiency, SAM/SMV tracking, and automatic reject cost uplift.",
  },
  {
    qAr: "ما هي متطلبات التشغيل والطباعة لبدء العمل في المصنع؟",
    aAr: "يعمل النظام من المتصفح أو كتطبيق PWA على التابلت والكمبيوتر، ويدعم ماسحات QR السلكية واللاسلكية (USB / Bluetooth) وطابعات ملصقات الباركود الحرارية.",
    qEn: "What hardware is needed to run the system in a factory?",
    aEn: "It runs in any modern browser or as a PWA on tablets and PCs, and works with standard USB/Bluetooth 2D QR scanners and thermal label printers.",
  },
];
