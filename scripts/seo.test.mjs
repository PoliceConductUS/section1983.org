import assert from "node:assert/strict";
import test from "node:test";

import { caseTitle, fullTitle, metaDescription } from "../src/lib/seo.ts";
import {
  STATE_HUB_MIN,
  buildHubIndex,
  hubCaseFromEntry,
  hubLinksForCase,
  hubSummaryFromEntry,
} from "../src/lib/case-hub-index.ts";
import { withTrailingSlash } from "../src/lib/trailing-slash.mjs";

test("internal page links gain one trailing slash", () => {
  for (const [input, expected] of [
    ["/cases/graham-v-connor", "/cases/graham-v-connor/"],
    ["/cases", "/cases/"],
    ["/cases?tags=texas", "/cases/?tags=texas"],
    ["/process/service#waiver", "/process/service/#waiver"],
    ["https://www.section1983.org/about", "https://www.section1983.org/about/"],
  ]) {
    assert.equal(withTrailingSlash(input), expected);
  }
});

test("other links stay unchanged", () => {
  for (const href of [
    "/",
    "/cases/",
    "/downloads/sample.pdf",
    "#main-content",
    "//cdn.example.com/a",
    "https://policeconduct.org/about",
    "mailto:a@example.com",
  ]) {
    assert.equal(withTrailingSlash(href), href);
  }
});

test("the site name is dropped when a title would be too long", () => {
  assert.equal(fullTitle("Venue"), "Venue | section1983.org");
  const long = "Excessive Force Claim Elements and Graham Factors";
  assert.equal(fullTitle(long), long);
});

test("a description never ends inside a sentence", () => {
  const holding =
    "Deputies were entitled to qualified immunity on unlawful search and seizure claims and most excessive force claims, but not on excessive force claims for force used after the suspect was subdued.";
  assert.equal(metaDescription(holding), holding);
});

test("a description stops at a sentence end, not at a case name", () => {
  const first =
    "The court applied Graham v. Connor and held that the force was objectively unreasonable.";
  assert.equal(metaDescription(`${first} ${"More detail ".repeat(20)}`), first);
});

test("a description keeps whole sentences and whole citations", () => {
  const first =
    "The court relied on Smith v. Jones, 12 F. Supp. 3d 45 (N.D. Tex. 2014). Officers were entitled to qualified immunity on the arrest.";
  assert.equal(metaDescription(`${first} ${"More detail ".repeat(20)}`), first);

  const question =
    "Did the officers have probable cause to make the arrest at the park?";
  const rest = "A jury had to decide. ".repeat(10);
  assert.equal(
    metaDescription(`${question} ${rest}`),
    `${question} ${"A jury had to decide. ".repeat(3)}`.trim(),
  );

  const short = "The plaintiff won.";
  const long = `${short} ${"The court then explained the ruling at length and ".repeat(5)}ended.`;
  assert.equal(metaDescription(long), long);
});

test("case titles name the court, not the kind of hearing", () => {
  assert.equal(
    caseTitle("A v. B", "1 F.2d 1 (5th Cir. 1984) (en banc)", "", [], []),
    "A v. B (5th Cir. 1984)",
  );
});

test("a state gets a hub page at ten cases", () => {
  const cases = (count, state) =>
    Array.from({ length: count }, (_, i) => ({
      id: `${state}-${i}`,
      tags: [state],
      outcomes: [],
      court: "",
    }));
  const { states } = buildHubIndex([
    ...cases(10, "texas"),
    ...cases(9, "ohio"),
  ]);
  assert.deepEqual([...states.keys()], ["texas"]);
});

test("the jail medical care hub leaves out police shootings", () => {
  const { topics } = buildHubIndex([
    { id: "jail", tags: ["ignored-medical-needs"], outcomes: [], court: "" },
    {
      id: "shooting",
      tags: ["mental-health-crisis", "police-shooting"],
      outcomes: [],
      court: "",
    },
  ]);
  assert.deepEqual(topics.get("jail-medical-care"), ["jail"]);
});

