import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { parse } from "yaml";

import {
  caseInForceOutcomes,
  checkCrossPage,
  COURT_LEVEL_BUTTONS,
  courtFilterLevel,
  courtLevelLabel,
  decisionBlockModel,
  groupPlaintiffRulings,
  headlineDecision,
  inForceOutcomes,
  isSuperseded,
  laterRulingNotes,
  OUTCOMES,
  outcomeLabel,
  PLAINTIFF_GROUPS,
  POSTURES,
  postureLabel,
} from "../src/lib/case-decisions.ts";
import { caseSchema, caseSchemaFinal } from "../src/lib/case-schema.ts";
import { courtInfo } from "../src/lib/courts.ts";
import { isPersonalStorage } from "../src/lib/personal-storage.ts";

const casesDir = new URL("../cases/", import.meta.url);

function frontMatter(file) {
  const source = readFileSync(new URL(file, casesDir), "utf8");
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  assert.ok(match, `${file} has no front matter`);
  return parse(match[1]);
}

test("every court in cases/ is in the court table", () => {
  let found = 0;
  for (const file of readdirSync(casesDir)) {
    if (!file.endsWith(".md")) continue;
    const { decisions } = frontMatter(file);
    assert.ok(Array.isArray(decisions), `${file} has no decisions array`);
    for (const { court } of decisions) {
      assert.ok(court !== undefined, `${file}: a decision has no court`);
      found += 1;
      assert.ok(courtInfo(court), `${file}: unknown court "${court}"`);
    }
  }
  assert.ok(found > 0);
});

test("court table levels", () => {
  assert.equal(courtInfo("U.S. Supreme Court").level, "supreme-court");
  assert.deepEqual(
    courtInfo(
      "United States District Court for the Northern District of Texas",
    ),
    { level: "district", shortName: "N.D. Tex.", circuit: "fifth" },
  );
  assert.equal(courtInfo("Supreme Court of Texas").published, "always");
  for (const court of [
    "Texas Court of Appeals",
    "Texas Court of Appeals, First District, Houston",
    "Texas Court of Appeals, Fourteenth District, Houston",
    "Texas Court of Appeals, Thirteenth District (Corpus Christi–Edinburg)",
  ]) {
    assert.equal(courtInfo(court).level, "state-intermediate", court);
    assert.equal(courtInfo(court).published, "unless-marked", court);
  }
  assert.equal(courtInfo("Court of Nowhere"), undefined);
  assert.equal(courtInfo("toString"), undefined);
});

test("personal-storage hosts", () => {
  for (const url of [
    "https://drive.google.com/x",
    "https://www.dropbox.com/s/x",
    "https://foo.sharepoint.com/x",
    "https://DRIVE.google.com./x",
  ]) {
    assert.equal(isPersonalStorage(url), true, url);
  }
  for (const url of [
    "https://www.google.com/x",
    "https://www.courtlistener.com/opinion/1/x/",
    "https://notdropbox.com/x",
  ]) {
    assert.equal(isPersonalStorage(url), false, url);
  }
});

const NDTEX = "United States District Court for the Northern District of Texas";
const FIFTH = "United States Court of Appeals for the Fifth Circuit";
const TEX_APP = "Texas Court of Appeals, First District, Houston";

function withoutUndefined(object) {
  return Object.fromEntries(
    Object.entries(object).filter(([, value]) => value !== undefined),
  );
}

function decision(overrides = {}) {
  return withoutUndefined({
    id: "2024-09-motion-to-dismiss",
    citation: "No. 3:24-cv-00123 (N.D. Tex. Sept. 12, 2024)",
    court: NDTEX,
    dateDecided: "2024-09-12",
    docketNumber: "3:24-cv-00123",
    posture: "motion-to-dismiss",
    outcomes: ["survived-dismissal", "qi-denied"],
    holding: "The complaint stated a claim against each officer.",
    opinionUrl: "https://www.courtlistener.com/opinion/1/young/",
    sourceKind: "opinion",
    ...overrides,
  });
}

function circuitDecision(overrides = {}) {
  return decision({
    id: "2025-06-appeal",
    citation: "123 F.4th 456",
    court: FIFTH,
    dateDecided: "2025-06-01",
    docketNumber: "25-10001",
    posture: "interlocutory-appeal",
    outcomes: ["affirmed-for-plaintiff", "qi-denied"],
    published: true,
    ...overrides,
  });
}

function unconfirmedDecision(overrides = {}) {
  return decision({
    id: "2025-01-summary-judgment",
    dateDecided: "2025-01-15",
    posture: undefined,
    outcomes: undefined,
    opinionUrl: undefined,
    sourceKind: "unknown",
    unconfirmed: true,
    ...overrides,
  });
}

function validCase(overrides = {}) {
  return withoutUndefined({
    title: "Young v. City of Irving",
    tags: ["texas", "excessive-force"],
    decisions: [decision()],
    ...overrides,
  });
}

function oneDecision(overrides) {
  return validCase({ decisions: [decision(overrides)] });
}

const SCHEMAS = [
  ["caseSchema", caseSchema],
  ["caseSchemaFinal", caseSchemaFinal],
];

function accepts(schema, data, message) {
  const result = schema.safeParse(data);
  assert.equal(
    result.success,
    true,
    `${message}: ${result.success ? "" : JSON.stringify(result.error.issues)}`,
  );
}

function rejects(schema, data, message) {
  assert.equal(schema.safeParse(data).success, false, message);
}

function bothAccept(data) {
  for (const [name, schema] of SCHEMAS) accepts(schema, data, name);
}

function bothReject(data) {
  for (const [name, schema] of SCHEMAS) rejects(schema, data, name);
}

const youngShaped = () =>
  validCase({
    decisions: [
      decision({ outcomes: ["dismissed", "qi-granted"] }),
      decision({
        id: "2025-03-motion-to-dismiss",
        dateDecided: "2025-03-21",
        outcomes: [
          "survived-dismissal",
          "qi-denied",
          "dismissed",
          "qi-granted",
        ],
        supersedes: [{ id: "2024-09-motion-to-dismiss" }],
      }),
    ],
  });

test("outcome and posture constants", () => {
  assert.deepEqual(
    OUTCOMES.map((o) => o.label),
    [
      "Judgment for Plaintiff",
      "Damages Awarded",
      "Reversed or Vacated for Plaintiff",
      "Affirmed for Plaintiff",
      "Defense Appeal Dismissed",
      "Summary Judgment for Plaintiff",
      "Survived Dismissal",
      "Survived Summary Judgment",
      "QI Denied",
      "Dismissed",
      "QI Granted",
      "Summary Judgment for Defense",
      "Judgment for Defense",
      "Affirmed for Defense",
      "Reversed or Vacated for Defense",
      "Plaintiff Appeal Dismissed",
      "Affirmed",
      "Reversed",
      "Vacated",
      "Other Ruling",
    ],
  );
  const side = (s) =>
    OUTCOMES.filter((o) => o.side === s)
      .map((o) => o.value)
      .sort();
  assert.deepEqual(
    side("plaintiff"),
    [
      "judgment-for-plaintiff",
      "damages-awarded",
      "reversed-for-plaintiff",
      "affirmed-for-plaintiff",
      "defense-appeal-dismissed",
      "summary-judgment-for-plaintiff",
      "survived-dismissal",
      "survived-summary-judgment",
      "qi-denied",
    ].sort(),
  );
  assert.deepEqual(
    side("defense"),
    [
      "dismissed",
      "qi-granted",
      "summary-judgment-for-defense",
      "judgment-for-defense",
      "affirmed-for-defense",
      "reversed-for-defense",
      "plaintiff-appeal-dismissed",
    ].sort(),
  );
  assert.deepEqual(side("neutral"), [
    "affirmed",
    "other-ruling",
    "reversed",
    "vacated",
  ]);
  assert.deepEqual(POSTURES, [
    { value: "screening", label: "Screening" },
    { value: "motion-to-dismiss", label: "Motion to Dismiss" },
    { value: "summary-judgment", label: "Summary Judgment" },
    { value: "trial", label: "Trial" },
    { value: "post-trial", label: "Post-Trial" },
    { value: "interlocutory-appeal", label: "Interlocutory Appeal" },
    { value: "appeal", label: "Appeal" },
    { value: "certiorari", label: "Certiorari" },
    { value: "other", label: "Other" },
  ]);
});

test("schema accepts the single-decision base case", () => {
  bothAccept(validCase());
});

test("schema accepts a Young-shaped two-decision case", () => {
  bothAccept(youngShaped());
});

test("schema accepts a multi-decision case with a circuit appeal", () => {
  bothAccept(validCase({ decisions: [decision(), circuitDecision()] }));
});

test("schema rejects a top-level citation", () => {
  bothReject(validCase({ citation: "123 F.4th 456" }));
});

test("schema rejects the removed outcome tags", () => {
  for (const tag of [
    "plaintiff-won",
    "qi-granted",
    "qi-defeated",
    "case-dismissed",
    "survived-mtd",
  ]) {
    bothReject(validCase({ tags: ["texas", tag] }));
  }
});

test("schema rejects courtlistener and other old decision fields", () => {
  bothReject(
    oneDecision({ courtlistener: "https://www.courtlistener.com/x/" }),
  );
  bothReject(validCase({ court: NDTEX }));
});

test("schema rejects unsorted decisions", () => {
  bothReject(
    validCase({
      decisions: [
        decision({
          id: "2025-03-motion-to-dismiss",
          dateDecided: "2025-03-21",
        }),
        decision(),
      ],
    }),
  );
});

test("schema accepts two decisions on one date in file order", () => {
  bothAccept(
    validCase({
      decisions: [decision(), decision({ id: "2024-09-motion-to-dismiss-2" })],
    }),
  );
});

test("schema rejects a duplicate id", () => {
  bothReject(validCase({ decisions: [decision(), decision()] }));
});

