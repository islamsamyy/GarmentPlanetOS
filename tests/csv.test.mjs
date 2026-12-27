import test from "node:test";
import assert from "node:assert/strict";
import { parseCsv, parseFabricRollsCsv, toCsv } from "../src/lib/csv.ts";

test("toCsv includes UTF-8 BOM and escapes commas and quotes per RFC-4180", () => {
  const csv = toCsv(
    ["roll_code", "fabric_type", "notes"],
    [["RL-01", "Cotton, Combed", 'He said "OK"']]
  );
  assert.ok(csv.startsWith("\uFEFF"), "Expected UTF-8 BOM for Excel compatibility");
  assert.ok(csv.includes('"Cotton, Combed"'), "Expected comma-containing cell to be quoted");
  assert.ok(csv.includes('"He said ""OK"""'), "Expected embedded quotes to be doubled");
});

test("parseCsv handles BOM, CRLF, quoted commas, and escaped quotes", () => {
  const input = '\uFEFFroll_code,fabric_type,notes\r\nRL-01,"Cotton, Combed","He said ""OK"""\r\n\r\n';
  const { headers, rows } = parseCsv(input);
  assert.deepEqual(headers, ["roll_code", "fabric_type", "notes"]);
  assert.equal(rows.length, 1);
  assert.deepEqual(rows[0], ["RL-01", "Cotton, Combed", 'He said "OK"']);
});

test("parseFabricRollsCsv supports Arabic headers and Arabic-Indic numerals", () => {
  const csv = [
    "كود الرول,نوع القماش,اللون,لوط الصباغة,الطول,التكلفة",
    "RL-AR-01,قطن بيكيه,كحلي,LOT-B2,١٥٠,٥.٢٥",
    ",قطن,أبيض,LOT-B3,100,4.0",
  ].join("\n");

  const { rolls, errors } = parseFabricRollsCsv(csv);
  assert.equal(rolls.length, 1);
  assert.equal(errors.length, 1);
  assert.equal(rolls[0].roll_code, "RL-AR-01");
  assert.equal(rolls[0].shade_lot, "LOT-B2");
  assert.equal(rolls[0].length_m, 150);
  assert.equal(rolls[0].landed_cost_per_m, 5.25);
});
