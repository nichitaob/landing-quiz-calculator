import assert from "node:assert/strict";
import { test } from "node:test";

import { cabinetLength, estimate } from "../js/calc.js";

test("an L-shaped kitchen loses one cabinet depth in the corner", () => {
  assert.equal(cabinetLength({ shape: "corner", walls: [300, 270, 0] }), 300 + 270 - 60);
});

test("tall columns take their width out of the cabinet run", () => {
  assert.equal(cabinetLength({ shape: "line", walls: [300], extras: ["fridge", "oven"] }), 180);
});

test("the band is around the computed total and rounded to hundreds", () => {
  const e = estimate({ shape: "line", walls: [300], front: "pal", top: "laminate", extras: [] });
  // 3 m × 9200 + 3 m × 1150 + install 2900 = 33 950
  assert.equal(e.low, Math.round((33950 * 0.93) / 100) * 100);
  assert.equal(e.high, Math.round((33950 * 1.08) / 100) * 100);
});

test("handleless doors cost 12% more on the cabinets only", () => {
  const base = estimate({ shape: "line", walls: [300], front: "mdf", top: "laminate", extras: [] });
  const gola = estimate({ shape: "line", walls: [300], front: "mdf", top: "laminate", extras: ["gola"] });
  assert.equal(gola.parts.cabinets, Math.round(base.parts.cabinets * 1.12));
  assert.equal(gola.parts.worktop, base.parts.worktop);
});