test("schema rejects an id with an uppercase letter", () => {
  bothReject(oneDecision({ id: "2024-09-Motion-to-dismiss" }));
});

test("schema rejects a supersedes id that is not an earlier decision", () => {
  bothReject(
    validCase({
      decisions: [
        decision({ supersedes: [{ id: "2025-03-motion-to-dismiss" }] }),
        decision({
          id: "2025-03-motion-to-dismiss",
          dateDecided: "2025-03-21",
        }),
      ],
    }),
  );
  bothReject(
    validCase({
      decisions: [
        decision({ supersedes: [{ id: "2024-09-motion-to-dismiss" }] }),
      ],
    }),
  );
  bothReject(
    validCase({
      decisions: [
        decision(),
        decision({
          id: "2025-03-motion-to-dismiss",
          dateDecided: "2025-03-21",
          supersedes: [{ id: "no-such-decision" }],
        }),
      ],
    }),
  );
});

test("schema rejects a supersedes outcome the earlier decision lacks", () => {
  bothReject(
    validCase({
      decisions: [
        decision(),
        decision({
          id: "2025-03-motion-to-dismiss",
          dateDecided: "2025-03-21",
          supersedes: [
            { id: "2024-09-motion-to-dismiss", outcomes: ["dismissed"] },
          ],
        }),
      ],
    }),
  );
  bothAccept(
    validCase({
      decisions: [
        decision(),
        decision({
          id: "2025-03-motion-to-dismiss",
          dateDecided: "2025-03-21",
          supersedes: [
            { id: "2024-09-motion-to-dismiss", outcomes: ["qi-denied"] },
          ],
        }),
      ],
    }),
  );
});

test("schema rejects a district supersedes entry naming a circuit decision", () => {
  bothReject(
    validCase({
      decisions: [
        circuitDecision({ dateDecided: "2024-06-01" }),
        decision({ supersedes: [{ id: "2025-06-appeal" }] }),
      ],
    }),
  );
});

test("schema rejects published on a district court and the Supreme Court", () => {
  bothReject(oneDecision({ published: true }));
  bothReject(oneDecision({ published: false }));
  bothReject(
    oneDecision({
      court: "U.S. Supreme Court",
      posture: "certiorari",
      outcomes: ["reversed-for-plaintiff"],
      published: true,
    }),
  );
});

test("schema rejects published on the Supreme Court of Texas", () => {
  bothReject(
    oneDecision({
      court: "Supreme Court of Texas",
      posture: "appeal",
      outcomes: ["affirmed-for-defense"],
      published: true,
    }),
  );
});

test("schema accepts only published: false on a Texas court of appeals", () => {
  const texApp = (published) =>
    oneDecision({
      court: TEX_APP,
      posture: "appeal",
      outcomes: ["affirmed"],
      published,
    });
  bothReject(texApp(true));
  bothAccept(texApp(false));
});

test("schema rejects an unknown court", () => {
  bothReject(oneDecision({ court: "Court of Nowhere" }));
});

test("schema rejects opinionUrl without sourceKind", () => {
  bothReject(oneDecision({ sourceKind: undefined }));
});

test("schema rejects sourceKind opinion or docket-entry without opinionUrl", () => {
  bothReject(oneDecision({ opinionUrl: undefined }));
  bothReject(
    oneDecision({ opinionUrl: undefined, sourceKind: "docket-entry" }),
  );
});

test("schema rejects opinionUrl with sourceKind unknown", () => {
  bothReject(oneDecision({ sourceKind: "unknown" }));
  bothAccept(oneDecision({ sourceKind: "unknown", opinionUrl: undefined }));
});

test("schema rejects an opinionUrl with userinfo", () => {
  bothReject(
    oneDecision({ opinionUrl: "https://user:pass@www.courtlistener.com/x/" }),
  );
  bothReject(
    oneDecision({ opinionUrl: "https://user@www.courtlistener.com/x/" }),
  );
});

test("schema returns an error, not a throw, for a malformed opinionUrl", () => {
  for (const opinionUrl of [
    "www.courtlistener.com/opinion/1/young/",
    "nope",
    "javascript:alert(1)",
  ]) {
    bothReject(oneDecision({ opinionUrl }));
  }
});

test("schema returns an error, not a throw, for a bad id or date", () => {
  bothReject(
    validCase({
      decisions: [
        decision({ id: "Bad Id" }),
        decision({
          id: "Bad Id",
          dateDecided: "2025-03-21",
          supersedes: [{ id: "Bad Id" }],
        }),
      ],
    }),
  );
  bothReject(
    validCase({
      decisions: [
        decision(),
        decision({ id: "b-1", dateDecided: "not a date" }),
      ],
    }),
  );
});

test("schema rejects a dateDecided that is not a date or YYYY-MM-DD", () => {
  for (const dateDecided of [
    null,
    "",
    0,
    true,
    "2024",
    "March 1, 2024",
    "2024-02-30",
  ]) {
    bothReject(validCase({ decisions: [{ ...decision(), dateDecided }] }));
  }
});

test("schema accepts a dateDecided Date or YYYY-MM-DD string", () => {
  for (const dateDecided of [new Date("2024-03-01"), "2024-03-01"]) {
    const data = oneDecision({ dateDecided });
    bothAccept(data);
    assert.deepEqual(
      caseSchema.parse(data).decisions[0].dateDecided,
      new Date("2024-03-01"),
    );
  }
});

test("schema rejects an updatedDate that is not a date or YYYY-MM-DD", () => {
  for (const updatedDate of ["", 0, true, "2024", "March 1, 2024"]) {
    bothReject(validCase({ updatedDate }));
  }
});

test("schema accepts an updatedDate Date, YYYY-MM-DD string, or null", () => {
  for (const updatedDate of [new Date("2024-03-01"), "2024-03-01", null]) {
    bothAccept(validCase({ updatedDate }));
  }
});

test("schema rejects empty and whitespace-only text fields", () => {
  const treatment = (overrides) =>
    oneDecision({
      laterTreatment: [
        { kind: "limited", note: "Limited by a later case.", ...overrides },
      ],
    });
  bothAccept(treatment({ case: "a-v-b" }));
  for (const value of ["", "   "]) {
    for (const [field, data] of [
      ["title", validCase({ title: value })],
      ["citation", oneDecision({ citation: value })],
      ["docketNumber", oneDecision({ docketNumber: value })],
      ["holding", oneDecision({ holding: value })],
      ["note", treatment({ note: value })],
      ["case", treatment({ case: value })],
    ]) {
      for (const [name, schema] of SCHEMAS) {
        rejects(schema, data, `${name} ${field} ${JSON.stringify(value)}`);
      }
    }
  }
});

test("every plaintiff-side outcome is in exactly one plaintiff group", () => {
  for (const { value, side } of OUTCOMES) {
    if (side !== "plaintiff") continue;
    const groups = PLAINTIFF_GROUPS.filter((g) => g.outcomes.includes(value));
    assert.equal(groups.length, 1, value);
  }
});

test("schema rejects an opinionUrl on personal storage", () => {
  bothReject(oneDecision({ opinionUrl: "https://drive.google.com/file/d/x" }));
  bothReject(oneDecision({ opinionUrl: "https://www.dropbox.com/s/x" }));
});

test("schema rejects an opinionUrl on storage.courtlistener.com", () => {
  bothReject(
    oneDecision({
      opinionUrl: "https://storage.courtlistener.com/recap/gov.uscourts.x.pdf",
    }),
  );
});

test("schema rejects an empty outcomes list and an unknown outcome", () => {
  bothReject(oneDecision({ outcomes: [] }));
  bothReject(oneDecision({ outcomes: ["plaintiff-won"] }));
});

test("schema rejects posture report-and-recommendation", () => {
  bothReject(oneDecision({ posture: "report-and-recommendation" }));
});

test("schema rejects an empty decisions list", () => {
  bothReject(validCase({ decisions: [] }));
  bothReject(validCase({ decisions: undefined }));
});

test("schema rejects two headline decisions and headline: false", () => {
  bothReject(
    validCase({
      decisions: [
        decision({ headline: true }),
        decision({
          id: "2025-03-motion-to-dismiss",
          dateDecided: "2025-03-21",
          headline: true,
        }),
      ],
    }),
  );
  bothReject(oneDecision({ headline: false }));
  bothAccept(
    validCase({
      decisions: [
        decision({ headline: true }),
        decision({
          id: "2025-03-motion-to-dismiss",
          dateDecided: "2025-03-21",
        }),
      ],
    }),
  );
});

test("schema rejects unconfirmed: false", () => {
  bothReject(oneDecision({ unconfirmed: false }));
});

test("schema rejects unconfirmed without sourceKind", () => {
  bothReject(
    validCase({ decisions: [unconfirmedDecision({ sourceKind: undefined })] }),
  );
});

test("schema rejects unconfirmed with outcomes, posture, or published", () => {
  bothReject(
    validCase({
      decisions: [unconfirmedDecision({ outcomes: ["qi-denied"] })],
    }),
  );
  bothReject(
    validCase({
      decisions: [unconfirmedDecision({ posture: "summary-judgment" })],
    }),
  );
  bothReject(
    validCase({
      decisions: [
        unconfirmedDecision({
          court: FIFTH,
          citation: "No. 25-10001 (5th Cir. Jan. 15, 2025)",
          published: true,
        }),
      ],
    }),
  );
});

test("schema rejects outcomes in an unconfirmed decision's supersedes", () => {
  const withSupersedes = (entry) =>
    validCase({
      decisions: [decision(), unconfirmedDecision({ supersedes: [entry] })],
    });
  bothReject(
    withSupersedes({
      id: "2024-09-motion-to-dismiss",
      outcomes: ["qi-denied"],
    }),
  );
  bothAccept(withSupersedes({ id: "2024-09-motion-to-dismiss" }));
});

