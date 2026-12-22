/**
 * Outcome and posture values for case decisions (design Decision 2), and
 * the helpers that turn a case's `decisions[]` into in-force outcomes,
 * notes, court-level labels, plaintiff groups, and the case page's decision
 * block (design Decisions 1 to 5). Every helper takes plain objects, so the
 * `.mjs` scripts can call them on parsed YAML. Helpers assume `decisions`
 * is sorted oldest first (the schema enforces it); a higher index is later.
 */
import type { CaseData } from "./case-schema.ts";
import { courtInfo } from "./courts.ts";

export type OutcomeSide = "plaintiff" | "defense" | "neutral";

export interface OutcomeMeta {
  value: string;
  label: string;
  side: OutcomeSide;
}

export interface PostureMeta {
  value: string;
  label: string;
}

export const OUTCOMES = [
  {
    value: "judgment-for-plaintiff",
    label: "Judgment for Plaintiff",
    side: "plaintiff",
  },
  { value: "damages-awarded", label: "Damages Awarded", side: "plaintiff" },
  {
    value: "reversed-for-plaintiff",
    label: "Reversed or Vacated for Plaintiff",
    side: "plaintiff",
  },
  {
    value: "affirmed-for-plaintiff",
    label: "Affirmed for Plaintiff",
    side: "plaintiff",
  },
  {
    value: "defense-appeal-dismissed",
    label: "Defense Appeal Dismissed",
    side: "plaintiff",
  },
  {
    value: "summary-judgment-for-plaintiff",
    label: "Summary Judgment for Plaintiff",
    side: "plaintiff",
  },
  {
    value: "survived-dismissal",
    label: "Survived Dismissal",
    side: "plaintiff",
  },
  {
    value: "survived-summary-judgment",
    label: "Survived Summary Judgment",
    side: "plaintiff",
  },
  { value: "qi-denied", label: "QI Denied", side: "plaintiff" },
  { value: "dismissed", label: "Dismissed", side: "defense" },
  { value: "qi-granted", label: "QI Granted", side: "defense" },
  {
    value: "summary-judgment-for-defense",
    label: "Summary Judgment for Defense",
    side: "defense",
  },
  {
    value: "judgment-for-defense",
    label: "Judgment for Defense",
    side: "defense",
  },
  {
    value: "affirmed-for-defense",
    label: "Affirmed for Defense",
    side: "defense",
  },
  {
    value: "reversed-for-defense",
    label: "Reversed or Vacated for Defense",
    side: "defense",
  },
  {
    value: "plaintiff-appeal-dismissed",
    label: "Plaintiff Appeal Dismissed",
    side: "defense",
  },
  { value: "affirmed", label: "Affirmed", side: "neutral" },
  { value: "reversed", label: "Reversed", side: "neutral" },
  { value: "vacated", label: "Vacated", side: "neutral" },
  { value: "other-ruling", label: "Other Ruling", side: "neutral" },
] as const satisfies readonly OutcomeMeta[];

export const POSTURES = [
  { value: "screening", label: "Screening" },
  { value: "motion-to-dismiss", label: "Motion to Dismiss" },
  { value: "summary-judgment", label: "Summary Judgment" },
  { value: "trial", label: "Trial" },
  { value: "post-trial", label: "Post-Trial" },
  { value: "interlocutory-appeal", label: "Interlocutory Appeal" },
  { value: "appeal", label: "Appeal" },
  { value: "certiorari", label: "Certiorari" },
  { value: "other", label: "Other" },
] as const satisfies readonly PostureMeta[];

export type OutcomeValue = (typeof OUTCOMES)[number]["value"];
export type PostureValue = (typeof POSTURES)[number]["value"];

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface SupersedesEntry {
  id: string;
  outcomes?: readonly OutcomeValue[];
}

export type LaterTreatmentKind = "reversed" | "overruled" | "limited";

