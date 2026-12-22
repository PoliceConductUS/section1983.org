import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

import { REMOVED_OUTCOME_TAGS } from "../src/lib/case-schema.ts";
import { migrateCaseFile, TAG_OUTCOMES } from "./migrate-case-decisions.mjs";

const SIXTH = "United States Court of Appeals for the Sixth Circuit";
const FIFTH = "United States Court of Appeals for the Fifth Circuit";
const NDTEX = "United States District Court for the Northern District of Texas";
const TCCA = "Texas Court of Criminal Appeals";

const BODY = "\nFirst paragraph: with a colon.\n\n- a list item\n";

// Builds an old-shape case file. `extra` lines go after `docketNumber`.
function oldCase({
  citation = "31 F.3d 375 (6th Cir. 1994)",
  court = SIXTH,
  dateDecided = "1994-08-01",
  courtlistener,
  tags = ["ohio", "excessive-force"],
  extra = [],
} = {}) {
  return [
    "---",
    'title: "Adams v. Metiva"',
    `citation: "${citation}"`,
    `court: "${court}"`,
    `dateDecided: ${dateDecided}`,
    ...extra,
    'docketNumber: "93-1615"',
    ...(courtlistener ? [`courtlistener: "${courtlistener}"`] : []),
    'holding: "The court reversed: a jury decides."',
    "tags:",
    ...tags.map((t) => `  - "${t}"`),
    "officers:",
    '  - name: "Officer Paul Metiva"',
    "citedBy: []",
    "---",
    BODY,
  ].join("\n");
}

function split(text) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  assert.ok(match, "output has front matter");
  return { data: parse(match[1]), body: match[2] };
}

const migrated = (options) => split(migrateCaseFile(oldCase(options)));
const decision = (options) => migrated(options).data.decisions[0];

test("TAG_OUTCOMES covers exactly the removed outcome tags", () => {
  assert.deepEqual(
    Object.keys(TAG_OUTCOMES).sort(),
    [...REMOVED_OUTCOME_TAGS].sort(),
  );
});

test("qi-defeated becomes qi-denied and the tag is removed", () => {
  const { data } = migrated({ tags: ["ohio", "qi-defeated", "landmark"] });
  assert.deepEqual(data.decisions[0].outcomes, ["qi-denied"]);
  assert.deepEqual(data.tags, ["ohio", "landmark"]);
});

test("qi-granted stays qi-granted", () => {
  const { data } = migrated({ tags: ["qi-granted"] });
  assert.deepEqual(data.decisions[0].outcomes, ["qi-granted"]);
  assert.deepEqual(data.tags, []);
});

test("case-dismissed becomes dismissed", () => {
  assert.deepEqual(decision({ tags: ["case-dismissed"] }).outcomes, [
    "dismissed",
  ]);
});

test("survived-mtd becomes survived-dismissal", () => {
  assert.deepEqual(decision({ tags: ["survived-mtd"] }).outcomes, [
    "survived-dismissal",
  ]);
});

test("plaintiff-won is dropped", () => {
  const { data } = migrated({
    tags: ["plaintiff-won", "qi-defeated", "ohio"],
  });
  assert.deepEqual(data.decisions[0].outcomes, ["qi-denied"]);
  assert.deepEqual(data.tags, ["ohio"]);
});

test("several outcome tags keep their file order", () => {
  assert.deepEqual(
    decision({ tags: ["survived-mtd", "ohio", "qi-granted"] }).outcomes,
    ["survived-dismissal", "qi-granted"],
  );
});

test("no outcome tags means no outcomes key", () => {
  assert.equal("outcomes" in decision({ tags: ["ohio"] }), false);
  assert.equal("outcomes" in decision({ tags: ["plaintiff-won"] }), false);
});

test("published on circuit courts follows the citation", () => {
  const cases = [
    ["31 F.3d 375 (6th Cir. 1994)", true],
    ["31 F. 3d 375 (6th Cir. 1994)", true],
    ["900 F.2d 1 (6th Cir. 1990)", true],
    ["90 F.4th 1 (6th Cir. 2024)", true],
    ["290 F. 1 (6th Cir. 1923)", true],
    ["31 F.3d 375 (6th Cir. 1994) (table)", undefined],
    ["751 F. App'x 869 (6th Cir. 2018)", false],
    ["751 Fed. App'x 869 (6th Cir. 2018)", false],
    ["751 Fed. Appx 869 (6th Cir. 2018)", false],
    ["2018 WL 123456 (6th Cir. 2018)", undefined],
    ["No. 23-50185 (5th Cir. 2025)", undefined],
  ];
  for (const [citation, expected] of cases) {
    assert.equal(
      decision({ citation, court: FIFTH }).published,
      expected,
      citation,
    );
  }
});

test("published is unset off circuit courts", () => {
  assert.equal(
    "published" in
      decision({ citation: "1 F.3d 1 (N.D. Tex. 1994)", court: NDTEX }),
    false,
  );
  assert.equal(
    "published" in
      decision({
        citation: "358 S.W.3d 647 (Tex. Crim. App. 2012)",
        court: TCCA,
      }),
    false,
  );
  assert.equal(
    "published" in decision({ court: "Court Not In The Table" }),
    false,
  );
});

test("courtlistener becomes opinionUrl with sourceKind opinion", () => {
  const url = "https://www.courtlistener.com/c/F.3d/31/375/";
  const d = decision({ courtlistener: url });
  assert.equal(d.opinionUrl, url);
  assert.equal(d.sourceKind, "opinion");
});