test("schema accepts an unconfirmed decision with no outcomes", () => {
  bothAccept(validCase({ decisions: [decision(), unconfirmedDecision()] }));
  bothAccept(
    validCase({
      decisions: [
        unconfirmedDecision({
          sourceKind: "opinion",
          opinionUrl: "https://www.courtlistener.com/opinion/2/x/",
        }),
      ],
    }),
  );
});

test("schema rejects a laterTreatment outcome the decision lacks", () => {
  bothReject(
    oneDecision({
      laterTreatment: [
        {
          kind: "overruled",
          note: "Abrogated by X, 1 U.S. 1.",
          outcomes: ["dismissed"],
        },
      ],
    }),
  );
  bothAccept(
    oneDecision({
      laterTreatment: [
        {
          kind: "overruled",
          note: "Abrogated by X, 1 U.S. 1.",
          outcomes: ["qi-denied"],
        },
      ],
    }),
  );
});

test("schema rejects reversed without case", () => {
  bothReject(
    oneDecision({
      laterTreatment: [{ kind: "reversed", note: "Reversed by X." }],
    }),
  );
  bothAccept(
    oneDecision({
      laterTreatment: [
        { kind: "reversed", note: "Reversed by X.", case: "x-v-y" },
      ],
    }),
  );
});

test("schema rejects laterTreatment.decision without case", () => {
  bothReject(
    oneDecision({
      laterTreatment: [
        {
          kind: "limited",
          note: "Questioned by X.",
          decision: "2025-06-appeal",
        },
      ],
    }),
  );
});

test("schema rejects laterTreatment kinds outside reversed, overruled, limited", () => {
  for (const kind of ["vacated", "abrogated", "questioned", "later-ruling"]) {
    bothReject(
      oneDecision({
        laterTreatment: [{ kind, note: "Treated by X.", case: "x-v-y" }],
      }),
    );
  }
});

test("schema rejects overruled or limited on an unconfirmed decision", () => {
  for (const kind of ["overruled", "limited"]) {
    bothReject(
      validCase({
        decisions: [
          unconfirmedDecision({
            laterTreatment: [{ kind, note: "Treated by X." }],
          }),
        ],
      }),
    );
  }
  bothAccept(
    validCase({
      decisions: [
        unconfirmedDecision({
          laterTreatment: [
            { kind: "reversed", note: "Replaced by X.", case: "x-v-y" },
          ],
        }),
      ],
    }),
  );
});

test("schema rejects duplicate laterTreatment kind, case, and decision", () => {
  const entry = (decisionId) => ({
    kind: "limited",
    note: `Questioned by X (${decisionId}).`,
    case: "x-v-y",
    decision: decisionId,
  });
  bothReject(oneDecision({ laterTreatment: [entry("a-1"), entry("a-1")] }));
  bothReject(
    oneDecision({
      laterTreatment: [entry(undefined), entry(undefined)].map(
        withoutUndefined,
      ),
    }),
  );
  bothAccept(oneDecision({ laterTreatment: [entry("a-1"), entry("a-2")] }));
});

test("schema accepts two limited entries on different cases and two without case", () => {
  bothAccept(
    oneDecision({
      laterTreatment: [
        { kind: "limited", note: "Questioned by A.", case: "a-v-b" },
        { kind: "limited", note: "Questioned by C.", case: "c-v-d" },
      ],
    }),
  );
  bothAccept(
    oneDecision({
      laterTreatment: [
        { kind: "limited", note: "Questioned by A, 1 F.4th 1." },
        { kind: "limited", note: "Questioned by C, 2 F.4th 2." },
      ],
    }),
  );
});

test("caseSchema accepts a draft decision with no classification or source", () => {
  const draft = oneDecision({
    posture: undefined,
    outcomes: undefined,
    opinionUrl: undefined,
    sourceKind: undefined,
  });
  accepts(caseSchema, draft, "caseSchema");
  rejects(caseSchemaFinal, draft, "caseSchemaFinal");
  accepts(
    caseSchema,
    validCase({ decisions: [circuitDecision({ published: undefined })] }),
    "caseSchema circuit without published",
  );
});

test("caseSchemaFinal rejects a confirmed decision missing a required field", () => {
  for (const field of ["posture", "outcomes", "sourceKind"]) {
    const overrides = { [field]: undefined };
    if (field === "sourceKind") overrides.opinionUrl = undefined;
    const data = oneDecision(overrides);
    rejects(caseSchemaFinal, data, field);
  }
  rejects(
    caseSchemaFinal,
    oneDecision({ opinionUrl: undefined }),
    "opinionUrl",
  );
  accepts(
    caseSchemaFinal,
    oneDecision({ opinionUrl: undefined, sourceKind: "unknown" }),
    "unknown source",
  );
});

test("caseSchemaFinal rejects a circuit or state high decision without published", () => {
  rejects(
    caseSchemaFinal,
    validCase({ decisions: [circuitDecision({ published: undefined })] }),
    "circuit",
  );
  rejects(
    caseSchemaFinal,
    oneDecision({
      court: "Texas Court of Criminal Appeals",
      posture: "appeal",
      outcomes: ["affirmed"],
    }),
    "Tex. Crim. App.",
  );
  accepts(
    caseSchemaFinal,
    validCase({
      decisions: [
        unconfirmedDecision({
          court: FIFTH,
          citation: "No. 25-10001 (5th Cir. Jan. 15, 2025)",
        }),
      ],
    }),
    "unconfirmed circuit",
  );
});

test("caseSchemaFinal accepts a Texas Court of Appeals decision without published", () => {
  accepts(
    caseSchemaFinal,
    oneDecision({ court: TEX_APP, posture: "appeal", outcomes: ["affirmed"] }),
    "Tex. App.",
  );
  accepts(
    caseSchemaFinal,
    oneDecision({
      court: "Supreme Court of Texas",
      posture: "appeal",
      outcomes: ["affirmed-for-defense"],
    }),
    "Tex.",
  );
});

test("caseSchemaFinal accepts a criminal appeal with outcomes: [affirmed]", () => {
  accepts(
    caseSchemaFinal,
    validCase({
      tags: ["fourth-amendment"],
      decisions: [
        decision({
          court: "U.S. Supreme Court",
          citation: "392 U.S. 1",
          posture: "certiorari",
          outcomes: ["affirmed"],
        }),
      ],
    }),
    "criminal appeal",
  );
});

test("caseSchemaFinal accepts [reversed-for-plaintiff, qi-denied] on an appeal", () => {
  accepts(
    caseSchemaFinal,
    validCase({
      decisions: [
        circuitDecision({
          posture: "appeal",
          outcomes: ["reversed-for-plaintiff", "qi-denied"],
        }),
      ],
    }),
    "appeal",
  );
});

test("caseSchemaFinal rejects two state tags and a stored national", () => {
  accepts(caseSchema, validCase({ tags: ["texas", "louisiana"] }), "draft");
  accepts(caseSchema, validCase({ tags: ["texas", "national"] }), "draft");
  rejects(caseSchemaFinal, validCase({ tags: ["texas", "louisiana"] }), "two");
  rejects(caseSchemaFinal, validCase({ tags: ["national"] }), "national");
  accepts(caseSchemaFinal, validCase({ tags: ["excessive-force"] }), "none");
});

// ---------------------------------------------------------------------------
// Decision helpers (Task 3)
// ---------------------------------------------------------------------------

const SCOTUS = "U.S. Supreme Court";
const TCCA = "Texas Court of Criminal Appeals";
const TEX_SUP = "Supreme Court of Texas";

/** A decision with only the fields the helpers read, plus required text. */
function rul(id, dateDecided, outcomes, extra = {}) {
  return withoutUndefined({
    id,
    citation: `No. ${id}`,
    court: NDTEX,
    dateDecided,
    docketNumber: "3:24-cv-00123",
    holding: `Holding of ${id}.`,
    outcomes,
    ...extra,
  });
}

const inForceAll = (decisions) =>
  decisions.map((_, index) => inForceOutcomes(decisions, index));

test("headlineDecision: headline flag wins, otherwise the last", () => {
  const a = rul("a", "2024-01-01", ["qi-denied"], { headline: true });
  const b = rul("b", "2024-06-01", ["judgment-for-defense"]);
  assert.equal(headlineDecision([a, b]), a);
  const c = rul("c", "2024-01-01", ["qi-denied"]);
  assert.equal(headlineDecision([c, b]), b);
});

test("headlineDecision and inForceOutcomes keep file order on a shared date (Date and string)", () => {
  const first = rul("first", new Date("2024-09-12T00:00:00Z"), ["dismissed"]);
  const second = rul("second", "2024-09-12", ["survived-dismissal"], {
    supersedes: [{ id: "first" }],
  });
  assert.equal(headlineDecision([first, second]), second);
  assert.deepEqual(inForceAll([first, second]), [[], ["survived-dismissal"]]);
  const parsed = caseSchema.parse(
    validCase({
      decisions: [
        decision({ id: "first", outcomes: ["dismissed"] }),
        decision({ id: "second", supersedes: [{ id: "first" }] }),
      ],
    }),
  ).decisions;
  assert.ok(parsed[0].dateDecided instanceof Date);
  assert.equal(headlineDecision(parsed).id, "second");
  assert.deepEqual(inForceOutcomes(parsed, 0), []);
});

test("supersession: appellate withdrawal or en banc rehearing undoes the opinion whole", () => {
  const panel = rul(
    "panel",
    "2020-01-01",
    ["reversed-for-plaintiff", "qi-denied"],
    {
      court: FIFTH,
      published: true,
    },
  );
  const enBanc = rul(
    "en-banc",
    "2021-01-01",
    ["affirmed-for-defense", "qi-granted"],
    {
      court: FIFTH,
      published: true,
      supersedes: [{ id: "panel" }],
    },
  );
  assert.deepEqual(inForceAll([panel, enBanc]), [
    [],
    ["affirmed-for-defense", "qi-granted"],
  ]);
});

