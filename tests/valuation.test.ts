import test from "node:test";
import assert from "node:assert/strict";
import { calculateCpp, classifyCpp, pointsAfterTransfer } from "../src/lib/valuation";

test("calculates cents per point", () => {
  assert.equal(calculateCpp(1450, 85, 75000).toFixed(2), "1.82");
});

test("classifies redemption quality", () => {
  assert.equal(classifyCpp(2.1), "Excellent");
  assert.equal(classifyCpp(1.6), "Good");
  assert.equal(classifyCpp(1.2), "Average");
  assert.equal(classifyCpp(0.8), "Poor");
});

test("accounts for transfer ratios and bonuses", () => {
  assert.equal(pointsAfterTransfer(60000, 1, 1, 1), 60000);
  assert.equal(pointsAfterTransfer(60000, 1, 1, 1.25), 48000);
  assert.equal(pointsAfterTransfer(30000, 1, 1.5, 1), 45000);
});