export interface LaterTreatmentEntry {
  kind: LaterTreatmentKind;
  note: string;
  case?: string;
  decision?: string;
  outcomes?: readonly OutcomeValue[];
}

/** One `decisions[]` element, from the content collection or parsed YAML. */
export interface Decision {
  id: string;
  citation: string;
  court: string;
  dateDecided: Date | string;
  docketNumber: string;
  posture?: PostureValue;
  outcomes?: readonly OutcomeValue[];
  published?: boolean;
  holding: string;
  opinionUrl?: string;
  sourceKind?: "opinion" | "docket-entry" | "unknown";
  unconfirmed?: boolean;
  supersedes?: readonly SupersedesEntry[];
  laterTreatment?: readonly LaterTreatmentEntry[];
  headline?: boolean;
}

/** Fails to compile if the schema's decision shape stops fitting `Decision`. */
type AssertDecision<T extends Decision> = T;
export type SchemaDecision = AssertDecision<CaseData["decisions"][number]>;

/** The seven filter levels of design Decision 4. */
export type CourtLevel =
  | "supreme-court"
  | "circuit-precedential"
  | "circuit-nonprecedential"
  | "circuit-unconfirmed"
  | "district"
  | "state-high"
  | "state-intermediate";

export type Source =
  | { href: string; label: "Read the opinion" | "Read the docket entry" }
  | { unknown: true; contactText: string };

export type SupersededMarker = "Superseded" | "Overruled or abrogated";

export interface DecisionBlockEntry {
  id: string;
  date: string;
  levelLabel: string;
  postureLabel?: string;
  outcomes: { value: OutcomeValue; label: string; inForce: boolean }[];
  notes: string[];
  treatment: { note: string; href?: string }[];
  marker?: SupersededMarker;
  unconfirmedNote?: string;
  citation?: string;
  docketNumber?: string;
  holding?: string;
  source?: Source;
}

// ---------------------------------------------------------------------------
// Labels
// ---------------------------------------------------------------------------

const OUTCOME_BY_VALUE: ReadonlyMap<OutcomeValue, OutcomeMeta> = new Map(
  OUTCOMES.map((outcome) => [outcome.value, outcome]),
);
const OUTCOME_RANK: ReadonlyMap<OutcomeValue, number> = new Map(
  OUTCOMES.map((outcome, index) => [outcome.value, index]),
);
const POSTURE_BY_VALUE: ReadonlyMap<PostureValue, PostureMeta> = new Map(
  POSTURES.map((posture) => [posture.value, posture]),
);

function outcomeMeta(value: OutcomeValue): OutcomeMeta {
  const meta = OUTCOME_BY_VALUE.get(value);
  if (!meta) throw new Error(`Unknown outcome "${value}"`);
  return meta;
}

export function outcomeLabel(value: OutcomeValue): string {
  return outcomeMeta(value).label;
}

export function postureLabel(value: PostureValue): string {
  const meta = POSTURE_BY_VALUE.get(value);
  if (!meta) throw new Error(`Unknown posture "${value}"`);
  return meta.label;
}

export const COURT_LEVEL_BUTTONS: readonly {
  level: CourtLevel;
  label: string;
}[] = [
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
];

// ---------------------------------------------------------------------------
// Dates
// ---------------------------------------------------------------------------

/** `YYYY-MM-DD` for a `Date` (UTC) or a date string. */
function dateKey(date: Date | string): string {
  return date instanceof Date
    ? date.toISOString().slice(0, 10)
    : date.slice(0, 10);
}