test("supersession: appellate reversal undoes the reviewed ruling and the ruling it affirmed", () => {
  const sj = rul("sj", "2019-01-01", [
    "summary-judgment-for-defense",
    "qi-granted",
  ]);
  const affirm = rul(
    "affirm",
    "2020-01-01",
    ["affirmed-for-defense", "qi-granted"],
    {
      court: FIFTH,
      published: true,
    },
  );
  const vacate = rul("vacate", "2021-01-01", ["reversed-for-plaintiff"], {
    court: SCOTUS,
    supersedes: [{ id: "sj" }, { id: "affirm" }],
  });
  const decisions = [sj, affirm, vacate];
  assert.deepEqual(inForceAll(decisions), [[], [], ["reversed-for-plaintiff"]]);
  assert.equal(isSuperseded(decisions, 0), "superseded");
  assert.equal(isSuperseded(decisions, 1), "superseded");
  assert.deepEqual(caseInForceOutcomes(decisions), ["reversed-for-plaintiff"]);
});

test("supersession: vacated affirmance of a plaintiff's verdict leaves Final wins", () => {
  const verdict = rul("verdict", "2019-01-01", [
    "judgment-for-plaintiff",
    "damages-awarded",
  ]);
  const affirm = rul(
    "affirm",
    "2020-01-01",
    ["affirmed-for-plaintiff", "judgment-for-plaintiff"],
    {
      court: FIFTH,
      published: true,
    },
  );
  const vacate = rul("vacate", "2021-01-01", ["reversed-for-defense"], {
    court: SCOTUS,
    supersedes: [{ id: "verdict" }, { id: "affirm" }],
  });
  const decisions = [verdict, affirm, vacate];
  assert.deepEqual(inForceAll(decisions), [[], [], ["reversed-for-defense"]]);
  assert.equal(isSuperseded(decisions, 0), "superseded");
  assert.equal(isSuperseded(decisions, 1), "superseded");
  assert.deepEqual(
    groupPlaintiffRulings([{ id: "x", data: { decisions } }]),
    [],
  );
});

test("supersession: an affirmance supersedes nothing", () => {
  const dismissal = rul("mtd", "2019-01-01", ["dismissed", "qi-granted"]);
  const affirm = rul(
    "affirm",
    "2020-01-01",
    ["affirmed-for-defense", "dismissed"],
    {
      court: FIFTH,
      published: true,
    },
  );
  assert.deepEqual(inForceAll([dismissal, affirm]), [
    ["dismissed", "qi-granted"],
    ["affirmed-for-defense", "dismissed"],
  ]);
});

test("supersession: trial court reconsidering its own ruling undoes it whole or by outcome", () => {
  const sj = rul("sj", "2019-01-01", [
    "summary-judgment-for-defense",
    "qi-granted",
  ]);
  const whole = rul(
    "recon",
    "2019-06-01",
    ["survived-summary-judgment", "qi-denied"],
    {
      supersedes: [{ id: "sj" }],
    },
  );
  assert.deepEqual(inForceAll([sj, whole]), [
    [],
    ["survived-summary-judgment", "qi-denied"],
  ]);
  const partial = rul("recon", "2019-06-01", ["qi-denied"], {
    supersedes: [{ id: "sj", outcomes: ["qi-granted"] }],
  });
  assert.deepEqual(inForceAll([sj, partial]), [
    ["summary-judgment-for-defense"],
    ["qi-denied"],
  ]);
  assert.equal(isSuperseded([sj, partial], 0), false);
});

test("supersession: amended complaint ruling replaces the earlier ruling whole or in part", () => {
  const first = rul("mtd-1", "2024-01-01", ["dismissed", "qi-granted"]);
  const whole = rul("mtd-2", "2024-06-01", ["survived-dismissal"], {
    supersedes: [{ id: "mtd-1" }],
  });
  assert.deepEqual(inForceAll([first, whole]), [[], ["survived-dismissal"]]);
  const part = rul("mtd-2", "2024-06-01", ["survived-dismissal"], {
    supersedes: [{ id: "mtd-1", outcomes: ["dismissed"] }],
  });
  assert.deepEqual(inForceAll([first, part]), [
    ["qi-granted"],
    ["survived-dismissal"],
  ]);
});

test("supersession: later rulings on the same claims supersede nothing", () => {
  const denial = rul("mtd", "2024-01-01", ["survived-dismissal", "qi-denied"]);
  const defense = rul("sj", "2025-01-01", ["summary-judgment-for-defense"]);
  assert.deepEqual(inForceAll([denial, defense]), [
    ["survived-dismissal", "qi-denied"],
    ["summary-judgment-for-defense"],
  ]);
  const plaintiff = rul("trial", "2025-01-01", ["judgment-for-plaintiff"]);
  assert.deepEqual(inForceAll([denial, plaintiff]), [
    ["survived-dismissal", "qi-denied"],
    ["judgment-for-plaintiff"],
  ]);
});

test("supersession: the Young example leaves only the 2025 outcomes in force", () => {
  const decisions = [
    rul("2024-09-motion-to-dismiss", "2024-09-12", ["dismissed", "qi-granted"]),
    rul(
      "2025-03-motion-to-dismiss",
      "2025-03-21",
      ["survived-dismissal", "qi-denied", "dismissed", "qi-granted"],
      { supersedes: [{ id: "2024-09-motion-to-dismiss" }] },
    ),
  ];
  assert.deepEqual(inForceAll(decisions), [
    [],
    ["survived-dismissal", "qi-denied", "dismissed", "qi-granted"],
  ]);
});

test("laterTreatment: partial overruled undoes only listed outcomes; limited undoes nothing", () => {
  const monroe = rul(
    "monroe",
    "1961-02-20",
    ["dismissed", "affirmed-for-defense", "reversed-for-plaintiff"],
    {
      court: SCOTUS,
      laterTreatment: [
        {
          kind: "overruled",
          note: "Overruled in part by Monell.",
          outcomes: ["dismissed", "affirmed-for-defense"],
        },
      ],
    },
  );
  assert.deepEqual(inForceOutcomes([monroe], 0), ["reversed-for-plaintiff"]);
  assert.equal(isSuperseded([monroe], 0), false);
  const block = decisionBlockModel([monroe], "Monroe v. Pape").entries[0];
  assert.equal(block.marker, undefined);
  assert.deepEqual(
    block.outcomes.map((o) => [o.value, o.inForce]),
    [
      ["dismissed", false],
      ["affirmed-for-defense", false],
      ["reversed-for-plaintiff", true],
    ],
  );
  const limited = rul(
    "saucier",
    "2001-06-18",
    ["reversed-for-defense", "qi-granted"],
    {
      court: SCOTUS,
      laterTreatment: [
        { kind: "limited", note: "Limited by Pearson v. Callahan." },
      ],
    },
  );
  assert.deepEqual(inForceOutcomes([limited], 0), [
    "reversed-for-defense",
    "qi-granted",
  ]);
  assert.equal(isSuperseded([limited], 0), false);
  assert.deepEqual(
    decisionBlockModel([limited], "Saucier v. Katz").entries[0].treatment,
    [{ note: "Limited by Pearson v. Callahan." }],
  );
});

test("laterTreatment: reversed on another page undoes whole or listed outcomes", () => {
  const sj = rul(
    "sj",
    "2019-01-01",
    ["summary-judgment-for-defense", "qi-granted"],
    {
      laterTreatment: [
        { kind: "reversed", note: "Vacated.", case: "other-page" },
      ],
    },
  );
  assert.deepEqual(inForceOutcomes([sj], 0), []);
  assert.equal(isSuperseded([sj], 0), "superseded");
  const district = rul(
    "mtd",
    "2024-01-01",
    ["survived-dismissal", "qi-denied"],
    {
      laterTreatment: [
        {
          kind: "reversed",
          note: "Reversed in part on interlocutory appeal.",
          case: "circuit-page",
          outcomes: ["qi-denied"],
        },
      ],
    },
  );
  assert.deepEqual(inForceOutcomes([district], 0), ["survived-dismissal"]);
  assert.equal(isSuperseded([district], 0), false);
  assert.deepEqual(laterRulingNotes([district], 0), []);
});

test("cross-page: amended-complaint ruling on another page undoes the dismissal", () => {
  const dismissal = rul("mtd", "2024-01-01", ["dismissed", "qi-granted"], {
    laterTreatment: [
      {
        kind: "reversed",
        note: "Replaced by the ruling on the amended complaint.",
        case: "amended-page",
      },
    ],
  });
  assert.deepEqual(inForceOutcomes([dismissal], 0), []);
  assert.equal(isSuperseded([dismissal], 0), "superseded");
  assert.equal(
    decisionBlockModel([dismissal], "A v. B").entries[0].marker,
    "Superseded",
  );
});

test("cross-page: vacatur on another page undoes the summary judgment and affirmance", () => {
  const treat = {
    kind: "reversed",
    note: "Vacated by the Supreme Court.",
    case: "scotus-page",
  };
  const decisions = [
    rul("sj", "2019-01-01", ["summary-judgment-for-defense", "qi-granted"], {
      laterTreatment: [treat],
    }),
    rul(
      "affirm",
      "2020-01-01",
      ["affirmed-for-defense", "summary-judgment-for-defense"],
      {
        court: FIFTH,
        published: true,
        laterTreatment: [treat],
      },
    ),
  ];
  assert.deepEqual(inForceAll(decisions), [[], []]);
  assert.deepEqual(caseInForceOutcomes(decisions), []);
});

test("supersession is not chained", () => {
  const a = rul("a", "2019-01-01", ["dismissed", "qi-granted"]);
  const b = rul("b", "2020-01-01", ["reversed-for-plaintiff", "qi-denied"], {
    court: FIFTH,
    published: true,
    supersedes: [{ id: "a" }],
  });
  const c = rul("c", "2021-01-01", ["reversed-for-defense", "qi-granted"], {
    court: SCOTUS,
    supersedes: [{ id: "b" }],
  });
  assert.deepEqual(inForceAll([a, b, c]), [
    [],
    [],
    ["reversed-for-defense", "qi-granted"],
  ]);
});

