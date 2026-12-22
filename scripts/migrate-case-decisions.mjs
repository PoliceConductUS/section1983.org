// One-time migration of case pages from the single-decision front matter to a
// `decisions[]` list (design.md Decision 8). Usage:
//
//   node scripts/migrate-case-decisions.mjs [dir]
//
// `dir` defaults to `cases/` in the repository root. Every `.md` file still in
// the old shape is rewritten in place, then Prettier formats the files that
// changed. Files that already have `decisions` are left alone.

import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse, stringify } from "yaml";

import { courtInfo } from "../src/lib/courts.ts";

const REPO_ROOT = fileURLToPath(new URL("..", import.meta.url));

/** Old outcome tag → draft outcome value; `null` drops the tag only. */
export const TAG_OUTCOMES = {
  "qi-defeated": "qi-denied",
  "qi-granted": "qi-granted",
  "case-dismissed": "dismissed",
  "survived-mtd": "survived-dismissal",
  "plaintiff-won": null,
};

const DECISION_FIELDS = [
  "citation",
  "court",
  "dateDecided",
  "docketNumber",
  "courtlistener",
  "holding",
];

const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---(\r?\n|$)/;

function draftPublished(citation, court) {
  if (courtInfo(court)?.level !== "circuit") return undefined;
  if (
    /\d+ F\. ?(2d|3d|4th)? \d+/.test(citation) &&
    !citation.includes("(table)")
  ) {
    return true;
  }
  if (/F\. App'x|Fed\. App'x|Fed\. Appx/.test(citation)) return false;
  return undefined;
}

function dateString(value) {
  return value instanceof Date ? value.toISOString().slice(0, 10) : value;
}

function buildDecision(old, tags) {
  const outcomes = [];
  for (const tag of tags) {
    const outcome = TAG_OUTCOMES[tag];
    if (outcome && !outcomes.includes(outcome)) outcomes.push(outcome);
  }
  const published = draftPublished(String(old.citation ?? ""), old.court);
  // Key order follows the Decision 1 field table.
  const decision = {
    id: "decision-1",
    citation: old.citation,
    court: old.court,
    dateDecided: dateString(old.dateDecided),
    docketNumber: old.docketNumber,
  };
  if (outcomes.length > 0) decision.outcomes = outcomes;
  if (published !== undefined) decision.published = published;
  decision.holding = old.holding;
  if (old.courtlistener !== undefined) {
    decision.opinionUrl = old.courtlistener;
    decision.sourceKind = "opinion";
  }
  return decision;
}

/**
 * Converts one case file's text to the `decisions[]` shape. Pure. A file with
 * no front matter, or with `decisions` already, is returned unchanged.
 */
export function migrateCaseFile(text) {
  const match = text.match(FRONT_MATTER);
  if (!match) return text;
  const old = parse(match[1]) ?? {};
  if ("decisions" in old) return text;

  const tags = Array.isArray(old.tags) ? old.tags : [];
  const decision = buildDecision(old, tags);
  const data = {};
  for (const [key, value] of Object.entries(old)) {
    if (key === "citation") data.decisions = [decision];
    else if (key === "tags") {
      data.tags = tags.filter((tag) => !Object.hasOwn(TAG_OUTCOMES, tag));
    } else if (!DECISION_FIELDS.includes(key)) data[key] = value;
  }
  if (!("decisions" in data)) data.decisions = [decision];

  const body = text.slice(match[0].length);
  return `---\n${stringify(data, { lineWidth: 0 })}---\n${body}`;
}

function main() {
  const dir = process.argv[2]
    ? resolve(process.argv[2])
    : join(REPO_ROOT, "cases");
  const changed = [];
  for (const name of readdirSync(dir).sort()) {
    if (!name.endsWith(".md")) continue;
    const file = join(dir, name);
    const text = readFileSync(file, "utf8");
    const next = migrateCaseFile(text);
    if (next === text) continue;
    writeFileSync(file, next);
    changed.push(file);
  }
  if (changed.length > 0) {
    execFileSync(
      "node_modules/.bin/prettier",
      ["--config", ".prettierrc", "--write", ...changed],
      { cwd: REPO_ROOT, stdio: "ignore" },
    );
  }
  console.log(`Migrated ${changed.length} case file(s).`);
}

if (import.meta.main) main();
