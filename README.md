# Garment Planet OS — نظام تشغيل مصانع الملابس الجاهزة

نظام متكامل لإدارة مصانع الملابس الجاهزة (MES + ERP) بواجهة عربية أولاً (RTL) مع دعم الإنجليزية، مبني على Next.js 15 وReact 19 وTypeScript وTailwind CSS v4 وSupabase.

## المزايا الأساسية

- **6 محطات إنتاج:** مخزن الأقمشة، القص وتوليد باندلات QR، خطوط الحياكة و80 ماكينة، التصنيع الخارجي والمغاسل، الجودة AQL وإعادة توزيع تكلفة الهالك، التعبئة والتصدير.
- **20 تقريراً تنفيذياً** مع مركز تقارير وطباعة.
- **حسابات تشغيلية:** كفاءة SAM/SMV، كفاءة الماركر وهدر القص، أجور القطعة، هامش FOB/CM، تكلفة القطعة السليمة (Zero-Drift).
- **ورشة Lean & OR:** موازنة الخطوط، عنق الزجاجة، حد WIP.
- **وضع الأرضية (Floor Mode):** أهداف لمس ≥ 48px، واجهة PWA تعمل أوفلاين مع طابور مزامنة IndexedDB.
- **تعدد المستأجرين:** مخطط Supabase مع RLS على كل الجداول (`supabase/migrations`).
- **ثنائي اللغة:** عربي/إنجليزي مع تبديل فوري للاتجاه RTL/LTR.

## التشغيل المحلي

```bash
npm install
cp .env.example .env.local   # ثم عدّل القيم
npm run dev
```

- **وضع العرض التجريبي (Demo Mode):** بدون متغيرات Supabase يعمل التطبيق ببيانات تجريبية محفوظة في `localStorage` فقط، مع شريط تنبيه واضح أعلى لوحة القيادة.
- **وضع الإنتاج:** بعد ضبط متغيرات Supabase يتم فرض تسجيل الدخول على `/dashboard/**` عبر `src/middleware.ts`، وتُحفظ البيانات في PostgreSQL مع عزل RLS لكل مصنع.

## متغيرات البيئة

| المتغير | الاستخدام |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | رابط الموقع العام لـ metadata وsitemap وJSON-LD |
| `NEXT_PUBLIC_SUPABASE_URL` | رابط مشروع Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | المفتاح العام لـ Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | مفتاح سيرفر فقط (webhooks) — لا يوضع في المتصفح |
| `BIOMETRIC_WEBHOOK_SECRET` | سر مشترك يُرسل في هيدر `x-webhook-secret` لأجهزة البصمة |
| `BIOMETRIC_TENANT_ID` | UUID المصنع الافتراضي لبيانات البصمة |

## الأوامر

```bash
npm run typecheck   # فحص TypeScript
npm test            # اختبارات الحسابات + التحقق النظامي
npm run build       # بناء الإنتاج
npm run dev         # تشغيل محلي
```

## نقاط API

- `POST /api/biometric/punch` — استقبال بصمات الحضور (ZKTeco ADMS / Hikvision / Generic Push) بشكل Idempotent. يحفظ في `biometric_attendance_punches` عند تفعيل Supabase.
- `POST /api/floor/scans` — مزامنة مسح الإنتاج من طابور الأوفلاين إلى `sewing_scan_logs` بهوية المستخدم وRLS.

## هيكل المشروع

```
src/app/                 صفحات App Router ومسارات API
src/components/          مكونات الواجهة (AppShell, AppProvider, UI, 3D, QR...)
src/lib/                 البيانات التجريبية، حسابات المصنع، i18n، Supabase، الطابور الأوفلاين
supabase/migrations/     مخطط قاعدة البيانات + RLS + Views
tests/                   اختبارات Node
public/                  الأصول، الأيقونات، PWA manifest وservice worker
```

## قواعد التطوير

راجع [AGENTS.md](AGENTS.md) — أهمها: الصدق في البيانات، عدم كسر المنطق أو المصادقة، عربية أولاً، وتوثيق أي بيانات تجريبية بوضوح.