test("isSuperseded: overruled, superseded, or false", () => {
  const overruled = rul("x", "1990-01-01", ["reversed-for-defense"], {
    court: SCOTUS,
    laterTreatment: [{ kind: "overruled", note: "Overruled by Y." }],
  });
  assert.equal(isSuperseded([overruled], 0), "overruled");
  const listsEvery = rul("x", "1990-01-01", ["dismissed", "qi-granted"], {
    laterTreatment: [
      {
        kind: "overruled",
        note: "Abrogated by Y.",
        outcomes: ["dismissed", "qi-granted"],
      },
    ],
  });
  assert.equal(isSuperseded([listsEvery], 0), "overruled");
  const bothKinds = [
    rul("x", "1990-01-01", ["dismissed"], {
      laterTreatment: [{ kind: "overruled", note: "Overruled by Y." }],
    }),
    rul("y", "1991-01-01", ["survived-dismissal"], {
      supersedes: [{ id: "x" }],
    }),
  ];
  assert.equal(isSuperseded(bothKinds, 0), "overruled");
  const whole = [
    rul("x", "1990-01-01", ["dismissed"]),
    rul("y", "1991-01-01", ["survived-dismissal"], {
      supersedes: [{ id: "x" }],
    }),
  ];
  assert.equal(isSuperseded(whole, 0), "superseded");
  assert.equal(isSuperseded(whole, 1), false);
  const oneStays = [
    rul("x", "1990-01-01", ["dismissed", "qi-granted"]),
    rul("y", "1991-01-01", ["qi-denied"], {
      supersedes: [{ id: "x", outcomes: ["qi-granted"] }],
    }),
  ];
  assert.equal(isSuperseded(oneStays, 0), false);
});

test("isSuperseded: a decision with no outcomes only when named whole", () => {
  const draft = rul("draft", "2020-01-01", undefined);
  assert.equal(isSuperseded([draft], 0), false);
  assert.equal(
    isSuperseded(
      [
        draft,
        rul("later", "2021-01-01", undefined, {
          supersedes: [{ id: "draft" }],
        }),
      ],
      0,
    ),
    "superseded",
  );
  assert.equal(
    isSuperseded(
      [
        rul("draft", "2020-01-01", undefined, {
          laterTreatment: [{ kind: "reversed", note: "R.", case: "p" }],
        }),
      ],
      0,
    ),
    "superseded",
  );
  assert.equal(
    isSuperseded(
      [
        rul("draft", "2020-01-01", undefined, {
          court: SCOTUS,
          laterTreatment: [{ kind: "overruled", note: "O." }],
        }),
      ],
      0,
    ),
    "overruled",
  );
  assert.equal(
    isSuperseded(
      [
        rul("draft", "2020-01-01", undefined, {
          court: SCOTUS,
          laterTreatment: [{ kind: "limited", note: "L." }],
        }),
      ],
      0,
    ),
    false,
  );
});

const DEFENSE_NOTE = "A later ruling in this case went for the defense";
const UNKNOWN_NOTE = "A later ruling in this case has an unknown outcome";

function unconfirmedRuling(id, dateDecided, extra = {}) {
  return rul(id, dateDecided, undefined, {
    unconfirmed: true,
    sourceKind: "unknown",
    ...extra,
  });
}

test("notes: QI denial then a defense verdict keeps the denial in force with the defense note", () => {
  const decisions = [
    rul("appeal", "2020-01-01", ["reversed-for-plaintiff", "qi-denied"], {
      court: FIFTH,
      published: true,
    }),
    rul("trial", "2022-01-01", ["judgment-for-defense"]),
  ];
  assert.deepEqual(laterRulingNotes(decisions, 0), [DEFENSE_NOTE]);
  assert.deepEqual(inForceOutcomes(decisions, 0), [
    "reversed-for-plaintiff",
    "qi-denied",
  ]);
  assert.equal(isSuperseded(decisions, 0), false);
  const entry = decisionBlockModel(decisions, "A v. B").entries[0];
  assert.equal(entry.marker, undefined);
  assert.ok(entry.outcomes.every((o) => o.inForce));
  assert.deepEqual(laterRulingNotes(decisions, 1), []);
  const groups = groupPlaintiffRulings([{ id: "a", data: { decisions } }]);
  assert.deepEqual(
    groups.map((g) => g.heading),
    ["Appeals won"],
  );
  assert.ok(caseInForceOutcomes(decisions).includes("qi-denied"));
});

test("notes: a later unconfirmed ruling gives the unknown-outcome note only", () => {
  const decisions = [
    rul("mtd", "2024-01-01", ["survived-dismissal", "qi-denied"]),
    unconfirmedRuling("sj", "2025-01-01"),
  ];
  assert.deepEqual(laterRulingNotes(decisions, 0), [UNKNOWN_NOTE]);
  assert.deepEqual(inForceOutcomes(decisions, 0), [
    "survived-dismissal",
    "qi-denied",
  ]);
  assert.equal(isSuperseded(decisions, 0), false);
  assert.deepEqual(caseInForceOutcomes(decisions), [
    "survived-dismissal",
    "qi-denied",
  ]);
  assert.equal(isSuperseded(decisions, 1), false);
});

test("notes: a whole supersedes on the unconfirmed ruling clears the unknown-outcome note", () => {
  const decisions = [
    rul("mtd", "2024-01-01", ["survived-dismissal", "qi-denied"]),
    unconfirmedRuling("sj", "2025-01-01"),
    rul("vacatur", "2025-06-01", ["other-ruling"], {
      supersedes: [{ id: "sj" }],
    }),
  ];
  assert.equal(isSuperseded(decisions, 1), "superseded");
  assert.deepEqual(laterRulingNotes(decisions, 0), []);
});

test("notes: a later ruling with mixed outcomes adds no defense note", () => {
  const decisions = [
    rul("mtd", "2024-01-01", ["survived-dismissal"]),
    rul("sj", "2025-01-01", [
      "survived-summary-judgment",
      "summary-judgment-for-defense",
    ]),
  ];
  assert.deepEqual(laterRulingNotes(decisions, 0), []);
});

test("notes: a defense ruling recorded on another page adds no note", () => {
  const decisions = [
    rul("mtd", "2024-01-01", ["survived-dismissal", "qi-denied"], {
      laterTreatment: [
        {
          kind: "reversed",
          note: "Reversed in part.",
          case: "circuit-page",
          outcomes: ["qi-denied"],
        },
      ],
    }),
  ];
  assert.deepEqual(laterRulingNotes(decisions, 0), []);
});

test("notes: both notes, defense first, and the case stays under Motions won or survived", () => {
  const decisions = [
    rul("mtd", "2024-01-01", ["survived-dismissal"]),
    unconfirmedRuling("ruling", "2024-06-01"),
    rul("sj", "2025-01-01", ["summary-judgment-for-defense"]),
  ];
  assert.deepEqual(laterRulingNotes(decisions, 0), [
    DEFENSE_NOTE,
    UNKNOWN_NOTE,
  ]);
  const groups = groupPlaintiffRulings([{ id: "a", data: { decisions } }]);
  assert.deepEqual(
    groups.map((g) => g.heading),
    ["Motions won or survived"],
  );
});

test("notes: a defense ruling that was itself reversed adds no defense note", () => {
  const decisions = [
    rul("mtd", "2024-01-01", ["survived-dismissal"]),
    rul("sj", "2025-01-01", ["summary-judgment-for-defense"]),
    rul("appeal", "2026-01-01", ["reversed-for-plaintiff"], {
      court: FIFTH,
      published: true,
      supersedes: [{ id: "sj" }],
    }),
  ];
  assert.deepEqual(laterRulingNotes(decisions, 0), []);
});

test("notes: a decision with no in-force plaintiff outcome gets no notes", () => {
  const decisions = [
    rul("mtd", "2024-01-01", ["dismissed"]),
    rul("sj", "2025-01-01", ["summary-judgment-for-defense"]),
    unconfirmedRuling("x", "2025-06-01"),
  ];
  assert.deepEqual(laterRulingNotes(decisions, 0), []);
});

test("sequence: appellate holding that the complaint fails to state a claim is a dismissal", () => {
  const decisions = [
    rul("mtd", "2023-01-01", ["survived-dismissal"]),
    rul("appeal", "2024-01-01", ["reversed-for-defense", "dismissed"], {
      court: FIFTH,
      published: true,
      supersedes: [{ id: "mtd" }],
    }),
  ];
  assert.deepEqual(caseInForceOutcomes(decisions), [
    "dismissed",
    "reversed-for-defense",
  ]);
  assert.ok(caseInForceOutcomes(decisions).includes("dismissed"));
  assert.deepEqual(
    groupPlaintiffRulings([{ id: "a", data: { decisions } }]),
    [],
  );
});

test("sequence: interlocutory reversal of a QI denial keeps the Monell dismissal in force", () => {
  const decisions = [
    rul("mtd", "2023-01-01", ["survived-dismissal", "qi-denied", "dismissed"]),
    rul("appeal", "2024-01-01", ["reversed-for-defense", "qi-granted"], {
      court: FIFTH,
      published: true,
      supersedes: [{ id: "mtd", outcomes: ["qi-denied"] }],
    }),
  ];
  assert.deepEqual(inForceOutcomes(decisions, 0), [
    "survived-dismissal",
    "dismissed",
  ]);
  assert.equal(isSuperseded(decisions, 0), false);
  assert.ok(caseInForceOutcomes(decisions).includes("dismissed"));
  const entry = decisionBlockModel(decisions, "A v. B").entries[0];
  assert.deepEqual(
    entry.outcomes.filter((o) => !o.inForce).map((o) => o.value),
    ["qi-denied"],
  );
});

