import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { parse } from "yaml";

import { OUTCOMES, POSTURES } from "../src/lib/case-decisions.ts";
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
    const data = frontMatter(file);
    const courts = data.decisions?.map((d) => d.court) ?? [data.court];
    for (const court of courts) {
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
