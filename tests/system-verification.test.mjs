import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { computeBundleEconomics } from "../src/lib/factory-data.ts";

const ROOT = process.cwd();
const APP_DIR = path.join(ROOT, "src", "app");
const BRAND_LOGO = path.join(ROOT, "public", "brand", "garment-planet-logo.png");

function routeExists(route) {
  if (route === "/") return fs.existsSync(path.join(APP_DIR, "page.tsx"));
  const clean = route.replace(/^\/+/, "");
  return fs.existsSync(path.join(APP_DIR, clean, "page.tsx"));
}

test("All core public and dashboard routes have page.tsx files", () => {
  const expectedRoutes = [
    "/",
    "/guide",
    "/blog",
    "/login",
    "/signup",
    "/logout",
    "/dashboard",
    "/dashboard/accounting",
    "/dashboard/crm",
    "/dashboard/cutting",
    "/dashboard/fabric-yard",
    "/dashboard/floor-terminal",
    "/dashboard/lean-or",
    "/dashboard/operator-check",
    "/dashboard/orders",
    "/dashboard/packing",
    "/dashboard/quality",
    "/dashboard/reports",
    "/dashboard/settings",
    "/dashboard/sewing-lines",
    "/dashboard/subcontracting",
  ];

  for (const r of expectedRoutes) {
    assert.equal(routeExists(r), true, `Missing page.tsx for route: ${r}`);
  }
  assert.equal(fs.existsSync(BRAND_LOGO), true, "Missing brand logo PNG");
});

test("Every href in AppShell.tsx and page.tsx points to an existing route", () => {
  const filesToCheck = [
    path.join(ROOT, "src", "components", "AppShell.tsx"),
    path.join(ROOT, "src", "components", "CommandPalette.tsx"),
    path.join(ROOT, "src", "components", "OnboardingTour.tsx"),
    path.join(ROOT, "src", "components", "WorkflowLayers3D.tsx"),
    path.join(ROOT, "src", "components", "ShowcaseGallery.tsx"),
    path.join(ROOT, "src", "components", "HomePageClient.tsx"),
    path.join(ROOT, "src", "app", "page.tsx"),
  ];

  const hrefRegex = /href:\s*"(\/[^"#?]*)"|href="(\/[^"#?]*)"/g;

  for (const filePath of filesToCheck) {
    const content = fs.readFileSync(filePath, "utf8");
    let match;
    while ((match = hrefRegex.exec(content)) !== null) {
      const target = match[1] || match[2];
      assert.equal(
        routeExists(target),
        true,
        `Broken internal link "${target}" in ${path.relative(ROOT, filePath)}`
      );
    }
  }
});

test("Reject cost redistribution math is zero-drift via computeBundleEconomics", () => {
  const base = {
    id: "bnd-test",
    bundle_code: "BND-TEST",
    order_code: "SO-TEST",
    style_code: "STY-TEST",
    color: "Test",
    size: "L",
    shade_lot: "LOT-TEST",
    cut_qty: 100,
    current_station: 5,
    fabric_cost: 500,
    trim_cost: 100,
    labor_cost: 200,
    overhead_cost: 100,
    subcontract_cost: 0,
    subcontract_damaged_qty: 0,
    grade_a_pass_qty: 90,
    rework_qty: 0,
    grade_b_qty: 0,
    reject_qty: 10,
  };

  const res = computeBundleEconomics(base);
  assert.equal(res.nominal_unit_cost, 9);
  assert.equal(res.redistributed_grade_a_unit_cost, 10);
  assert.ok(Math.abs(res.uplift_pct - 11.1111) < 0.01);

  const clean = computeBundleEconomics({ ...base, grade_a_pass_qty: 100, reject_qty: 0 });
  assert.equal(clean.uplift_pct, 0);
});

test("Showcase gallery images all exist in public/showcase", () => {
  const src = fs.readFileSync(path.join(ROOT, "src", "components", "ShowcaseGallery.tsx"), "utf8");
  const imgs = [...src.matchAll(/src:\s*"(\/showcase\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(imgs.length >= 6, "Expected at least 6 showcase images");
  for (const img of imgs) {
    assert.equal(fs.existsSync(path.join(ROOT, "public", img)), true, `Missing image ${img}`);
  }
});

test("Design system tokens exist in globals.css for both dark and light themes", () => {
  const css = fs.readFileSync(path.join(APP_DIR, "globals.css"), "utf8");
  assert.ok(css.includes(":root"), "Missing :root dark tokens");
  assert.ok(css.includes("html.light"), "Missing html.light tokens");
  assert.ok(css.includes("color-scheme: dark;"), "Missing dark color-scheme");
  assert.ok(css.includes("color-scheme: light;"), "Missing light color-scheme");
});

test("PWA manifest has #09090b theme/background and all referenced icon files exist", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "public", "manifest.json"), "utf8"));
  assert.equal(manifest.theme_color, "#09090b");
  assert.equal(manifest.background_color, "#09090b");
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 3);
  for (const icon of manifest.icons) {
    assert.equal(fs.existsSync(path.join(ROOT, "public", icon.src)), true, `Missing icon ${icon.src}`);
  }
});

test("WCAG AA contrast ratios hold for updated dark and light tokens", () => {
  const lum = (hex) => {
    const [r, g, b] = hex
      .replace("#", "")
      .match(/.{2}/g)
      .map((x) => {
        const c = parseInt(x, 16) / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const cr = (a, b) => {
    const l1 = lum(a);
    const l2 = lum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };
  assert.ok(cr("#8e8e98", "#09090b") >= 4.5);
  assert.ok(cr("#8e8e98", "#111113") >= 4.5);
  assert.ok(cr("#047857", "#fafafa") >= 4.5);
  assert.ok(cr("#047857", "#ffffff") >= 4.5);
  assert.ok(cr("#047857", "#f4f4f5") >= 4.5);
  assert.ok(cr("#ffffff", "#047857") >= 4.5);
  assert.ok(cr("#52525b", "#fafafa") >= 4.5);
  assert.ok(cr("#52525b", "#ffffff") >= 4.5);
});