test("sequence: a partial affirmance lists no supersedes and leaves the district qi-granted in force", () => {
  const decisions = [
    rul("mtd", "2023-01-01", ["dismissed", "qi-granted"]),
    rul(
      "appeal",
      "2024-01-01",
      [
        "qi-granted",
        "qi-denied",
        "affirmed-for-defense",
        "reversed-for-plaintiff",
      ],
      {
        court: FIFTH,
        published: true,
      },
    ),
  ];
  assert.deepEqual(inForceOutcomes(decisions, 0), ["dismissed", "qi-granted"]);
  assert.equal(isSuperseded(decisions, 0), false);
});

test("sequence: a reinstated verdict is a final win", () => {
  const decisions = [
    rul("verdict", "2020-01-01", ["judgment-for-plaintiff", "damages-awarded"]),
    rul("jmol", "2020-06-01", ["judgment-for-defense"], {
      supersedes: [{ id: "verdict" }],
    }),
    rul(
      "appeal",
      "2021-06-01",
      ["reversed-for-plaintiff", "judgment-for-plaintiff"],
      {
        court: FIFTH,
        published: true,
        supersedes: [{ id: "jmol" }],
      },
    ),
  ];
  const groups = groupPlaintiffRulings([{ id: "a", data: { decisions } }]);
  assert.deepEqual(
    groups.map((g) => g.heading),
    ["Final wins"],
  );
});

test("sequence: JMOL or appellate reversal after a plaintiff's verdict keeps the earlier survivals", () => {
  const base = [
    rul("mtd", "2019-01-01", ["survived-dismissal"]),
    rul("sj", "2019-06-01", ["survived-summary-judgment"]),
    rul("verdict", "2020-01-01", ["judgment-for-plaintiff"]),
  ];
  for (const later of [
    rul("jmol", "2020-06-01", ["judgment-for-defense"], {
      supersedes: [{ id: "verdict" }],
    }),
    rul(
      "appeal",
      "2021-01-01",
      ["reversed-for-defense", "judgment-for-defense"],
      {
        court: FIFTH,
        published: true,
        supersedes: [{ id: "verdict" }],
      },
    ),
  ]) {
    const decisions = [...base, later];
    assert.deepEqual(inForceOutcomes(decisions, 2), []);
    assert.deepEqual(laterRulingNotes(decisions, 0), [DEFENSE_NOTE]);
    assert.deepEqual(laterRulingNotes(decisions, 1), [DEFENSE_NOTE]);
    const groups = groupPlaintiffRulings([{ id: "a", data: { decisions } }]);
    assert.deepEqual(
      groups.map((g) => g.heading),
      ["Motions won or survived"],
    );
  }
});

test("sequence: a new-trial grant undoes the verdict", () => {
  const decisions = [
    rul("verdict", "2020-01-01", ["judgment-for-plaintiff"]),
    rul("new-trial", "2020-06-01", ["other-ruling"], {
      supersedes: [{ id: "verdict" }],
    }),
  ];
  assert.deepEqual(inForceAll(decisions), [[], ["other-ruling"]]);
  assert.deepEqual(laterRulingNotes(decisions, 0), []);
});

test("sequence: a district ruling on remand leaves the circuit outcomes in force", () => {
  const decisions = [
    rul("appeal", "2020-01-01", ["reversed-for-plaintiff", "qi-denied"], {
      court: FIFTH,
      published: true,
    }),
    rul("remand", "2021-01-01", ["summary-judgment-for-defense"]),
  ];
  assert.deepEqual(inForceOutcomes(decisions, 0), [
    "reversed-for-plaintiff",
    "qi-denied",
  ]);
  assert.deepEqual(laterRulingNotes(decisions, 0), [DEFENSE_NOTE]);
  const groups = groupPlaintiffRulings([{ id: "a", data: { decisions } }]);
  assert.deepEqual(
    groups.map((g) => g.heading),
    ["Appeals won"],
  );
});

test("sequence: headline flag keeps the circuit decision as headline with the defense note", () => {
  const decisions = [
    rul("appeal", "2020-01-01", ["reversed-for-plaintiff", "qi-denied"], {
      court: FIFTH,
      published: true,
      headline: true,
    }),
    rul("trial", "2022-01-01", ["judgment-for-defense"]),
  ];
  assert.equal(headlineDecision(decisions).id, "appeal");
  assert.deepEqual(laterRulingNotes(decisions, 0), [DEFENSE_NOTE]);
});

test("sequence: trial-level QI outcomes", () => {
  const dismissal = [rul("mtd", "2023-01-01", ["dismissed", "qi-granted"])];
  assert.deepEqual(caseInForceOutcomes(dismissal), ["dismissed", "qi-granted"]);
  const sjDenial = [
    rul("sj", "2023-01-01", ["survived-summary-judgment", "qi-denied"]),
  ];
  assert.deepEqual(caseInForceOutcomes(sjDenial), [
    "survived-summary-judgment",
    "qi-denied",
  ]);
});

test("several later treatments: limited entries keep outcomes, notes after the defense note, in order", () => {
  const decisions = [
    rul("appeal", "2020-01-01", ["reversed-for-plaintiff", "qi-denied"], {
      court: FIFTH,
      published: true,
      laterTreatment: [
        {
          kind: "limited",
          note: "Questioned in Zeta v. Y, 9 F.4th 1.",
          case: "zeta-v-y",
        },
        { kind: "limited", note: "Limited by Alpha v. B, 1 F.4th 1." },
        {
          kind: "limited",
          note: "Distinguished in Beta v. C, 2 F.4th 2.",
          case: "beta-v-c",
        },
        {
          kind: "reversed",
          note: "Reversed in part.",
          case: "zz-page",
          outcomes: ["qi-denied"],
        },
      ],
    }),
    rul("trial", "2022-01-01", ["judgment-for-defense"]),
  ];
  const entry = decisionBlockModel(decisions, "A v. B").entries[0];
  assert.deepEqual(entry.notes, [DEFENSE_NOTE]);
  assert.deepEqual(entry.treatment, [
    { note: "Reversed in part.", href: "/cases/zz-page/" },
    { note: "Limited by Alpha v. B, 1 F.4th 1." },
    {
      note: "Distinguished in Beta v. C, 2 F.4th 2.",
      href: "/cases/beta-v-c/",
    },
    { note: "Questioned in Zeta v. Y, 9 F.4th 1.", href: "/cases/zeta-v-y/" },
  ]);
  const groups = groupPlaintiffRulings([{ id: "a", data: { decisions } }]);
  assert.deepEqual(
    groups.map((g) => g.heading),
    ["Appeals won"],
  );
});

/** Decision-level label and filter level for one decision. */
function levelOf(
  decision,
  decisions = [decision],
  index = decisions.indexOf(decision),
) {
  return [
    courtFilterLevel(decisions, index),
    courtLevelLabel(decisions, index),
  ];
}

test("court levels and labels: every row of the label table", () => {
  assert.deepEqual(
    levelOf(
      rul("a", "2020-01-01", ["reversed-for-plaintiff"], { court: SCOTUS }),
    ),
    ["supreme-court", "U.S. Supreme Court"],
  );
  assert.deepEqual(
    levelOf(
      rul("a", "2020-01-01", ["qi-denied"], { court: FIFTH, published: true }),
    ),
    [
      "circuit-precedential",
      "Federal appeals court, published opinion, 5th Cir.",
    ],
  );
  assert.deepEqual(
    levelOf(
      rul("a", "1995-12-31", ["qi-denied"], { court: FIFTH, published: false }),
    ),
    [
      "circuit-precedential",
      "Federal appeals court, unpublished opinion, 5th Cir. (precedential: issued before 1996)",
    ],
  );
  assert.deepEqual(
    levelOf(
      rul("a", new Date("1995-12-31T00:00:00Z"), ["qi-denied"], {
        court: FIFTH,
        published: false,
      }),
    ),
    [
      "circuit-precedential",
      "Federal appeals court, unpublished opinion, 5th Cir. (precedential: issued before 1996)",
    ],
  );
  assert.deepEqual(
    levelOf(
      rul("a", "1996-01-01", ["qi-denied"], { court: FIFTH, published: false }),
    ),
    [
      "circuit-nonprecedential",
      "Federal appeals court, unpublished opinion, 5th Cir.",
    ],
  );
  assert.deepEqual(
    levelOf(
      rul("a", "1990-01-01", ["qi-denied"], {
        court: "United States Court of Appeals for the Ninth Circuit",
        published: false,
      }),
    ),
    [
      "circuit-nonprecedential",
      "Federal appeals court, unpublished opinion, 9th Cir.",
    ],
  );
  assert.deepEqual(
    levelOf(rul("a", "2020-01-01", ["qi-denied"], { court: FIFTH })),
    [
      "circuit-unconfirmed",
      "Federal appeals court opinion (publication not confirmed), 5th Cir.",
    ],
  );
  assert.deepEqual(levelOf(rul("a", "2020-01-01", ["qi-denied"])), [
    "district",
    "Federal district court opinion, N.D. Tex.",
  ]);
  assert.deepEqual(
    levelOf(
      rul("a", "2020-01-01", ["affirmed"], { court: TCCA, published: true }),
    ),
    ["state-high", "State high court opinion, Tex. Crim. App."],
  );
  assert.deepEqual(
    levelOf(
      rul("a", "2020-01-01", ["affirmed"], { court: TCCA, published: false }),
    ),
    ["state-high", "Unpublished state high court opinion, Tex. Crim. App."],
  );
  assert.deepEqual(
    levelOf(rul("a", "2020-01-01", ["affirmed"], { court: TCCA })),
    [
      "state-high",
      "State high court opinion (publication not confirmed), Tex. Crim. App.",
    ],
  );
  assert.deepEqual(
    levelOf(rul("a", "2020-01-01", ["affirmed"], { court: TEX_SUP })),
    ["state-high", "State high court opinion, Tex."],
  );
  assert.deepEqual(
    levelOf(unconfirmedRuling("a", "2020-01-01", { court: TEX_SUP })),
    ["state-high", "State high court opinion, Tex."],
  );
  assert.deepEqual(
    levelOf(rul("a", "2020-01-01", ["affirmed"], { court: TEX_APP })),
    [
      "state-intermediate",
      "State appeals court opinion, Tex. App. (Houston [1st Dist.])",
    ],
  );
  assert.deepEqual(
    levelOf(
      rul("a", "2020-01-01", ["affirmed"], {
        court: TEX_APP,
        published: false,
      }),
    ),
    [
      "state-intermediate",
      "Unpublished state appeals court opinion, Tex. App. (Houston [1st Dist.])",
    ],
  );
  assert.deepEqual(
    levelOf(unconfirmedRuling("a", "2020-01-01", { court: TEX_APP })),
    [
      "state-intermediate",
      "State appeals court opinion (publication not confirmed), Tex. App. (Houston [1st Dist.])",
    ],
  );
});

