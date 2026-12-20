import assert from "node:assert/strict";
import test from "node:test";

import { caseTitle, fullTitle, metaDescription } from "../src/lib/seo.ts";
import { buildHubIndex } from "../src/lib/case-hub-index.ts";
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
    caseTitle("A v. B", "1 F.2d 1 (5th Cir. 1984) (en banc)", "", []),
    "A v. B (5th Cir. 1984)",
  );
});

test("a state gets a hub page at ten cases", () => {
  const cases = (count, state) =>
    Array.from({ length: count }, (_, i) => ({
      id: `${state}-${i}`,
      tags: [state],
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
    { id: "jail", tags: ["ignored-medical-needs"], court: "" },
    {
      id: "shooting",
      tags: ["mental-health-crisis", "police-shooting"],
      court: "",
    },
  ]);
  assert.deepEqual(topics.get("jail-medical-care"), ["jail"]);
});

test("case titles state the qualified immunity result", () => {
  const title = (...tags) =>
    caseTitle("A v. B", "1 F.3d 1 (5th Cir. 2000)", "Fifth Circuit", tags);
  assert.equal(title("qi-defeated"), "A v. B (5th Cir. 2000): QI Denied");
  assert.equal(title("qi-granted"), "A v. B (5th Cir. 2000): QI Granted");
  assert.equal(
    title("qi-defeated", "qi-granted"),
    "A v. B (5th Cir. 2000): QI Split",
  );
});
