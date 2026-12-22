/**
 * Front matter schemas for case pages (design Decision 1).
 *
 * `caseSchema` applies from the cutover through Migration Plan step 4;
 * `caseSchemaFinal` adds the step-5 requirements. Both share one field
 * shape. Zod refuses to extend a refined object, so `makeCaseSchema` builds
 * the whole shape first and then adds `.strict()` and the refinements.
 */
import { z } from "astro/zod";

import { OUTCOMES, POSTURES } from "./case-decisions.ts";
import { STATE_LABELS } from "./case-hubs.ts";
import { courtInfo } from "./courts.ts";
import { isPersonalStorage } from "./personal-storage.ts";

export const REMOVED_OUTCOME_TAGS: readonly string[] = [
  "plaintiff-won",
  "qi-granted",
  "qi-defeated",
  "case-dismissed",
  "survived-mtd",
];

export const SOURCE_KINDS = ["opinion", "docket-entry", "unknown"] as const;
export const LATER_TREATMENT_KINDS = [
  "reversed",
  "overruled",
  "limited",
] as const;

const DECISION_ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const BLOCKED_SOURCE_HOSTS: readonly string[] = ["storage.courtlistener.com"];

const nonEmptyString = z.string().trim().min(1);
/** A YAML date (parsed to `Date`) or a quoted `YYYY-MM-DD` string. */
const calendarDate = z.union([z.date(), z.iso.date()]).pipe(z.coerce.date());
const outcomeSchema = z.enum(OUTCOMES.map((outcome) => outcome.value));
const postureSchema = z.enum(POSTURES.map((posture) => posture.value));
const outcomeListSchema = z.array(outcomeSchema).min(1);

const supersedesSchema = z
  .object({
    id: z.string(),
    outcomes: outcomeListSchema.optional(),
  })
  .strict();

const laterTreatmentSchema = z
  .object({
    kind: z.enum(LATER_TREATMENT_KINDS),
    note: nonEmptyString,
    case: nonEmptyString.optional(),
    decision: z.string().optional(),
    outcomes: outcomeListSchema.optional(),
  })
  .strict();

const decisionShape = z.object({
  id: z.string().regex(DECISION_ID),
  citation: nonEmptyString,
  court: z.string(),
  dateDecided: calendarDate,
  docketNumber: nonEmptyString,
  posture: postureSchema.optional(),
  outcomes: outcomeListSchema.optional(),
  published: z.boolean().optional(),
  holding: nonEmptyString,
  opinionUrl: z.url({ protocol: /^https?$/ }).optional(),
  sourceKind: z.enum(SOURCE_KINDS).optional(),
  unconfirmed: z.literal(true).optional(),
  supersedes: z.array(supersedesSchema).optional(),
  laterTreatment: z.array(laterTreatmentSchema).optional(),
  headline: z.literal(true).optional(),
});

type DecisionInput = z.infer<typeof decisionShape>;

const caseShape = z.object({
  title: nonEmptyString,
  updatedDate: z.coerce.date().nullable().optional(),
  officers: z
    .array(
      z.object({
        name: z.string(),
        profile: z.url().optional(),
      }),
    )
    .optional(),
  tags: z.array(z.string()).optional(),
  cites: z.array(z.string()).optional(),
  citedBy: z.array(z.string()).optional(),
  decisions: z.array(decisionShape.strict()).min(1),
});

function hostOf(url: URL): string {
  return url.hostname.replace(/\.$/, "");
}

/** "" when the date check failed, which leaves the raw input on the decision. */
function dayOf(date: Date): string {
  return date instanceof Date ? date.toISOString().slice(0, 10) : "";
}