test("court levels: superseded or overruled published circuit decisions are not precedential", () => {
  const panel = rul("panel", "2020-01-01", ["qi-denied"], {
    court: FIFTH,
    published: true,
  });
  const replacement = rul("replacement", "2020-06-01", ["qi-granted"], {
    court: FIFTH,
    published: true,
    supersedes: [{ id: "panel" }],
  });
  const withdrawn = [panel, replacement];
  assert.deepEqual(levelOf(panel, withdrawn), [
    "circuit-nonprecedential",
    "Federal appeals court, published opinion, 5th Cir.",
  ]);
  assert.equal(courtFilterLevel(withdrawn, 1), "circuit-precedential");
  for (const kind of ["overruled", "reversed"]) {
    const d = rul("x", "2020-01-01", ["reversed-for-plaintiff", "qi-denied"], {
      court: FIFTH,
      published: true,
      laterTreatment: [
        { kind, note: "Undone.", case: kind === "reversed" ? "p" : undefined },
      ].map(withoutUndefined),
    });
    assert.equal(courtFilterLevel([d], 0), "circuit-nonprecedential", kind);
  }
  const partial = rul(
    "x",
    "2020-01-01",
    ["reversed-for-plaintiff", "qi-denied"],
    {
      court: FIFTH,
      published: true,
      laterTreatment: [
        {
          kind: "overruled",
          note: "Abrogated in part.",
          outcomes: ["qi-denied"],
        },
      ],
    },
  );
  assert.equal(courtFilterLevel([partial], 0), "circuit-precedential");
  const oldSuperseded = [
    rul("old", "1994-01-01", ["qi-denied"], { court: FIFTH, published: false }),
    rul("new", "1994-06-01", ["qi-granted"], {
      court: FIFTH,
      published: true,
      supersedes: [{ id: "old" }],
    }),
  ];
  assert.deepEqual(levelOf(oldSuperseded[0], oldSuperseded), [
    "circuit-nonprecedential",
    "Federal appeals court, unpublished opinion, 5th Cir.",
  ]);
});

test("court levels: unknown court throws", () => {
  assert.throws(() =>
    courtFilterLevel(
      [rul("a", "2020-01-01", ["qi-denied"], { court: "Nowhere" })],
      0,
    ),
  );
});

test("COURT_LEVEL_BUTTONS: button text from the design's label table", () => {
  assert.deepEqual(COURT_LEVEL_BUTTONS, [
    { level: "supreme-court", label: "U.S. Supreme Court" },
    {
      level: "circuit-precedential",
      label: "Federal appeals court, precedential",
    },
    {
      level: "circuit-nonprecedential",
      label: "Federal appeals court, not precedential",
    },
    {
      level: "circuit-unconfirmed",
      label: "Federal appeals court, publication not confirmed",
    },
    { level: "district", label: "District court" },
    { level: "state-high", label: "State high court" },
    { level: "state-intermediate", label: "State appeals court" },
  ]);
});

test("outcomeLabel and postureLabel", () => {
  assert.equal(
    outcomeLabel("reversed-for-plaintiff"),
    "Reversed or Vacated for Plaintiff",
  );
  assert.equal(outcomeLabel("qi-denied"), "QI Denied");
  assert.equal(postureLabel("post-trial"), "Post-Trial");
  assert.equal(postureLabel("motion-to-dismiss"), "Motion to Dismiss");
  assert.throws(() => outcomeLabel("not-a-value"));
  assert.throws(() => postureLabel("report-and-recommendation"));
});

const entry = (id, decisions) => ({ id, data: { decisions } });

test("groupPlaintiffRulings: groups, precedence, omissions, and newest-first order", () => {
  const finalWin = entry("final", [
    rul("mtd", "2019-01-01", ["survived-dismissal"]),
    rul("trial", "2021-01-01", ["judgment-for-plaintiff"]),
  ]);
  const reinstatedAffirm = entry("affirmed", [
    rul(
      "appeal",
      "2018-01-01",
      ["affirmed-for-plaintiff", "judgment-for-plaintiff"],
      {
        court: FIFTH,
        published: true,
      },
    ),
  ]);
  const appealOld = entry("appeal-old", [
    rul("appeal", "2015-01-01", ["reversed-for-plaintiff"], {
      court: FIFTH,
      published: true,
    }),
  ]);
  const appealNew = entry("appeal-new", [
    rul("appeal", "2016-01-01", ["defense-appeal-dismissed"], {
      court: FIFTH,
      published: true,
    }),
  ]);
  const motion = entry("motion", [
    rul("sj", "2020-01-01", ["summary-judgment-for-plaintiff"]),
  ]);
  const neutral = entry("neutral", [
    rul("crim", "2020-01-01", ["affirmed"], { court: TCCA }),
  ]);
  const unconfirmedOnly = entry("unconfirmed", [
    unconfirmedRuling("ruling", "2020-01-01"),
  ]);
  const appealDismissed = entry("pad", [
    rul("mtd", "2020-01-01", ["dismissed"]),
    rul("appeal", "2021-01-01", ["plaintiff-appeal-dismissed"], {
      court: FIFTH,
      published: true,
    }),
  ]);
  const groups = groupPlaintiffRulings([
    appealOld,
    neutral,
    finalWin,
    motion,
    unconfirmedOnly,
    appealNew,
    reinstatedAffirm,
    appealDismissed,
  ]);
  assert.deepEqual(
    groups.map((g) => [g.heading, g.entries.map((e) => e.id)]),
    [
      ["Final wins", ["final", "affirmed"]],
      ["Appeals won", ["appeal-new", "appeal-old"]],
      ["Motions won or survived", ["motion"]],
    ],
  );
  assert.deepEqual(
    groups.map((g) => g.intro),
    [
      "The plaintiff won a judgment or damages.",
      "An appeals court or the U.S. Supreme Court reversed or sent back a ruling against the plaintiff, upheld a ruling for the plaintiff, or dismissed the defense's appeal.",
      "The plaintiff won summary judgment on liability, or claims got past the court's first review of the complaint, a motion to dismiss, a summary judgment motion, or a qualified immunity defense.",
    ],
  );
  assert.deepEqual(groupPlaintiffRulings([neutral, unconfirmedOnly]), []);
  const onlyMotion = groupPlaintiffRulings([motion]);
  assert.deepEqual(
    onlyMotion.map((g) => g.heading),
    ["Motions won or survived"],
  );
});

test("groupPlaintiffRulings: sorts by headline date, not last date", () => {
  const flagged = entry("flagged", [
    rul("appeal", "2010-01-01", ["reversed-for-plaintiff"], {
      court: FIFTH,
      published: true,
      headline: true,
    }),
    rul("trial", "2024-01-01", ["judgment-for-defense"]),
  ]);
  const plain = entry("plain", [
    rul("appeal", "2015-01-01", ["reversed-for-plaintiff"], {
      court: FIFTH,
      published: true,
    }),
  ]);
  const [group] = groupPlaintiffRulings([flagged, plain]);
  assert.deepEqual(
    group.entries.map((e) => e.id),
    ["plain", "flagged"],
  );
});

test("groupPlaintiffRulings and caseInForceOutcomes on an unconfirmed-only case", () => {
  const decisions = [unconfirmedRuling("ruling", "2020-01-01")];
  assert.deepEqual(caseInForceOutcomes(decisions), []);
  assert.deepEqual(groupPlaintiffRulings([entry("u", decisions)]), []);
  assert.deepEqual(laterRulingNotes(decisions, 0), []);
  assert.equal(isSuperseded(decisions, 0), false);
});

test("decisionBlockModel: single decision keeps citation, holding, and source in the header", () => {
  const d = rul("mtd", "2024-09-12", ["survived-dismissal"], {
    posture: "motion-to-dismiss",
    opinionUrl: "https://example.org/opinion",
    sourceKind: "opinion",
  });
  const model = decisionBlockModel([d], "Young v. City of Irving");
  assert.deepEqual(model.headerSource, {
    href: "https://example.org/opinion",
    label: "Read the opinion",
  });
  assert.equal(model.entries.length, 1);
  const [only] = model.entries;
  assert.deepEqual(only, {
    id: "mtd",
    date: "September 12, 2024",
    levelLabel: "Federal district court opinion, N.D. Tex.",
    postureLabel: "Motion to Dismiss",
    outcomes: [
      {
        value: "survived-dismissal",
        label: "Survived Dismissal",
        inForce: true,
      },
    ],
    notes: [],
    treatment: [],
  });
});