test("case titles state the qualified immunity result", () => {
  const title = (...outcomes) =>
    caseTitle("A v. B", "1 F.3d 1 (5th Cir. 2000)", FIFTH, [], outcomes);
  assert.equal(title("qi-denied"), "A v. B (5th Cir. 2000): QI Denied");
  assert.equal(title("qi-granted"), "A v. B (5th Cir. 2000): QI Granted");
  assert.equal(
    title("qi-denied", "qi-granted"),
    "A v. B (5th Cir. 2000): QI Split",
  );
});

const FIFTH = "United States Court of Appeals for the Fifth Circuit";
const NDTEX = "United States District Court for the Northern District of Texas";
const SCOTUS = "U.S. Supreme Court";

const decision = (court, outcomes, extra = {}) => ({
  id: "decision-1",
  citation: "1 F.3d 1 (5th Cir. 2000)",
  court,
  dateDecided: "2000-01-01",
  docketNumber: "99-1",
  holding: "Held.",
  ...(outcomes ? { outcomes } : {}),
  ...extra,
});
const entry = (id, tags, decisions) => ({
  id,
  data: { title: `${id} v. City`, tags, decisions },
});
const hubCase = (id, outcomes, tags = [], court = NDTEX) => ({
  id,
  tags,
  outcomes,
  court,
});

test("an in-force QI denial puts a case on the QI denied hub", () => {
  const { topics } = buildHubIndex([
    hubCase("denied", ["qi-denied"]),
    hubCase("none", []),
  ]);
  assert.deepEqual(topics.get("qualified-immunity-denied"), ["denied"]);
});

test("a case with a dismissal and a survival joins both hubs", () => {
  const { topics } = buildHubIndex([
    hubCase("mixed", ["dismissed", "survived-dismissal"]),
  ]);
  assert.deepEqual(topics.get("dismissed-cases"), ["mixed"]);
  assert.deepEqual(topics.get("survived-dismissal"), ["mixed"]);
});

test("a QI grant joins Claims Dismissed or Lost", () => {
  const { topics } = buildHubIndex([hubCase("granted", ["qi-granted"])]);
  assert.deepEqual(topics.get("dismissed-cases"), ["granted"]);
});

test("an outcome that is not in force joins no outcome hub", () => {
  const reversed = entry(
    "reversed",
    [],
    [
      decision(NDTEX, ["qi-denied"]),
      decision(FIFTH, ["reversed-for-defense", "qi-granted"], {
        id: "decision-2",
        dateDecided: "2001-01-01",
        supersedes: [{ id: "decision-1", outcomes: ["qi-denied"] }],
      }),
    ],
  );
  const { topics } = buildHubIndex([hubCaseFromEntry(reversed)]);
  assert.equal(topics.get("qualified-immunity-denied"), undefined);
  assert.deepEqual(topics.get("dismissed-cases"), ["reversed"]);
});

test("a Fifth Circuit headline reaches Louisiana and Mississippi", () => {
  const fifth = hubCaseFromEntry(
    entry("fifth", ["texas"], [decision(FIFTH, ["qi-denied"])]),
  );
  assert.deepEqual(fifth.tags.toSorted(), [
    "louisiana",
    "mississippi",
    "texas",
  ]);
  assert.deepEqual(fifth.outcomes, ["qi-denied"]);
  assert.equal(fifth.court, FIFTH);

  const district = hubCaseFromEntry(
    entry("district", ["texas"], [decision(NDTEX, [])]),
  );
  assert.deepEqual(district.tags, ["texas"]);
});

test("a Supreme Court headline adds national and no state hub", () => {
  const scotus = hubCaseFromEntry(
    entry("scotus", ["texas"], [decision(SCOTUS, ["reversed-for-plaintiff"])]),
  );
  assert.deepEqual(scotus.tags.toSorted(), ["national", "texas"]);
  const { states } = buildHubIndex(
    Array.from({ length: STATE_HUB_MIN }, (_, i) => ({
      ...scotus,
      id: `scotus-${i}`,
    })),
  );
  assert.deepEqual([...states.keys()], ["texas"]);
});

