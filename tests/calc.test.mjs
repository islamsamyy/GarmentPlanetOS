import test from "node:test";
import assert from "node:assert/strict";
import { computeBundleEconomics } from "../src/lib/factory-data.ts";

function bundle(overrides = {}) {
  return {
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
    grade_a_pass_qty: 100,
    rework_qty: 0,
    grade_b_qty: 0,
    reject_qty: 0,
    ...overrides,
  };
}

test("computeBundleEconomics: zero-drip redistribution with rejects", () => {
  const res = computeBundleEconomics(
    bundle({ cut_qty: 100, grade_a_pass_qty: 90, reject_qty: 10, fabric_cost: 500, trim_cost: 100, labor_cost: 200, overhead_cost: 100 })
  );
  assert.equal(res.total_accumulated_cost, 900);
  assert.equal(res.nominal_unit_cost, 9);
  assert.equal(res.redistributed_grade_a_unit_cost, 10);
  assert.equal(res.total_loss_qty, 10);
  assert.ok(Math.abs(res.uplift_pct - 11.111111) < 0.001);
});

test("computeBundleEconomics: no losses means zero uplift", () => {
  const res = computeBundleEconomics(bundle());
  assert.equal(res.uplift_per_unit, 0);
  assert.equal(res.uplift_pct, 0);
  assert.equal(res.total_loss_qty, 0);
});

test("computeBundleEconomics: counts subcontract damage and grade-B as losses", () => {
  const res = computeBundleEconomics(
    bundle({ grade_a_pass_qty: 80, grade_b_qty: 5, reject_qty: 5, subcontract_damaged_qty: 10, cut_qty: 100 })
  );
  assert.equal(res.total_loss_qty, 20);
  assert.equal(res.redistributed_grade_a_unit_cost, 900 / 80);
});

test("computeBundleEconomics: guards zero cut quantity and zero surviving grade-A", () => {
  const zeroCut = computeBundleEconomics(bundle({ cut_qty: 0, grade_a_pass_qty: 0 }));
  assert.equal(zeroCut.nominal_unit_cost, 0);
  assert.equal(zeroCut.redistributed_grade_a_unit_cost, 0);
  assert.equal(zeroCut.uplift_pct, 0);

  const zeroGradeA = computeBundleEconomics(bundle({ grade_a_pass_qty: 0, reject_qty: 100 }));
  assert.equal(zeroGradeA.redistributed_grade_a_unit_cost, 0);
});
