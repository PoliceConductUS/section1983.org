const SITE_NAME = "section1983.org";
const MAX_TITLE_LENGTH = 60;
const MAX_DESCRIPTION_LENGTH = 155;

/**
 * Normalize a page title for the <title> tag and social cards.
 * Searchers type "section 1983", not "§ 1983", so the title tag uses the
 * spelled-out form even when the on-page H1 keeps the section symbol.
 */
export function seoTitle(title: string): string {
  return title
    .replace(/§\s?1983/g, "Section 1983")
    .replace(/§\s?(\d)/g, "Section $1")
    .replace(/\s+/g, " ")
    .trim();
}

/** Add the site name only when the whole title still fits in a search result. */
export function fullTitle(title: string): string {
  const normalized = seoTitle(title);
  if (normalized.toLowerCase().endsWith(SITE_NAME)) return normalized;
  const withSiteName = `${normalized} | ${SITE_NAME}`;
  return withSiteName.length <= MAX_TITLE_LENGTH ? withSiteName : normalized;
}

/**
 * Add "in a Section 1983 Case" to short, context-free titles such as
 * "Venue" or "Tolling" so the title tag carries the site's core keyword.
 */
export function contextualTitle(title: string, suffix: string): string {
  if (/1983/.test(title)) return title;
  if (title.length > 40) return title;
  return `${title} ${suffix}`;
}

/**
 * Shorten a meta description only where a sentence ends. Cutting inside a
 * sentence can reverse a holding ("officers were entitled to immunity on the
 * arrest, but not on the force"), so text with no early sentence break is
 * published whole.
 */
export function metaDescription(
  text: string | undefined,
  maxLength = MAX_DESCRIPTION_LENGTH,
): string | undefined {
  if (!text) return text;
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;

  // Five letters before the period skips "v.", "Dep't.", and "Supp.".
  const sentenceEnds = [
    ...normalized.matchAll(/\p{L}{5}[.?!]["'”’)]*(?=\s+[\p{Lu}"“])/gu),
  ]
    .map((match) => match.index + match[0].length)
    .filter((end) => end >= 70 && end <= maxLength);
  const end = sentenceEnds.at(-1);
  return end ? normalized.slice(0, end) : normalized;
}

const CASE_TOPIC_LABELS: [string, string][] = [
  ["excessive-force", "Excessive Force"],
  ["beaten-by-police", "Excessive Force"],
  ["police-shooting", "Police Shooting"],
  ["killed-by-police", "Deadly Force"],
  ["tased", "Taser Use"],
  ["wrongful-arrest", "False Arrest"],
  ["malicious-prosecution", "Malicious Prosecution"],
  ["arrested-for-speech", "Retaliatory Arrest"],
  ["arrested-for-filming", "Right to Record"],
  ["retaliation", "First Amendment Retaliation"],
  ["first-amendment-retaliation", "First Amendment Retaliation"],
  ["searched-illegally", "Unlawful Search"],
  ["traffic-stop", "Traffic Stop"],
  ["stopped-for-no-reason", "Terry Stop"],
  ["probable-cause", "Probable Cause"],
  ["reasonable-suspicion", "Reasonable Suspicion"],
  ["suing-the-city", "Monell Liability"],
  ["monell-liability", "Monell Liability"],
  ["how-to-plead", "Pleading Standards"],
  ["ignored-medical-needs", "Medical Neglect"],
  ["jail-conditions", "Jail Conditions"],
  ["prisoner-case", "Prisoner Rights"],
  ["school-case", "Student Rights"],
  ["due-process", "Due Process"],
  ["conspiracy", "Conspiracy"],
  ["failure-to-intervene", "Failure to Intervene"],
  ["brady-violation", "Brady Violation"],
  ["lied-to-get-warrant", "Warrant Fraud"],
  ["sovereign-immunity", "Sovereign Immunity"],
  ["absolute-immunity", "Absolute Immunity"],
  ["heck-v-humphrey", "Heck Bar"],
  ["heck-bar", "Heck Bar"],
  ["attorneys-fees", "Attorney's Fees"],
  ["punitive-damages", "Punitive Damages"],
];

const CASE_OUTCOME_LABELS: [string, string][] = [
  ["qi-defeated", "QI Denied"],
  ["qi-granted", "QI Granted"],
  ["plaintiff-won", "Plaintiff Won"],
  ["survived-mtd", "Survived Dismissal"],
  ["case-dismissed", "Dismissed"],
  ["qualified-immunity", "Qualified Immunity"],
];

function courtLabel(citation: string, court: string): string | undefined {
  // The court's parenthetical ends in a year, unlike "(en banc)".
  const match = [...citation.matchAll(/\(([^()]*\d{4})\)/g)].at(-1);
  const parenthetical = match?.[1].trim();
  if (!parenthetical) return undefined;
  if (/^\d{4}$/.test(parenthetical) && /supreme/i.test(court)) {
    return `U.S. ${parenthetical}`;
  }
  return parenthetical.replace(/\s+/g, " ");
}

/**
 * Build a case-page title such as
 * "Adams v. Metiva (6th Cir. 1994): Excessive Force, QI Denied".
 * Topics are appended only while the title stays within the snippet budget.
 */
export function caseTitle(
  name: string,
  citation: string,
  court: string,
  tags: string[] | undefined,
  maxLength = 60,
): string {
  const label = courtLabel(citation, court);
  let base = label ? `${name} (${label})` : name;

  const tagSet = new Set(tags ?? []);
  const labels: string[] = [];
  const topic = CASE_TOPIC_LABELS.find(([tag]) => tagSet.has(tag));
  if (topic) labels.push(topic[1]);
  if (tagSet.has("qi-defeated") && tagSet.has("qi-granted")) {
    labels.push("QI Split");
  } else {
    const outcome = CASE_OUTCOME_LABELS.find(([tag]) => tagSet.has(tag));
    if (outcome && outcome[1] !== topic?.[1]) labels.push(outcome[1]);
  }

  const chosen: string[] = [];
  for (const candidate of labels) {
    const attempt = `${base}: ${[...chosen, candidate].join(", ")}`;
    if (attempt.length <= maxLength) chosen.push(candidate);
  }

  if (chosen.length === 0 && labels.length > 0 && base.length < maxLength - 8) {
    // Always try to carry at least one topic, even if it runs a little long.
    chosen.push(labels[0]);
  }

  return chosen.length > 0 ? `${base}: ${chosen.join(", ")}` : base;
}
