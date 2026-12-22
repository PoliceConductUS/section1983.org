import assert from "node:assert/strict";
import test from "node:test";
import {
  STATE_LIMITATIONS,
  datedPeriods,
  limitationsFor,
} from "../src/lib/sol-data.ts";

test("Louisiana gives two years now and one year for claims that arose on or before July 1, 2024", () => {
  assert.deepEqual(datedPeriods(limitationsFor("louisiana")), [
    {
      years: 2,
      statute: "La. Civ. Code art. 3493.1",
      appliesTo: "Claims that arose on or after July 2, 2024",
      appliesToInline: "claims that arose on or after July 2, 2024",
    },
    {
      years: 1,
      statute: "La. Civ. Code art. 3492",
      appliesTo: "Claims that arose on or before July 1, 2024",
      appliesToInline: "claims that arose on or before July 1, 2024",
    },
  ]);
});

test("Wisconsin gives six years for causes of action accrued before April 5, 2018", () => {
  const [current, earlier] = datedPeriods(limitationsFor("wisconsin"));
  assert.equal(current.years, 3);
  assert.match(current.appliesTo, /on or after April 5, 2018$/);
  assert.equal(earlier.years, 6);
  assert.match(earlier.appliesTo, /on or before April 4, 2018$/);
});

test("a state with no change has one period for all claims", () => {
  assert.deepEqual(datedPeriods(limitationsFor("texas")), [
    {
      years: limitationsFor("texas").years,
      statute: limitationsFor("texas").statute,
      appliesTo: "All claims",
      appliesToInline: "all claims",
    },
  ]);
});

test("every earlier period ends on a valid ISO date", () => {
  for (const s of STATE_LIMITATIONS) {
    for (const p of s.earlierPeriods ?? []) {
      assert.match(p.through, /^\d{4}-\d{2}-\d{2}$/, s.slug);
      assert.ok(!Number.isNaN(Date.parse(p.through)), s.slug);
    }
  }
});
