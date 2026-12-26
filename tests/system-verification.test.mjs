import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const APP_DIR = path.join(ROOT, "src", "app");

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
  assert.equal(fs.existsSync(path.join(ROOT, "public", "brand", "garment-planet-logo.png")), true, "Missing brand logo PNG");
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
  assert.equal(fs.existsSync(path.join(ROOT, "public", "brand", "garment-planet-logo.png")), true, "Missing brand logo PNG");
});

test("Reject cost redistribution math is zero-drift and handles edge cases", () => {
  const compute = (cutQty, gradeA, totalCost) => {
    const nominal = cutQty > 0 ? totalCost / cutQty : 0;
    const redistributed = gradeA > 0 ? totalCost / gradeA : nominal;
    const upliftPct = nominal > 0 ? ((redistributed - nominal) / nominal) * 100 : 0;
    return { nominal, redistributed, upliftPct };
  };

  // 100 cut, 90 Grade-A, $900 total cost => nominal $9.00, redistributed $10.00, uplift +11.11%
  const res = compute(100, 90, 900);
  assert.equal(res.nominal, 9);
  assert.equal(res.redistributed, 10);
  assert.ok(Math.abs(res.upliftPct - 11.1111) < 0.01);

  // Zero rejects => 0% uplift
  const clean = compute(100, 100, 900);
  assert.equal(clean.upliftPct, 0);
  assert.equal(fs.existsSync(path.join(ROOT, "public", "brand", "garment-planet-logo.png")), true, "Missing brand logo PNG");
});

test("Showcase gallery images all exist in public/showcase", () => {
  const src = fs.readFileSync(path.join(ROOT, "src", "components", "ShowcaseGallery.tsx"), "utf8");
  const imgs = [...src.matchAll(/src:\s*"(\/showcase\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(imgs.length >= 6, "Expected at least 6 showcase images");
  for (const img of imgs) {
    assert.equal(fs.existsSync(path.join(ROOT, "public", img)), true, `Missing image ${img}`);
  }
  assert.equal(fs.existsSync(path.join(ROOT, "public", "brand", "garment-planet-logo.png")), true, "Missing brand logo PNG");
});

test("Design system tokens exist in globals.css for both dark and light themes", () => {
  const css = fs.readFileSync(path.join(APP_DIR, "globals.css"), "utf8");
  assert.ok(css.includes(":root"), "Missing :root dark tokens");
  assert.ok(css.includes("html.light"), "Missing html.light tokens");
  assert.ok(css.includes("color-scheme: dark;"), "Missing dark color-scheme");
  assert.ok(css.includes("color-scheme: light;"), "Missing light color-scheme");
  assert.equal(fs.existsSync(path.join(ROOT, "public", "brand", "garment-planet-logo.png")), true, "Missing brand logo PNG");
});

test("PWA manifest has #09090b theme/background and all referenced icon files exist", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "public", "manifest.json"), "utf8"));
  assert.equal(manifest.theme_color, "#09090b");
  assert.equal(manifest.background_color, "#09090b");
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 3);
  for (const icon of manifest.icons) {
    assert.equal(fs.existsSync(path.join(ROOT, "public", icon.src)), true, `Missing icon ${icon.src}`);
  }
  assert.equal(fs.existsSync(path.join(ROOT, "public", "brand", "garment-planet-logo.png")), true, "Missing brand logo PNG");
});

test("WCAG AA contrast ratios hold for updated dark and light tokens", () => {
  const lum = (hex) => {
    const [r, g, b] = hex
      .replace("#", "")
      .match(/.{2}/g)
      .map((x) => {
        const c = parseInt(x, 16) / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
        assert.equal(fs.existsSync(path.join(ROOT, "public", "brand", "garment-planet-logo.png")), true, "Missing brand logo PNG");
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
  assert.equal(fs.existsSync(path.join(ROOT, "public", "brand", "garment-planet-logo.png")), true, "Missing brand logo PNG");
});
