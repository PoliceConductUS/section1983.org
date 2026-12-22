import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { parse } from "yaml";

import {
  findDuplicateCases,
  isSlipCitation,
  reportedCitation,
} from "./lib/case-duplicates.mjs";

// Pairs of decisions, as "<slug>#<decision id>", that look alike and are
// different rulings, such as two opinions in one lawsuit. A pair exempts the
// two decisions' docket comparison and the two pages' case-name comparison.
// Add a pair here only after reading both opinions.
const SEPARATE_RULINGS = [];

const FIFTH = "United States Court of Appeals for the Fifth Circuit";
const page = (id, title, citation, docketNumber, court = FIFTH) => ({
  id,
  title,
  decisions: [{ id: "decision-1", citation, court, docketNumber }],
});

const DECISION_FIELDS = ["citation", "court", "docketNumber"];

function readCases() {
  const dir = new URL("../cases/", import.meta.url);
  return readdirSync(dir, { recursive: true })
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const source = readFileSync(new URL(file, dir), "utf8");
      const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      assert.ok(match, `${file} has no front matter`);
      const data = parse(match[1]);
      // An old-shape page is one decision with the migration's id.
      const decisions = data.decisions ?? [{ id: "decision-1", ...data }];
      for (const decision of decisions) {
        for (const name of DECISION_FIELDS) {
          assert.equal(
            typeof decision[name],
            "string",
            `${file} has no ${name}`,
          );
        }
      }
      return {
        id: file.replace(/\.md$/, ""),
        title: data.title,
        decisions: decisions.map(({ id, citation, court, docketNumber }) => ({
          id,
          citation,
          court,
          docketNumber,
        })),
      };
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

test("every decision cites a reporter, or a docket if it has none", () => {
  const unread = readCases()
    .flatMap(({ id, decisions }) =>
      decisions.map((d) => ({ at: `${id}#${d.id}`, citation: d.citation })),
    )
    .filter(({ citation: c }) => !reportedCitation(c) && !isSlipCitation(c));
  assert.deepEqual(unread, []);
});

test("a later decision sharing a reported citation with another page is a duplicate", () => {
  const a = page("a", "Alpha v. Beta", "No. 1", "1");
  a.decisions.push({
    id: "decision-2",
    citation: "495 F.3d 191 (5th Cir. 2007)",
    court: FIFTH,
    docketNumber: "07-30119",
  });
  const b = page("b", "Gamma v. Delta", "495 F. 3d 191", "07-30120");
  assert.deepEqual(findDuplicateCases([a, b]), ["a and b: same citation"]);
});

test("a separate-rulings pair exempts its docket and the case names only", () => {
  const a = page("a", "Spiller v. Harris County", "No. 1", "3:11-cv-39");
  const b = page("b", "Spiller v. Harris Cnty.", "No. 2", "3:11-CV-39");
  assert.deepEqual(findDuplicateCases([a, b]), [
    "a and b: same docket number, case name",
  ]);
  assert.deepEqual(
    findDuplicateCases([a, b], [["b#decision-1", "a#decision-1"]]),
    [],
  );
  // The pair does not exempt another decision pair's docket.
  b.decisions.push({
    id: "decision-2",
    citation: "No. 3",
    court: FIFTH,
    docketNumber: "3:11-cv-39",
  });
  assert.deepEqual(
    findDuplicateCases([a, b], [["b#decision-1", "a#decision-1"]]),
    ["a and b: same docket number"],
  );
  // A shared reported citation is still a duplicate.
  const c = page("c", "Alpha v. Beta", "495 F.3d 191", "1");
  const d = page("d", "Alpha v. Beta", "495 F.3d 191", "2");
  assert.deepEqual(
    findDuplicateCases([c, d], [["c#decision-1", "d#decision-1"]]),
    ["c and d: same citation"],
  );
});

test("slip citations are the docket and the Supreme Court blank-page forms", () => {
  assert.equal(isSlipCitation("No. 4:24-cv-00123 (E.D. Tex. 2025)"), true);
  assert.equal(isSlipCitation("605 U.S. ___ (2025)"), true);
  assert.equal(isSlipCitation("495 F.3d 191"), false);
});

test("one name typed two ways is a duplicate, even with a wrong docket", () => {
  const pair = [
    page("a", "Spiller v. Harris County", "113 F.4th 573", "22-20028"),
    page("b", "Spiller v. Harris Cnty., Texas", "No. 21-20574", "21-20574"),
  ];
  assert.deepEqual(findDuplicateCases(pair), ["a and b: same case name"]);
  assert.deepEqual(
    findDuplicateCases(pair, [["b#decision-1", "a#decision-1"]]),
    [],
  );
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
    ["07-30119/07-30120", "07-30120"],
    ["07-30119 consolidated with 07-30120", "07-30120"],
    ["Civil Action No. 3:11-cv-39", "3:11-cv-39"],
    ["3:2011-cv-887", "3:11-cv-887"],
    ["CIV.A.H-03-1642", "4:03-cv-1642"],
    ["G-97-246", "3:97-cv-00246"],
    ["RDB-11-0751", "1:11-cv-00751"],
    ["3:94-1815-17", "3:94-cv-1815"],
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
    ["H-03-1642", "G-03-1642"],
    ["PD-0225-11", "PD-0324-17"],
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
    [
      "Doe v. Dallas Indep. Sch. Dist.",
      "Doe v. Dallas Independent School District",
    ],
    ["Doe v. Bd. of Comm'rs", "Doe v. Board of Commissioners"],
    [
      "Monell v. Dep't of Soc. Servs.",
      "Monell v. Department of Social Services",
    ],
    ["Doe v. Univ. Hosp. Auth.", "Doe v. University Hospital Authority"],
    ["Doe v. Pub. Ins. Comm.", "Doe v. Public Insurance Commission"],
    ["Doe v. Legal Ctr.", "Doe v. Legal Center"],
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
    ["Doe v. Smith", "Doe v. Town of Smith"],
    ["Doe v. Texas", "Doe v. Texas Department of Public Safety"],
    ["Doe v. Dallas", "Doe v. Dallas Police Dep't"],
    ["Harris v. Doe", "Harris Hospital v. Doe"],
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
    ["751 F. App'x 869", "751 Fed. Appx. 869 (6th Cir. 2018)"],
    ["495 F.3d 191", "495 Fed. 3d 191"],
    ["2024 WL 1250181", "2024 WL 1250181 (W.D. Tex. Mar. 25, 2024)"],
    ["123 N.E.2d 4", "123 N.E. 2d 4"],
  ]) {
    assert.ok(reportedCitation(a), a);
    assert.equal(reportedCitation(a), reportedCitation(b));
  }
  for (const unreported of [
    "No. 3:11-CV-39 (N.D. Tex. 2012)",
    "No. 14 Civ. 9148 (S.D.N.Y. 2015)",
    "605 U.S. ___ (2025)",
  ]) {
    assert.equal(reportedCitation(unreported), null);
  }
});
