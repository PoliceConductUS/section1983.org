import {
  CIRCUITS,
  STATE_CIRCUIT,
  STATE_LABELS,
  TOPICS,
  circuitForCourt,
  type TopicMeta,
} from "./case-hubs.ts";
import {
  caseInForceOutcomes,
  headlineDecision,
  type Decision,
  type OutcomeValue,
} from "./case-decisions.ts";
import { courtInfo } from "./courts.ts";

export interface HubCase {
  id: string;
  /** Stored tags plus the derived states (and `national`) of design Decision 4. */
  tags: string[];
  /** The case's in-force outcomes. */
  outcomes: OutcomeValue[];
  /** The headline decision's court. */
  court: string;
}

export interface HubCaseSummary {
  id: string;
  title: string;
  citation: string;
  court: string;
  dateDecided: Date;
  holding: string;
  tags: string[];
}

/** The structural shape of a case collection entry. */
export interface HubEntry {
  id: string;
  data: { title: string; tags?: string[]; decisions: Decision[] };
}

/**
 * States a case reaches through its headline court: every state of the
 * circuit for a circuit decision, `national` for the Supreme Court.
 */
function derivedStates(court: string): string[] {
  const info = courtInfo(court);
  if (info?.level === "supreme-court") return ["national"];
  if (info?.level !== "circuit") return [];
  return Object.keys(STATE_CIRCUIT).filter(
    (state) => STATE_CIRCUIT[state] === info.circuit,
  );
}

export function hubCaseFromEntry(entry: HubEntry): HubCase {
  const { court } = headlineDecision(entry.data.decisions);
  const tags = [
    ...new Set([...(entry.data.tags ?? []), ...derivedStates(court)]),
  ];
  return {
    id: entry.id,
    tags,
    outcomes: caseInForceOutcomes(entry.data.decisions),
    court,
  };
}

function utcDate(date: Date | string): Date {
  return date instanceof Date
    ? date
    : new Date(`${date.slice(0, 10)}T00:00:00Z`);
}

export function hubSummaryFromEntry(entry: HubEntry): HubCaseSummary {
  const headline = headlineDecision(entry.data.decisions);
  return {
    id: entry.id,
    title: entry.data.title,
    tags: entry.data.tags ?? [],
    citation: headline.citation,
    court: headline.court,
    dateDecided: utcDate(headline.dateDecided),
    holding: headline.holding,
  };
}

/** A case joins a topic hub through a tag or an in-force outcome. */
function joinsTopic(c: HubCase, topic: TopicMeta): boolean {
  return (
    topic.tags.some((t) => c.tags.includes(t)) ||
    (topic.outcomes ?? []).some((o) => c.outcomes.includes(o))
  );
}

export interface HubIndex {
  /** state slug -> case ids, only states that meet the minimum */
  states: Map<string, string[]>;
  /** circuit slug -> case ids, only circuits that meet the minimum */
  circuits: Map<string, string[]>;
  /** topic slug -> case ids, only topics with at least one case */
  topics: Map<string, string[]>;
  /** case id -> circuit slug (all cases, regardless of hub minimum) */
  caseCircuit: Map<string, string | undefined>;
}

export const STATE_HUB_MIN = 10;
export const CIRCUIT_HUB_MIN = 3;

/**
 * Build the hub membership tables once per build. Pages that link to hubs
 * use the same index, so a link never points at a hub that was not built.
 */
export function buildHubIndex(cases: HubCase[]): HubIndex {
  const states = new Map<string, string[]>();
  const circuits = new Map<string, string[]>();
  const topics = new Map<string, string[]>();
  const caseCircuit = new Map<string, string | undefined>();

  for (const c of cases) {
    for (const tag of c.tags) {
      if (tag in STATE_LABELS) {
        states.set(tag, [...(states.get(tag) ?? []), c.id]);
      }
    }
    const circuit = circuitForCourt(c.court);
    caseCircuit.set(c.id, circuit);
    if (circuit && circuit in CIRCUITS) {
      circuits.set(circuit, [...(circuits.get(circuit) ?? []), c.id]);
    }
    for (const topic of TOPICS) {
      if (joinsTopic(c, topic)) {
        topics.set(topic.slug, [...(topics.get(topic.slug) ?? []), c.id]);
      }
    }
  }

  for (const [k, v] of [...states])
    if (v.length < STATE_HUB_MIN) states.delete(k);
  for (const [k, v] of [...circuits])
    if (v.length < CIRCUIT_HUB_MIN) circuits.delete(k);

  return { states, circuits, topics, caseCircuit };
}

export function topicMeta(slug: string): TopicMeta | undefined {
  return TOPICS.find((t) => t.slug === slug);
}

export interface HubLink {
  href: string;
  label: string;
  count: number;
  kind: "state" | "circuit" | "topic" | "outcome";
}

/**
 * Hub links for one case: its states (stored and derived), its circuit, and
 * its topics, only where a hub exists. Links to hubs built on outcomes have
 * kind "outcome".
 */
export function hubLinksForCase(c: HubCase, index: HubIndex): HubLink[] {
  const links: HubLink[] = [];
  for (const tag of Object.keys(STATE_LABELS)) {
    if (c.tags.includes(tag) && index.states.has(tag)) {
      links.push({
        href: `/cases/state/${tag}/`,
        label: STATE_LABELS[tag],
        count: index.states.get(tag)!.length,
        kind: "state",
      });
    }
  }
  const circuit = index.caseCircuit.get(c.id);
  if (circuit && index.circuits.has(circuit)) {
    links.push({
      href: `/cases/circuit/${circuit}/`,
      label: CIRCUITS[circuit].label,
      count: index.circuits.get(circuit)!.length,
      kind: "circuit",
    });
  }
  for (const topic of TOPICS) {
    if (joinsTopic(c, topic) && index.topics.has(topic.slug)) {
      links.push({
        href: `/cases/topic/${topic.slug}/`,
        label: topic.label,
        count: index.topics.get(topic.slug)!.length,
        kind: topic.outcomes ? "outcome" : "topic",
      });
    }
  }
  return links;
}