test("an overruled Supreme Court case stays on the Supreme Court hub", () => {
  const overruled = (id) =>
    hubCaseFromEntry(
      entry(
        id,
        [],
        [
          decision(SCOTUS, ["reversed-for-plaintiff"], {
            laterTreatment: [{ kind: "overruled", note: "Overruled." }],
          }),
        ],
      ),
    );
  const cases = ["a", "b", "c"].map(overruled);
  assert.deepEqual(cases[0].outcomes, []);
  const { circuits, topics } = buildHubIndex(cases);
  assert.deepEqual(circuits.get("supreme-court"), ["a", "b", "c"]);
  assert.equal(topics.get("plaintiff-won"), undefined);
});

test("a Fifth Circuit case page links every state hub and each outcome hub once", () => {
  const filler = (state) =>
    Array.from({ length: STATE_HUB_MIN }, (_, i) =>
      hubCase(`${state}-${i}`, [], [state]),
    );
  const fifth = hubCaseFromEntry(
    entry(
      "fifth",
      ["texas"],
      [decision(FIFTH, ["qi-denied", "dismissed", "qi-granted"])],
    ),
  );
  const index = buildHubIndex([
    fifth,
    ...filler("texas"),
    ...filler("louisiana"),
    ...filler("mississippi"),
  ]);
  const links = hubLinksForCase(fifth, index);
  assert.deepEqual(
    links.filter((l) => l.kind === "state").map((l) => l.href),
    [
      "/cases/state/louisiana/",
      "/cases/state/mississippi/",
      "/cases/state/texas/",
    ],
  );
  const outcome = links.filter((l) => l.kind === "outcome").map((l) => l.href);
  assert.deepEqual(outcome, [
    "/cases/topic/qualified-immunity-denied/",
    "/cases/topic/dismissed-cases/",
    "/cases/topic/plaintiff-won/",
  ]);
});

test("a hub summary carries the headline decision and the stored tags", () => {
  const summary = hubSummaryFromEntry(
    entry(
      "young",
      ["texas"],
      [
        decision(NDTEX, ["dismissed"]),
        decision(NDTEX, ["survived-dismissal"], {
          id: "decision-2",
          citation: "No. 3:24-cv-1 (N.D. Tex. Mar. 21, 2025)",
          dateDecided: "2025-03-21",
          holding: "Later.",
        }),
      ],
    ),
  );
  assert.deepEqual(summary, {
    id: "young",
    title: "young v. City",
    tags: ["texas"],
    citation: "No. 3:24-cv-1 (N.D. Tex. Mar. 21, 2025)",
    court: NDTEX,
    dateDecided: new Date("2025-03-21T00:00:00Z"),
    holding: "Later.",
  });
});

test("case titles take the highest in-force outcome label", () => {
  const title = (outcomes, tags = []) =>
    caseTitle("A v. B", "1 F.3d 1 (5th Cir. 2000)", FIFTH, tags, outcomes);
  assert.equal(
    title(["reversed-for-plaintiff"]),
    "A v. B (5th Cir. 2000): Reversed or Vacated for Plaintiff",
  );
  assert.equal(
    title(["judgment-for-plaintiff", "qi-denied", "qi-granted"]),
    "A v. B (5th Cir. 2000): Judgment for Plaintiff",
  );
  assert.equal(
    title(["survived-dismissal", "summary-judgment-for-defense"]),
    "A v. B (5th Cir. 2000): Survived Dismissal",
  );
  assert.equal(
    title([], ["qualified-immunity"]),
    "A v. B (5th Cir. 2000): Qualified Immunity",
  );
  assert.equal(title([], ["texas"]), "A v. B (5th Cir. 2000)");
  assert.equal(
    title(["qi-denied"], ["excessive-force"]),
    "A v. B (5th Cir. 2000): Excessive Force, QI Denied",
  );
});

test("a long case title with a long outcome label stays within 60 characters", () => {
  const name = "Longname v. City of Somewhere";
  const title = caseTitle(
    name,
    "1 F.3d 1 (5th Cir. 2000)",
    FIFTH,
    [],
    ["reversed-for-plaintiff"],
  );
  assert.ok(title.length <= 60, `${title} (${title.length})`);
  assert.equal(title, `${name} (5th Cir. 2000)`);
});