/** Issues for one decision, with paths relative to that decision. */
function decisionIssues(
  decision: DecisionInput,
  final: boolean,
): { path: (string | number)[]; message: string }[] {
  const issues: { path: (string | number)[]; message: string }[] = [];
  const add = (path: (string | number)[], message: string) =>
    issues.push({ path, message });
  const info = courtInfo(decision.court);
  const outcomes: readonly string[] = decision.outcomes ?? [];

  if (!info) {
    add(["court"], `Unknown court "${decision.court}"; add it to courts.ts`);
  }

  if (decision.unconfirmed) {
    if (decision.sourceKind === undefined) {
      add(["sourceKind"], "An unconfirmed decision requires sourceKind");
    }
    for (const field of ["outcomes", "posture", "published"] as const) {
      if (decision[field] !== undefined) {
        add([field], `An unconfirmed decision may not set ${field}`);
      }
    }
    decision.supersedes?.forEach((entry, index) => {
      if (entry.outcomes !== undefined) {
        add(
          ["supersedes", index, "outcomes"],
          "An unconfirmed decision may only supersede a decision whole",
        );
      }
    });
    decision.laterTreatment?.forEach((entry, index) => {
      if (entry.kind !== "reversed" || entry.outcomes !== undefined) {
        add(
          ["laterTreatment", index],
          "An unconfirmed decision carries only whole-decision reversed entries",
        );
      }
    });
  }

  if (info && decision.published !== undefined) {
    if (info.level === "district" || info.level === "supreme-court") {
      add(["published"], `published is not allowed on ${info.shortName}`);
    } else if (info.published === "always") {
      add(["published"], `${info.shortName} opinions are always published`);
    } else if (info.published === "unless-marked" && decision.published) {
      add(
        ["published"],
        `${info.shortName} accepts only published: false (opinion marked "do not publish")`,
      );
    }
  }

  if (decision.opinionUrl !== undefined) {
    // z.url() failures are continuable, so this refinement can still see a
    // value that does not parse; the field check has already reported it.
    if (URL.canParse(decision.opinionUrl)) {
      const url = new URL(decision.opinionUrl);
      if (url.username !== "" || url.password !== "") {
        add(["opinionUrl"], "opinionUrl may not carry userinfo");
      }
      if (isPersonalStorage(decision.opinionUrl)) {
        add(["opinionUrl"], "opinionUrl may not be on a personal-storage host");
      }
      if (BLOCKED_SOURCE_HOSTS.includes(hostOf(url))) {
        add(["opinionUrl"], `opinionUrl may not be on ${hostOf(url)}`);
      }
    }
    if (decision.sourceKind === undefined) {
      add(["sourceKind"], "opinionUrl requires sourceKind");
    } else if (decision.sourceKind === "unknown") {
      add(["opinionUrl"], "sourceKind unknown takes no opinionUrl");
    }
  } else if (
    decision.sourceKind === "opinion" ||
    decision.sourceKind === "docket-entry"
  ) {
    add(
      ["opinionUrl"],
      `sourceKind ${decision.sourceKind} requires opinionUrl`,
    );
  }

  const treatmentKeys = new Set<string>();
  decision.laterTreatment?.forEach((entry, index) => {
    if (entry.kind === "reversed" && entry.case === undefined) {
      add(["laterTreatment", index, "case"], "reversed requires case");
    }
    if (entry.decision !== undefined && entry.case === undefined) {
      add(["laterTreatment", index, "decision"], "decision requires case");
    }
    entry.outcomes?.forEach((outcome, outcomeIndex) => {
      if (!outcomes.includes(outcome)) {
        add(
          ["laterTreatment", index, "outcomes", outcomeIndex],
          `${outcome} is not an outcome of this decision`,
        );
      }
    });
    if (entry.case !== undefined) {
      const key = JSON.stringify([entry.kind, entry.case, entry.decision]);
      if (treatmentKeys.has(key)) {
        add(
          ["laterTreatment", index],
          "Two laterTreatment entries share kind, case, and decision",
        );
      }
      treatmentKeys.add(key);
    }
  });

  if (final && !decision.unconfirmed) {
    if (decision.posture === undefined) add(["posture"], "posture is required");
    if (decision.outcomes === undefined) {
      add(["outcomes"], "outcomes is required");
    }
    if (
      info &&
      info.published === undefined &&
      (info.level === "circuit" ||
        info.level === "state-high" ||
        info.level === "state-intermediate") &&
      decision.published === undefined
    ) {
      add(["published"], `published is required on ${info.shortName}`);
    }
  }
  if (final && decision.sourceKind === undefined) {
    add(["sourceKind"], "sourceKind is required");
  }

  return issues;
}

export function makeCaseSchema({ final }: { final: boolean }) {
  return caseShape.strict().superRefine((data, ctx) => {
    const report = (path: (string | number)[], message: string) =>
      ctx.addIssue({ code: "custom", path, message });

    data.tags?.forEach((tag, index) => {
      if (REMOVED_OUTCOME_TAGS.includes(tag)) {
        report(
          ["tags", index],
          `"${tag}" is a removed outcome tag; use decisions[].outcomes`,
        );
      }
    });
    if (final) {
      const tags = data.tags ?? [];
      if (tags.filter((tag) => Object.hasOwn(STATE_LABELS, tag)).length > 1) {
        report(["tags"], "A case carries at most one state tag");
      }
      if (tags.includes("national")) {
        report(["tags"], "national is derived; do not store it");
      }
    }

    const { decisions } = data;
    const idIndex = new Map<string, number>();
    let headlines = 0;
    decisions.forEach((decision, index) => {
      for (const issue of decisionIssues(decision, final)) {
        report(["decisions", index, ...issue.path], issue.message);
      }

      if (idIndex.has(decision.id)) {
        report(["decisions", index, "id"], `Duplicate id "${decision.id}"`);
      } else {
        idIndex.set(decision.id, index);
      }

      if (
        index > 0 &&
        dayOf(decision.dateDecided) < dayOf(decisions[index - 1].dateDecided)
      ) {
        report(
          ["decisions", index, "dateDecided"],
          "decisions must be sorted by dateDecided, oldest first",
        );
      }

      if (decision.headline) headlines += 1;

      const level = courtInfo(decision.court)?.level;
      decision.supersedes?.forEach((entry, entryIndex) => {
        const path = ["decisions", index, "supersedes", entryIndex];
        const earlierIndex = idIndex.get(entry.id);
        if (earlierIndex === undefined || earlierIndex >= index) {
          report([...path, "id"], `"${entry.id}" is not an earlier decision`);
          return;
        }
        const earlier = decisions[earlierIndex];
        if (
          level === "district" &&
          courtInfo(earlier.court)?.level !== "district"
        ) {
          report(
            [...path, "id"],
            "A district decision may supersede only an earlier district decision",
          );
        }
        const earlierOutcomes: readonly string[] = earlier.outcomes ?? [];
        entry.outcomes?.forEach((outcome, outcomeIndex) => {
          if (!earlierOutcomes.includes(outcome)) {
            report(
              [...path, "outcomes", outcomeIndex],
              `${outcome} is not an outcome of "${entry.id}"`,
            );
          }
        });
      });
    });

    if (headlines > 1) {
      report(["decisions"], "At most one decision may set headline: true");
    }
  });
}

export const caseSchema = makeCaseSchema({ final: false });
export const caseSchemaFinal = makeCaseSchema({ final: true });

export type CaseData = z.infer<typeof caseSchema>;