test("no courtlistener means no opinionUrl and no sourceKind", () => {
  const d = decision();
  assert.equal("opinionUrl" in d, false);
  assert.equal("sourceKind" in d, false);
});

test("the decision gets id decision-1 and no posture", () => {
  const d = decision();
  assert.equal(d.id, "decision-1");
  assert.equal("posture" in d, false);
});

test("dateDecided is written as YYYY-MM-DD", () => {
  for (const dateDecided of ["1994-08-01", '"1994-08-01"']) {
    const text = migrateCaseFile(oldCase({ dateDecided }));
    assert.match(text, /\n {4}dateDecided: 1994-08-01\n/);
  }
});

test("decisions takes the place of citation; decision keys follow the field table", () => {
  const { data } = migrated({
    courtlistener: "https://www.courtlistener.com/c/F.3d/31/375/",
    tags: ["qi-defeated"],
    extra: ['updatedDate: "2025-01-02"'],
  });
  assert.deepEqual(Object.keys(data), [
    "title",
    "decisions",
    "updatedDate",
    "tags",
    "officers",
    "citedBy",
  ]);
  assert.deepEqual(Object.keys(data.decisions[0]), [
    "id",
    "citation",
    "court",
    "dateDecided",
    "docketNumber",
    "outcomes",
    "published",
    "holding",
    "opinionUrl",
    "sourceKind",
  ]);
  assert.equal(data.decisions.length, 1);
  assert.equal(
    data.decisions[0].holding,
    "The court reversed: a jury decides.",
  );
  assert.equal(data.decisions[0].docketNumber, "93-1615");
});

test("the body is left unchanged", () => {
  assert.equal(migrated().body, BODY);
});

test("a second run returns identical text", () => {
  for (const options of [
    {},
    { tags: ["qi-defeated", "plaintiff-won"] },
    { courtlistener: "https://www.courtlistener.com/c/F.3d/31/375/" },
  ]) {
    const once = migrateCaseFile(oldCase(options));
    assert.equal(migrateCaseFile(once), once);
  }
});

// The CLI runs Prettier, so these are the formatted files.
const CLI_INPUTS = {
  "circuit.md": oldCase({
    courtlistener: "https://www.courtlistener.com/c/F.3d/31/375/",
    tags: ["ohio", "qi-defeated", "plaintiff-won"],
  }),
  "unpublished.md": oldCase({
    citation: "751 F. App'x 869 (6th Cir. 2018)",
    tags: ["case-dismissed"],
  }),
  "district.md": oldCase({
    citation: "No. 3:25-cv-3160-N (N.D. Tex. Mar. 13, 2026)",
    court: NDTEX,
    dateDecided: '"2026-03-13"',
    tags: ["survived-mtd", "texas"],
  }),
};

const expectedFile = (decisionLines, tagLines) =>
  [
    "---",
    "title: Adams v. Metiva",
    "decisions:",
    ...decisionLines,
    "tags:",
    ...tagLines,
    "officers:",
    "  - name: Officer Paul Metiva",
    "citedBy: []",
    "---",
    BODY,
  ].join("\n");

const CLI_EXPECTED = {
  "circuit.md": expectedFile(
    [
      "  - id: decision-1",
      "    citation: 31 F.3d 375 (6th Cir. 1994)",
      `    court: ${SIXTH}`,
      "    dateDecided: 1994-08-01",
      "    docketNumber: 93-1615",
      "    outcomes:",
      "      - qi-denied",
      "    published: true",
      '    holding: "The court reversed: a jury decides."',
      "    opinionUrl: https://www.courtlistener.com/c/F.3d/31/375/",
      "    sourceKind: opinion",
    ],
    ["  - ohio"],
  ),
  "unpublished.md": expectedFile(
    [
      "  - id: decision-1",
      "    citation: 751 F. App'x 869 (6th Cir. 2018)",
      `    court: ${SIXTH}`,
      "    dateDecided: 1994-08-01",
      "    docketNumber: 93-1615",
      "    outcomes:",
      "      - dismissed",
      "    published: false",
      '    holding: "The court reversed: a jury decides."',
    ],
    [],
  ).replace("tags:\n", "tags: []\n"),
  "district.md": expectedFile(
    [
      "  - id: decision-1",
      "    citation: No. 3:25-cv-3160-N (N.D. Tex. Mar. 13, 2026)",
      `    court: ${NDTEX}`,
      "    dateDecided: 2026-03-13",
      "    docketNumber: 93-1615",
      "    outcomes:",
      "      - survived-dismissal",
      '    holding: "The court reversed: a jury decides."',
    ],
    ["  - texas"],
  ),
};

const SCRIPT = fileURLToPath(
  new URL("./migrate-case-decisions.mjs", import.meta.url),
);

test("the CLI migrates every file in a directory and formats it", () => {
  const dir = mkdtempSync(join(tmpdir(), "migrate-cases-"));
  try {
    for (const [name, text] of Object.entries(CLI_INPUTS)) {
      writeFileSync(join(dir, name), text);
    }
    execFileSync(process.execPath, [SCRIPT, dir], { stdio: "pipe" });
    for (const [name, expected] of Object.entries(CLI_EXPECTED)) {
      assert.equal(readFileSync(join(dir, name), "utf8"), expected, name);
    }
    // A second run leaves converted, formatted files unchanged.
    execFileSync(process.execPath, [SCRIPT, dir], { stdio: "pipe" });
    for (const [name, expected] of Object.entries(CLI_EXPECTED)) {
      assert.equal(readFileSync(join(dir, name), "utf8"), expected, name);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
