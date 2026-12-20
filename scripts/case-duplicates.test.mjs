import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";

import { findDuplicateCases } from "./lib/case-duplicates.mjs";

// Pairs of case pages that look alike and cover different rulings, such as two
// opinions in one lawsuit. Add a pair here only after reading both opinions.
const SEPARATE_RULINGS = [];

const FIFTH = "United States Court of Appeals for the Fifth Circuit";
const page = (id, title, citation, docketNumber, court = FIFTH) => ({
  id,
  title,
  citation,
  docketNumber,
  court,
});

function readCases() {
  const dir = new URL("../cases/", import.meta.url);
  return readdirSync(dir)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const frontmatter = readFileSync(new URL(file, dir), "utf8").split(
        "\n---",
      )[0];
      const field = (name) => {
        const match = frontmatter.match(
          new RegExp(`^${name}: (["']?)(.+)\\1$`, "m"),
        );
        assert.ok(match, `${file} has no ${name}`);
        return match[2];
      };
      return page(
        file.replace(/\.md$/, ""),
        field("title"),
        field("citation"),
        field("docketNumber"),
        field("court"),
      );
    });
}

test("every case page covers a different ruling", () => {
  const cases = readCases();
  assert.ok(cases.length > 0, "no case pages found");
  assert.deepEqual(
    findDuplicateCases(cases, SEPARATE_RULINGS),
    [],
    "Merge the pages, or add the pair to SEPARATE_RULINGS if both rulings are real and different.",
  );
});

test("one name typed two ways is a duplicate, even with a wrong docket", () => {
  const pair = [
    page("a", "Spiller v. Harris County", "113 F.4th 573", "22-20028"),
    page("b", "Spiller v. Harris Cnty., Texas", "No. 21-20574", "21-20574"),
  ];
  assert.deepEqual(findDuplicateCases(pair), ["a and b: same case name"]);
  assert.deepEqual(findDuplicateCases(pair, [["b", "a"]]), []);
});

test("one opinion under two names is a duplicate", () => {
  assert.deepEqual(
    findDuplicateCases([
      page("a", "Alpha v. Beta", "495 F.3d 191 (5th Cir. 2007)", "07-30119"),
      page("b", "In re Gamma Litig.", "495 F. 3d 191", "07-30120"),
    ]),
    ["a and b: same citation"],
  );
});

test("docket numbers match within a court, except at the Supreme Court", () => {
  const pair = (courtA, courtB) =>
    findDuplicateCases([
      page("a", "Alpha v. Beta", "No. 39", "3:11-CV-39", courtA),
      page("b", "Gamma v. Delta", "No. 39", "3:11-cv-39", courtB),
    ]);
  assert.deepEqual(pair(FIFTH, FIFTH), ["a and b: same docket number"]);
  assert.deepEqual(pair(FIFTH, "Supreme Court of Texas"), []);
  assert.deepEqual(pair("U.S. Supreme Court", "U.S. Supreme Court"), []);
});

test("different plaintiffs suing one city are separate cases", () => {
  assert.deepEqual(
    findDuplicateCases([
      page("a", "Young v. City of Irving", "No. 1", "1"),
      page("b", "Winegarner v. City of Irving", "No. 2", "2"),
    ]),
    [],
  );
});
