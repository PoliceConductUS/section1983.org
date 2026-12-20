import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";

import {
  findDuplicateCases,
  reportedCitation,
} from "./lib/case-duplicates.mjs";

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

const byDocket = (docketA, docketB) =>
  findDuplicateCases([
    page("a", "Alpha v. Beta", "No. 1", docketA),
    page("b", "Gamma v. Delta", "No. 2", docketB),
  ]).length > 0;

test("one docket number written two ways matches", () => {
  for (const [a, b] of [
    ["3:11-cv-887", "3:11-CV-00887-B"],
    ["3:24-cv-1356-E-BN", "3:24-cv-01356-E"],
    ["EP-23-CV-99-KC", "3:23-cv-00099-KC"],
    ["SA-06-CA-760-RF", "5:06-cv-00760"],
    ["97-cv-587", "3:97-CV-0587"],
    ["14 Civ. 9148 (AT) (RLE)", "1:14-cv-09148"],
    ["No. 07-30119", "07-30119"],
    ["92-5208, 93-4090", "93-4090"],
    ["Nos. 07-1 and 07-2", "07-2"],
  ]) {
    assert.equal(byDocket(a, b), true, `${a} / ${b}`);
  }
});

test("different docket numbers stay separate", () => {
  for (const [a, b] of [
    ["3:11-cv-887", "4:11-cv-887"],
    ["SA-12-CV-55", "EP-12-CV-55"],
    ["3:11-cv-887", "3:11-cr-887"],
    ["3:11-cv-887", "3:11-cv-8870"],
    ["N/A", "N/A"],
    ["", ""],
  ]) {
    assert.equal(byDocket(a, b), false, `${a} / ${b}`);
  }
});

const byName = (titleA, titleB) =>
  findDuplicateCases([
    page("a", titleA, "No. 1", "1"),
    page("b", titleB, "No. 2", "2"),
  ]).length > 0;

test("one case name written two ways matches", () => {
  for (const [a, b] of [
    ["U.S. v. Jones", "United States v. Jones"],
    ["Peña v. City of Rio Grande", "Pena v. City of Rio Grande"],
    ["Livingston v. Texas", "Livingston v. State of Texas"],
    ["Texas v. Brown", "State of Texas v. Brown"],
    ["Smith v. Jones et al.", "Jane Smith v. Jones"],
    [
      "Spiller v. City of Texas City Police Department",
      "Spiller v. City of Tex. City, Police Dep't",
    ],
    ["In re Katrina Litig.", "In re Katrina Litigation"],
  ]) {
    assert.equal(byName(a, b), true, `${a} / ${b}`);
  }
});

test("different parties stay separate", () => {
  for (const [a, b] of [
    ["Young v. City of Irving", "Winegarner v. City of Irving"],
    ["Smith v. City of Dallas", "Smith v. Dallas County"],
    ["Johnson v. Harris", "Johnson v. Harris County"],
    ["United States v. Jones", "Jones v. United States"],
  ]) {
    assert.equal(byName(a, b), false, `${a} / ${b}`);
  }
});

test("reporter spacing does not change a citation", () => {
  for (const [a, b] of [
    ["590 U. S. 5", "590 U.S. 5 (2020)"],
    ["1 F. Supp. 3d 4", "1 F.Supp.3d 4"],
    ["299 F. R. D. 527", "299 F.R.D. 527 (N.D. Tex. 2014)"],
    ["453 B.R. 645", "453 B. R. 645"],
  ]) {
    assert.ok(reportedCitation(a), a);
    assert.equal(reportedCitation(a), reportedCitation(b));
  }
  assert.equal(reportedCitation("No. 3:11-CV-39 (N.D. Tex. 2012)"), null);
});
