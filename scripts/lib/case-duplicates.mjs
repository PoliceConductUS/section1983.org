// Finds case pages that describe the same ruling. A page's URL is its file
// name, so one case typed two ways gets two URLs.

const ABBREVIATIONS = {
  bd: "board",
  cnty: "county",
  comm: "commission",
  commrs: "commissioners",
  dep: "department",
  dept: "department",
  dist: "district",
  indep: "independent",
  ins: "insurance",
  litig: "litigation",
  sch: "school",
  servs: "services",
  soc: "social",
  tex: "texas",
};

const IGNORED_WORDS = new Set(
  "a al city co corp county department et ex in inc llc lp no of police re rel texas the town v".split(
    " ",
  ),
);

const compact = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

/** The volume, reporter, and page ("495 F.3d 191"), or null if unreported. */
export function reportedCitation(citation) {
  const match = citation.match(
    /\b(\d+) (U\.S\.|S\. ?Ct\.|F\. ?App['’]x|F\. ?Supp\.(?: ?[23]d)?|F\. ?(?:[23]d|4th)?|S\.W\. ?(?:[23]d)?|WL) (\d+)/,
  );
  return match ? `${match[1]} ${compact(match[2])} ${match[3]}` : null;
}

/** The words that identify the parties, with abbreviations spelled out. */
export function nameWords(title) {
  const words = title
    .toLowerCase()
    .replace(/['’.]/g, "")
    .split(/[^a-z0-9]+/)
    .map((word) => ABBREVIATIONS[word] ?? word)
    .filter((word) => word && !IGNORED_WORDS.has(word));
  return new Set(words);
}

function sameName(a, b) {
  const [short, long] = [nameWords(a), nameWords(b)].sort(
    (x, y) => x.size - y.size,
  );
  return short.size > 1 && [...short].every((word) => long.has(word));
}

function sameDocket(a, b) {
  // Supreme Court docket numbers repeat from one term to the next.
  return (
    a.court === b.court &&
    a.court !== "U.S. Supreme Court" &&
    compact(a.docketNumber) === compact(b.docketNumber)
  );
}

/**
 * @param {{id: string, title: string, citation: string, court: string, docketNumber: string}[]} cases
 * @param {string[][]} separateRulings pairs of ids confirmed to be different rulings
 * @returns {string[]} one message for each pair that looks like the same ruling
 */
export function findDuplicateCases(cases, separateRulings = []) {
  const allowed = new Set(
    separateRulings.map((pair) => pair.toSorted().join()),
  );
  const found = [];
  cases.forEach((a, index) => {
    for (const b of cases.slice(index + 1)) {
      if (allowed.has([a.id, b.id].toSorted().join())) continue;
      const citation = reportedCitation(a.citation);
      const reasons = [
        citation && citation === reportedCitation(b.citation) && "citation",
        sameDocket(a, b) && "docket number",
        sameName(a.title, b.title) && "case name",
      ].filter(Boolean);
      if (reasons.length) {
        found.push(`${a.id} and ${b.id}: same ${reasons.join(", ")}`);
      }
    }
  });
  return found;
}