function formatDate(date: Date | string): string {
  return new Date(`${dateKey(date)}T00:00:00Z`).toLocaleDateString("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// ---------------------------------------------------------------------------
// Headline, outcome states, and notes (design Decision 1)
// ---------------------------------------------------------------------------

export function headlineDecision(decisions: Decision[]): Decision {
  const headline = decisions.find((decision) => decision.headline === true);
  const chosen = headline ?? decisions.at(-1);
  if (!chosen) throw new Error("A case needs at least one decision");
  return chosen;
}

function decisionAt(decisions: Decision[], index: number): Decision {
  const decision = decisions[index];
  if (!decision) throw new Error(`No decision at index ${index}`);
  return decision;
}

/** True when an entry with these `outcomes` covers every outcome given. */
function coversAll(
  limit: readonly OutcomeValue[] | undefined,
  outcomes: readonly OutcomeValue[],
): boolean {
  return (
    limit === undefined ||
    (outcomes.length > 0 && outcomes.every((o) => limit.includes(o)))
  );
}

const UNDOING_KINDS: ReadonlySet<LaterTreatmentKind> = new Set([
  "reversed",
  "overruled",
]);

/**
 * The undoing entries that apply to the decision at `index`: each later
 * decision's `supersedes` entry naming it, and its own `reversed` and
 * `overruled` treatment. Supersession is not chained, so a later decision
 * counts whether or not it is itself in force.
 */
function undoingEntries(
  decisions: Decision[],
  index: number,
): {
  source: "supersedes" | LaterTreatmentKind;
  outcomes?: readonly OutcomeValue[];
}[] {
  const decision = decisionAt(decisions, index);
  const entries: {
    source: "supersedes" | LaterTreatmentKind;
    outcomes?: readonly OutcomeValue[];
  }[] = [];
  for (const later of decisions.slice(index + 1)) {
    for (const entry of later.supersedes ?? []) {
      if (entry.id === decision.id) {
        entries.push({ source: "supersedes", outcomes: entry.outcomes });
      }
    }
  }
  for (const entry of decision.laterTreatment ?? []) {
    if (UNDOING_KINDS.has(entry.kind)) {
      entries.push({ source: entry.kind, outcomes: entry.outcomes });
    }
  }
  return entries;
}

export function inForceOutcomes(
  decisions: Decision[],
  index: number,
): OutcomeValue[] {
  const outcomes = decisionAt(decisions, index).outcomes ?? [];
  const undone = new Set<OutcomeValue>();
  for (const entry of undoingEntries(decisions, index)) {
    for (const outcome of entry.outcomes ?? outcomes) undone.add(outcome);
  }
  return outcomes.filter((outcome) => !undone.has(outcome));
}

/** Every in-force outcome of the case, once each, in title-priority order. */
export function caseInForceOutcomes(decisions: Decision[]): OutcomeValue[] {
  const all = new Set<OutcomeValue>();
  decisions.forEach((_, index) => {
    for (const outcome of inForceOutcomes(decisions, index)) all.add(outcome);
  });
  return [...all].sort(
    (a, b) => (OUTCOME_RANK.get(a) ?? 0) - (OUTCOME_RANK.get(b) ?? 0),
  );
}

export function isSuperseded(
  decisions: Decision[],
  index: number,
): false | "superseded" | "overruled" {
  const decision = decisionAt(decisions, index);
  const outcomes = decision.outcomes ?? [];
  const entries = undoingEntries(decisions, index);
  const superseded =
    outcomes.length > 0
      ? inForceOutcomes(decisions, index).length === 0
      : entries.some((entry) => entry.outcomes === undefined);
  if (!superseded) return false;
  const overruled = entries.some(
    (entry) =>
      entry.source === "overruled" && coversAll(entry.outcomes, outcomes),
  );
  return overruled ? "overruled" : "superseded";
}

const DEFENSE_NOTE = "A later ruling in this case went for the defense";
const UNKNOWN_NOTE = "A later ruling in this case has an unknown outcome";

const sideOf = (outcome: OutcomeValue): OutcomeSide =>
  outcomeMeta(outcome).side;

/** The Outcome-states notes for the decision at `index`, defense note first. */
export function laterRulingNotes(
  decisions: Decision[],
  index: number,
): string[] {
  const own = inForceOutcomes(decisions, index);
  if (!own.some((outcome) => sideOf(outcome) === "plaintiff")) return [];
  let defense = false;
  let unknown = false;
  for (let later = index + 1; later < decisions.length; later += 1) {
    if (isSuperseded(decisions, later) !== false) continue;
    const sides = inForceOutcomes(decisions, later).map(sideOf);
    if (sides.includes("defense") && !sides.includes("plaintiff")) {
      defense = true;
    }
    if (decisionAt(decisions, later).unconfirmed === true) unknown = true;
  }
  const notes: string[] = [];
  if (defense) notes.push(DEFENSE_NOTE);
  if (unknown) notes.push(UNKNOWN_NOTE);
  return notes;
}

// ---------------------------------------------------------------------------
// Court levels and labels (design Decision 4)
// ---------------------------------------------------------------------------

const FIFTH_CIRCUIT_PRECEDENT_CUTOFF = "1996-01-01";

function courtOf(decision: Decision) {
  const info = courtInfo(decision.court);
  if (!info) throw new Error(`Unknown court "${decision.court}"`);
  return info;
}

/** An unpublished Fifth Circuit opinion issued before 1996 (5th Cir. R. 47.5.3). */
function isPre1996FifthUnpublished(decision: Decision): boolean {
  return (
    decision.published === false &&
    courtOf(decision).circuit === "fifth" &&
    dateKey(decision.dateDecided) < FIFTH_CIRCUIT_PRECEDENT_CUTOFF
  );
}

export function courtFilterLevel(
  decisions: Decision[],
  index: number,
): CourtLevel {
  const decision = decisionAt(decisions, index);
  const { level } = courtOf(decision);
  if (level !== "circuit") return level;
  if (decision.published === undefined) return "circuit-unconfirmed";
  const eligible =
    decision.published === true || isPre1996FifthUnpublished(decision);
  return eligible && isSuperseded(decisions, index) === false
    ? "circuit-precedential"
    : "circuit-nonprecedential";
}

/** Whether a state court decision's publication is known. */
function statePublicationConfirmed(decision: Decision): boolean {
  if (decision.published !== undefined) return true;
  const rule = courtOf(decision).published;
  if (rule === "always") return true;
  return rule === "unless-marked" && decision.unconfirmed !== true;
}

function stateLabel(decision: Decision, name: string): string {
  const { shortName } = courtOf(decision);
  if (decision.published === false) {
    return `Unpublished ${name} opinion, ${shortName}`;
  }
  const label = `${name.charAt(0).toUpperCase()}${name.slice(1)} opinion`;
  return statePublicationConfirmed(decision)
    ? `${label}, ${shortName}`
    : `${label} (publication not confirmed), ${shortName}`;
}

export function courtLevelLabel(decisions: Decision[], index: number): string {
  const decision = decisionAt(decisions, index);
  const { level, shortName } = courtOf(decision);
  switch (level) {
    case "supreme-court":
      return "U.S. Supreme Court";
    case "district":
      return `Federal district court opinion, ${shortName}`;
    case "state-high":
      return stateLabel(decision, "state high court");
    case "state-intermediate":
      return stateLabel(decision, "state appeals court");
    case "circuit": {
      if (decision.published === undefined) {
        return `Federal appeals court opinion (publication not confirmed), ${shortName}`;
      }
      const kind = decision.published ? "published" : "unpublished";
      const label = `Federal appeals court, ${kind} opinion, ${shortName}`;
      return isPre1996FifthUnpublished(decision) &&
        isSuperseded(decisions, index) === false
        ? `${label} (precedential: issued before 1996)`
        : label;
    }
  }
}

// ---------------------------------------------------------------------------
// Plaintiff grouping (design Decision 3)
// ---------------------------------------------------------------------------

export const PLAINTIFF_GROUPS: readonly {
  heading: string;
  intro: string;
  outcomes: readonly OutcomeValue[];
}[] = [
  {
    heading: "Final wins",
    intro: "The plaintiff won a judgment or damages.",
    outcomes: ["judgment-for-plaintiff", "damages-awarded"],
  },
  {
    heading: "Appeals won",
    intro:
      "An appeals court or the U.S. Supreme Court reversed or sent back a ruling against the plaintiff, upheld a ruling for the plaintiff, or dismissed the defense's appeal.",
    outcomes: [
      "reversed-for-plaintiff",
      "affirmed-for-plaintiff",
      "defense-appeal-dismissed",
    ],
  },
  {
    heading: "Motions won or survived",
    intro:
      "The plaintiff won summary judgment on liability, or claims got past the court's first review of the complaint, a motion to dismiss, a summary judgment motion, or a qualified immunity defense.",
    outcomes: [
      "summary-judgment-for-plaintiff",
      "survived-dismissal",
      "survived-summary-judgment",
      "qi-denied",
    ],
  },
];

/**
 * The Rulings for the Plaintiff groups: each case once, under its
 * highest-precedence in-force plaintiff-side outcome, newest first by its
 * headline date. Empty groups are left out.
 */
export function groupPlaintiffRulings<
  T extends { data: { decisions: Decision[] } },
>(entries: T[]): { heading: string; intro: string; entries: T[] }[] {
  const buckets: T[][] = PLAINTIFF_GROUPS.map(() => []);
  for (const entry of entries) {
    const outcomes = caseInForceOutcomes(entry.data.decisions);
    const group = PLAINTIFF_GROUPS.findIndex((g) =>
      g.outcomes.some((outcome) => outcomes.includes(outcome)),
    );
    if (group >= 0) buckets[group]?.push(entry);
  }
  const newest = (entry: T) =>
    dateKey(headlineDecision(entry.data.decisions).dateDecided);
  return PLAINTIFF_GROUPS.flatMap((group, index) => {
    const members = buckets[index] ?? [];
    if (members.length === 0) return [];
    const sorted = [...members].sort((a, b) =>
      newest(b).localeCompare(newest(a)),
    );
    return [{ heading: group.heading, intro: group.intro, entries: sorted }];
  });
}

// ---------------------------------------------------------------------------
// Decision block (design Decision 5)
// ---------------------------------------------------------------------------

const TREATMENT_ORDER: readonly LaterTreatmentKind[] = [
  "reversed",
  "overruled",
  "limited",
];

function sourceFor(decision: Decision, caseTitle: string): Source | undefined {
  switch (decision.sourceKind) {
    case "unknown":
      return {
        unknown: true,
        contactText: `Know where to find the opinion in ${caseTitle} (${decision.citation})? Send us a link`,
      };
    case "opinion":
    case "docket-entry":
      if (decision.opinionUrl === undefined) return undefined;
      return {
        href: decision.opinionUrl,
        label:
          decision.sourceKind === "opinion"
            ? "Read the opinion"
            : "Read the docket entry",
      };
    default:
      return undefined;
  }
}

/** Treatment notes by kind, then `case` slug, then note (which names the treating citation). */
function treatmentNotes(decision: Decision): { note: string; href?: string }[] {
  const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
  return [...(decision.laterTreatment ?? [])]
    .sort(
      (a, b) =>
        TREATMENT_ORDER.indexOf(a.kind) - TREATMENT_ORDER.indexOf(b.kind) ||
        compare(a.case ?? "", b.case ?? "") ||
        compare(a.note, b.note),
    )
    .map((entry) =>
      entry.case === undefined
        ? { note: entry.note }
        : { note: entry.note, href: `/cases/${entry.case}/` },
    );
}

const MARKERS = {
  superseded: "Superseded",
  overruled: "Overruled or abrogated",
} as const satisfies Record<"superseded" | "overruled", SupersededMarker>;

export function decisionBlockModel(
  decisions: Decision[],
  caseTitle: string,
): { headerSource: Source | undefined; entries: DecisionBlockEntry[] } {
  const several = decisions.length > 1;
  const entries = decisions.map((decision, index): DecisionBlockEntry => {
    const inForce = new Set(inForceOutcomes(decisions, index));
    const marker = isSuperseded(decisions, index);
    const entry: DecisionBlockEntry = {
      id: decision.id,
      date: formatDate(decision.dateDecided),
      levelLabel: courtLevelLabel(decisions, index),
      outcomes: (decision.outcomes ?? []).map((value) => ({
        value,
        label: outcomeLabel(value),
        inForce: inForce.has(value),
      })),
      notes: laterRulingNotes(decisions, index),
      treatment: treatmentNotes(decision),
    };
    if (decision.posture !== undefined) {
      entry.postureLabel = postureLabel(decision.posture);
    }
    if (marker !== false) entry.marker = MARKERS[marker];
    if (decision.unconfirmed === true) {
      entry.unconfirmedNote =
        decision.sourceKind === "opinion"
          ? "Read the opinion for this ruling's outcome"
          : "Outcome unknown";
    }
    if (several) {
      entry.citation = decision.citation;
      entry.docketNumber = decision.docketNumber;
      entry.holding = decision.holding;
      const source = sourceFor(decision, caseTitle);
      if (source) entry.source = source;
    }
    return entry;
  });
  return {
    headerSource: sourceFor(headlineDecision(decisions), caseTitle),
    entries,
  };
}

// ---------------------------------------------------------------------------
// Cross-page checks (notes, Decision 1 "Later treatment")
// ---------------------------------------------------------------------------

/**
 * Checks every `laterTreatment` entry that names a `case`, across pages.
 * Returns one message per failed check; an empty list means every reference
 * holds.
 */
export function checkCrossPage(
  pages: { slug: string; decisions: Decision[] }[],
): string[] {
  const bySlug = new Map(pages.map((p) => [p.slug, p]));
  const messages: string[] = [];
  for (const page of pages) {
    for (const decision of page.decisions) {
      const seen = new Set<string>();
      for (const entry of decision.laterTreatment ?? []) {
        if (entry.case === undefined) continue;
        const ref = `${entry.kind} → ${entry.case}${entry.decision === undefined ? "" : `#${entry.decision}`}`;
        const fail = (problem: string) =>
          messages.push(`${page.slug}#${decision.id}: ${ref}: ${problem}`);
        if (entry.case === page.slug) {
          fail("names its own page");
          continue;
        }
        const target = bySlug.get(entry.case);
        if (!target) {
          fail(`no case page "${entry.case}"`);
          continue;
        }
        let named: Decision | undefined;
        if (entry.decision !== undefined) {
          named = target.decisions.find((d) => d.id === entry.decision);
          if (!named) {
            fail(`no decision "${entry.decision}" on ${entry.case}`);
            continue;
          }
        } else if (target.decisions.length > 1) {
          fail(`decision is unset and ${entry.case} has several decisions`);
          continue;
        } else {
          named = headlineDecision(target.decisions);
        }
        const key = `${entry.kind}|${entry.case}|${named.id}`;
        if (seen.has(key)) {
          fail(`names ${entry.case}#${named.id} twice for one kind`);
          continue;
        }
        seen.add(key);
        if (dateKey(named.dateDecided) < dateKey(decision.dateDecided)) {
          fail(`named ruling is earlier than this decision`);
        }
        if (entry.kind !== "reversed") continue;
        if (entry.outcomes !== undefined && named.unconfirmed === true) {
          fail("reversed with outcomes names an unconfirmed ruling");
        }
        if (
          courtInfo(named.court)?.level === "district" &&
          courtInfo(decision.court)?.level !== "district"
        ) {
          fail("reversed names a district ruling from a higher court");
        }
      }
    }
  }
  return messages;
}
