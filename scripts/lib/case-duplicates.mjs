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
  "a al co corp et ex in inc llc lp no of re rel state the".split(" "),
);

// "Harris" and "Harris County" are different parties.
const GOVERNMENT_WORDS = ["city", "county", "town"];

const REPORTERS = [
  "U\\. ?S\\.",
  "S\\. ?Ct\\.",
  "F\\. ?R\\. ?D\\.",
  "B\\. ?R\\.",
  "F\\. ?App['’]x",
  "F\\. ?Supp\\.(?: ?[23]d)?",
  "F\\. ?(?:[23]d|4th)?",
  "S\\. ?W\\. ?(?:[23]d)?",
  "WL",
].join("|");
const CITATION = new RegExp(`\\b(\\d+) (${REPORTERS}) ?(\\d+)`);

const DISTRICT_DOCKET =
  /^(?:(\d+|[a-z]+)[:-])?(\d\d)[ -]+(civ|cv|ca|cr|m)[ .-]+0*(\d+)/;
const CASE_TYPES = { civ: "cv", ca: "cv" };

const compact = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, "");
const isSubset = (short, long) => [...short].every((word) => long.has(word));

/** The volume, reporter, and page ("495 f3d 191"), or null if unreported. */
export function reportedCitation(citation) {
  const match = citation.match(CITATION);
  return match ? `${match[1]} ${compact(match[2])} ${match[3]}` : null;
}

/** The words that identify a party, with spelling differences removed. */
function partyWords(party) {
  const words = party
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\bu\. ?s\./g, "united states")
    .replace(/['’.]/g, "")
    .split(/[^a-z0-9]+/)
    .map((word) => ABBREVIATIONS[word] ?? word)
    .filter((word) => word && !IGNORED_WORDS.has(word));
  return new Set(words);
}

function sameParty(a, b) {
  const [short, long] = [a, b].toSorted((x, y) => x.size - y.size);
  return (
    short.size > 0 &&
    isSubset(short, long) &&
    GOVERNMENT_WORDS.every((word) => a.has(word) === b.has(word))
  );
}

function sameName(titleA, titleB) {
  const [a, b] = [titleA, titleB].map((title) =>
    title.split(/ vs?\.? /i).map(partyWords),
  );
  return (
    a.length === b.length &&
    a.every((party, index) => sameParty(party, b[index]))
  );
}

/** Each docket number on the page. Ignores the judge's initials and padding. */
function dockets(docketNumber) {
  return docketNumber
    .toLowerCase()
    .replace(/\bnos?\. ?/g, "")
    .split(/[,;&]| and /)
    .map((part) => part.trim())
    .filter((part) => /\d/.test(part))
    .map((part) => {
      const match = part.match(DISTRICT_DOCKET);
      if (!match) return { number: compact(part) };
      const [, division, year, type, number] = match;
      return {
        division,
        number: `${year}-${CASE_TYPES[type] ?? type}-${number}`,
      };
    });
}

// One division can be written as a number or as letters: "3:" and "EP-" are
// both El Paso. Only two numbers, or two sets of letters, can conflict.
function divisionsConflict(a, b) {
  if (!a || !b || a === b) return false;
  return /\d/.test(a) === /\d/.test(b);
}

function sameDocket(a, b) {
  // Supreme Court docket numbers repeat from one term to the next.
  if (a.court !== b.court || a.court === "U.S. Supreme Court") return false;
  return dockets(a.docketNumber).some((x) =>
    dockets(b.docketNumber).some(
      (y) =>
        x.number === y.number && !divisionsConflict(x.division, y.division),
    ),
  );
}

function sameCitation(a, b) {
  const citation = reportedCitation(a.citation);
  return citation !== null && citation === reportedCitation(b.citation);
}

/**
 * @param {{id: string, title: string, citation: string, court: string, docketNumber: string}[]} cases
 * @param {string[][]} separateRulings pairs of ids confirmed to be different rulings
 * @returns {string[]} one message for each pair that looks like the same ruling
 */
export function findDuplicateCases(cases, separateRulings = []) {
  const pairKey = (pair) => pair.toSorted().join();
  const allowed = new Set(separateRulings.map(pairKey));
  return cases.flatMap((a, index) =>
    cases.slice(index + 1).flatMap((b) => {
      if (allowed.has(pairKey([a.id, b.id]))) return [];
      const reasons = [
        sameCitation(a, b) && "citation",
        sameDocket(a, b) && "docket number",
        sameName(a.title, b.title) && "case name",
      ].filter(Boolean);
      return reasons.length
        ? [`${a.id} and ${b.id}: same ${reasons.join(", ")}`]
        : [];
    }),
  );
}