test("decisionBlockModel: two decisions set citation, docket, holding, and source on both", () => {
  const decisions = [
    rul("mtd", "2024-09-12", ["dismissed"], {
      opinionUrl: "https://example.org/docket/1",
      sourceKind: "docket-entry",
    }),
    rul("mtd-2", "2025-03-21", ["survived-dismissal"], {
      citation: "No. 3:24-cv-00123 (N.D. Tex. Mar. 21, 2025)",
      sourceKind: "unknown",
      supersedes: [{ id: "mtd" }],
    }),
  ];
  const model = decisionBlockModel(decisions, "Young v. City of Irving");
  const contactText =
    "Know where to find the opinion in Young v. City of Irving (No. 3:24-cv-00123 (N.D. Tex. Mar. 21, 2025))? Send us a link";
  assert.deepEqual(model.headerSource, { unknown: true, contactText });
  const [first, second] = model.entries;
  assert.equal(first.citation, "No. mtd");
  assert.equal(first.docketNumber, "3:24-cv-00123");
  assert.equal(first.holding, "Holding of mtd.");
  assert.deepEqual(first.source, {
    href: "https://example.org/docket/1",
    label: "Read the docket entry",
  });
  assert.equal(first.marker, "Superseded");
  assert.deepEqual(first.outcomes, [
    { value: "dismissed", label: "Dismissed", inForce: false },
  ]);
  assert.equal(second.citation, "No. 3:24-cv-00123 (N.D. Tex. Mar. 21, 2025)");
  assert.equal(second.holding, "Holding of mtd-2.");
  assert.deepEqual(second.source, { unknown: true, contactText });
  assert.equal(second.date, "March 21, 2025");
});

test("decisionBlockModel: unset sourceKind gives no source and no headerSource", () => {
  const decisions = [
    rul("a", "2024-01-01", ["dismissed"]),
    rul("b", "2024-06-01", ["dismissed"]),
  ];
  const model = decisionBlockModel(decisions, "A v. B");
  assert.equal(model.headerSource, undefined);
  assert.ok(model.entries.every((e) => !("source" in e)));
  assert.ok(model.entries.every((e) => !("postureLabel" in e)));
});

test("decisionBlockModel: unconfirmed notes by source kind and no outcome labels", () => {
  const withOpinion = unconfirmedRuling("a", "2024-01-01", {
    sourceKind: "opinion",
    opinionUrl: "https://example.org/o",
  });
  assert.equal(
    decisionBlockModel([withOpinion], "A v. B").entries[0].unconfirmedNote,
    "Read the opinion for this ruling's outcome",
  );
  for (const sourceKind of ["unknown", "docket-entry"]) {
    const d = unconfirmedRuling("a", "2024-01-01", {
      sourceKind,
      opinionUrl:
        sourceKind === "docket-entry" ? "https://example.org/d" : undefined,
    });
    const [e] = decisionBlockModel([withoutUndefined(d)], "A v. B").entries;
    assert.equal(e.unconfirmedNote, "Outcome unknown", sourceKind);
    assert.deepEqual(e.outcomes, []);
  }
  const confirmed = decisionBlockModel(
    [rul("a", "2024-01-01", ["dismissed"])],
    "A v. B",
  ).entries[0];
  assert.equal(confirmed.unconfirmedNote, undefined);
});

test("decisionBlockModel: overruled marker and unknown-outcome note", () => {
  const overruled = rul("x", "1990-01-01", ["reversed-for-defense"], {
    court: SCOTUS,
    laterTreatment: [
      { kind: "overruled", note: "Overruled by Y v. Z, 500 U.S. 1." },
    ],
  });
  const [e] = decisionBlockModel([overruled], "X v. Y").entries;
  assert.equal(e.marker, "Overruled or abrogated");
  assert.deepEqual(e.treatment, [{ note: "Overruled by Y v. Z, 500 U.S. 1." }]);
  const decisions = [
    rul("mtd", "2024-01-01", ["qi-denied"]),
    unconfirmedRuling("sj", "2025-01-01"),
  ];
  assert.deepEqual(decisionBlockModel(decisions, "A v. B").entries[0].notes, [
    UNKNOWN_NOTE,
  ]);
});

test("decisionBlockModel: takes Date values and formats in UTC", () => {
  const [e] = decisionBlockModel(
    [rul("a", new Date("2024-09-12T00:00:00Z"), ["dismissed"])],
    "A v. B",
  ).entries;
  assert.equal(e.date, "September 12, 2024");
});

function page(slug, decisions) {
  return { slug, decisions };
}

test("checkCrossPage: valid references pass", () => {
  const pages = [
    page("district-page", [
      rul("mtd", "2024-01-01", ["survived-dismissal", "qi-denied"], {
        laterTreatment: [
          {
            kind: "reversed",
            note: "Reversed in part.",
            case: "circuit-page",
            outcomes: ["qi-denied"],
          },
          {
            kind: "limited",
            note: "Limited by Q.",
            case: "multi-page",
            decision: "two",
          },
        ],
      }),
    ]),
    page("circuit-page", [
      rul("appeal", "2025-01-01", ["reversed-for-defense", "qi-granted"], {
        court: FIFTH,
        published: true,
      }),
    ]),
    page("multi-page", [
      rul("one", "2024-06-01", ["dismissed"]),
      rul("two", "2024-07-01", ["dismissed"]),
    ]),
  ];
  assert.deepEqual(checkCrossPage(pages), []);
});

test("checkCrossPage: each failing check gives one message", () => {
  const target = page("target", [
    rul("t", "2024-06-01", ["survived-dismissal"]),
  ]);
  const multi = page("multi", [
    rul("m1", "2024-06-01", ["dismissed"]),
    rul("m2", "2024-07-01", ["dismissed"]),
  ]);
  const unconf = page("unconf", [unconfirmedRuling("u", "2024-06-01")]);
  const circuitTarget = page("circuit", [
    rul("c", "2024-06-01", ["reversed-for-plaintiff"], {
      court: FIFTH,
      published: true,
    }),
  ]);
  const cases = [
    [
      "names a missing page",
      { kind: "limited", note: "L.", case: "missing" },
      [],
      /missing/,
    ],
    [
      "names a missing id",
      { kind: "limited", note: "L.", case: "target", decision: "nope" },
      [target],
      /nope/,
    ],
    [
      "unset decision on a multi-decision page",
      { kind: "limited", note: "L.", case: "multi" },
      [multi],
      /multi/,
    ],
    [
      "named ruling earlier than the carrying decision",
      { kind: "reversed", note: "R.", case: "target" },
      [page("target", [rul("t", "2023-01-01", ["survived-dismissal"])])],
      /earlier/,
    ],
    [
      "reversed with outcomes naming an unconfirmed ruling",
      { kind: "reversed", note: "R.", case: "unconf", outcomes: ["dismissed"] },
      [unconf],
      /unconfirmed/,
    ],
    [
      "names its own page",
      { kind: "limited", note: "L.", case: "self" },
      [],
      /own page/,
    ],
    [
      "duplicate after resolving the headline id",
      [
        { kind: "limited", note: "L1.", case: "target" },
        { kind: "limited", note: "L2.", case: "target", decision: "t" },
      ],
      [target],
      /twice/,
    ],
  ];
  for (const [name, treatment, others, pattern] of cases) {
    const self = page("self", [
      rul("s", "2024-01-01", ["dismissed"], {
        laterTreatment: Array.isArray(treatment) ? treatment : [treatment],
      }),
    ]);
    const messages = checkCrossPage([self, ...others]);
    assert.equal(messages.length, 1, `${name}: ${JSON.stringify(messages)}`);
    assert.match(messages[0], pattern, name);
    assert.match(messages[0], /^self#s/, name);
  }
  // A circuit decision's reversed entry naming a district ruling fails.
  const circuitCarrier = page("self", [
    rul("s", "2024-01-01", ["reversed-for-plaintiff"], {
      court: FIFTH,
      published: true,
      laterTreatment: [{ kind: "reversed", note: "R.", case: "target" }],
    }),
  ]);
  const districtMessages = checkCrossPage([circuitCarrier, target]);
  assert.equal(districtMessages.length, 1, JSON.stringify(districtMessages));
  assert.match(districtMessages[0], /district/);
  // Passing counterparts of the reversed-only checks.
  const passing = [
    page("self", [
      rul("s", "2024-01-01", ["dismissed"], {
        laterTreatment: [
          { kind: "reversed", note: "R.", case: "unconf" },
          { kind: "reversed", note: "R.", case: "circuit" },
          { kind: "limited", note: "L.", case: "target" },
        ],
      }),
    ]),
    unconf,
    circuitTarget,
    target,
  ];
  assert.deepEqual(checkCrossPage(passing), []);
  // Same-date ruling on another page is not earlier; a limited entry naming a district ruling passes.
  const sameDate = [
    page("self", [
      rul("s", "2024-06-01", ["reversed-for-plaintiff"], {
        court: FIFTH,
        published: true,
        laterTreatment: [{ kind: "limited", note: "L.", case: "target" }],
      }),
    ]),
    target,
  ];
  assert.deepEqual(checkCrossPage(sameDate), []);
});

// Content checks over real cases/.
const casePages = readdirSync(casesDir)
  .filter((file) => file.endsWith(".md"))
  .map((file) => ({ slug: file.slice(0, -3), ...frontMatter(file) }));

test("cases/: every case has decisions", () => {
  assert.ok(casePages.length > 0);
  assert.deepEqual(
    casePages.filter((p) => !Array.isArray(p.decisions)).map((p) => p.slug),
    [],
  );
});

test("cases/: every laterTreatment.case names an existing case file", () => {
  const slugs = new Set(casePages.map((p) => p.slug));
  const missing = casePages.flatMap((p) =>
    (p.decisions ?? []).flatMap((d) =>
      (d.laterTreatment ?? [])
        .filter((t) => t.case !== undefined && !slugs.has(t.case))
        .map((t) => `${p.slug}#${d.id}: ${t.case}`),
    ),
  );
  assert.deepEqual(missing, []);
});

test("cases/: every cross-page laterTreatment reference holds", () => {
  assert.deepEqual(
    checkCrossPage(
      casePages.map(({ slug, decisions }) => ({ slug, decisions })),
    ),
    [],
  );
});
