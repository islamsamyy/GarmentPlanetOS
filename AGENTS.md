# Garment Planet OS — Agent Guidelines

## Non-Negotiable Rules
- **Truthfulness & Data Integrity**: Do not invent facts, numbers, customers, reviews, ratings, prices, logos, testimonials, or contact details. Every number, feature, and claim must already exist in the codebase or live pages. Keep demo data clearly labelled as demo (e.g., `"Delta Apparel · P01"`, `"بيانات تجريبية"`).
- **No Logic / Auth / Feature Regressions**: Do not modify business logic, calculations, demo data, auth/Supabase behaviour, or remove features during brand, design system, UX, accessibility, performance, or SEO work.
- **Explicit Push Only**: Do not publish, deploy, or open PRs automatically. Only run `git push` when explicitly requested by the user. Do not install new UI libraries or swap the stack. Do not add third-party trackers (GA/GTM/Clarity/Meta Pixel) unless explicitly provided via environment variables.
- **Arabic First (Egyptian Factory Tone)**: All user-facing copy added or edited must be Arabic (Egyptian factory tone), with English technical terms only where the floor already uses them (`SAM/SMV`, `AQL`, `QR`, `PWA`, `FOB/CM`, `Marker Efficiency`, `Shade Lot`). Never apply `letter-spacing` to Arabic. Never write `"الـ"` directly before a number or Latin term (write `"تسجيل 80 ماكينة"`, not `"تسجيل الـ 80 ماكينة"`).
- **Brand Naming & Legacy Cleanup**: Use `"Garment Planet OS"` consistently in Latin alongside `"نظام تشغيل مصانع الملابس الجاهزة"` in Arabic. Use `garmentplanet_` / `garment-planet-` prefixes for storage keys and assets. Do not use `stitchplant` in new code.
- **Truthful Reporting**: Report only what was changed and verified with actual command outputs.

## Design System & Token Rules
- **Three-Layer Token Architecture** in `src/app/globals.css`:
  - **Dark Theme (`:root`)**: Canvas `#09090b`, surface ramp `#111113 / #18181b / #222226`, emerald accent `#3ecf8e`, `--text-secondary: #a1a1aa`, `--text-muted: #8e8e98` (WCAG AA >= 4.5:1 on `#09090b` and `#111113`).
  - **Light Theme (`html.light`)**: Canvas `#fafafa`, surface `#ffffff`, elevated `#f4f4f5`, emerald accent `#047857`, `--accent-hover: #065f46`, `--accent-ink: #047857`, `--success`/`--success-ink: #047857`, `--text-muted: #52525b` (WCAG AA >= 4.5:1).
- **No Hard-Coded Hex Literals in `src/**/*.tsx`**: Use CSS custom properties (`var(--...)`) or `getTokenColor(name, fallback)` from `src/lib/theme-tokens.ts` for Recharts, Canvas, and Three.js.
- **Data-Viz Tokens**: `--chart-1`..`--chart-6` for series, `--viz-active` (`#f5b800` amber family) for active station/attention highlights, `--viz-baseline` for neutral grey, `--viz-loss` (`#f43f5e`).
- **Density Modes**: `data-density="comfortable"` (default office dashboard) and `data-density="floor"` (>= 48px interactive targets for factory tablets).
- **Bidi & Numbers**: Wrap Latin/number/currency/percentage runs in `<bdi dir="ltr">` or use `.font-mono-kpi` (`unicode-bidi: isolate; direction: ltr;`). Use Western digits (`0-9`) consistently.
- **Verification**: Run `npm run typecheck`, `npm run build`, and `npm test` after every phase.
