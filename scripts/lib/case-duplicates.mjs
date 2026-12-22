// Finds case pages that describe the same ruling. A page's URL is its file
// name, so one case typed two ways gets two URLs.

const ABBREVIATIONS = {
  auth: "authority",
  bd: "board",
  cnty: "county",
  comm: "commission",
  ctr: "center",
  commrs: "commissioners",
  dep: "department",
  dept: "department",
  dist: "district",
  hosp: "hospital",
  indep: "independent",
  ins: "insurance",
  litig: "litigation",
  pub: "public",
  sch: "school",
  servs: "services",
  soc: "social",
  tex: "texas",
  univ: "university",
};

const IGNORED_WORDS = new Set(
  "a al co corp et ex in inc llc lp no of re rel state the".split(" "),
);

// "Harris" and "Harris County" are different parties. So are "Texas" and
// "Texas Department of Public Safety".
const ENTITY_WORDS =
  "authority board city commission county department district hospital parish school town university village".split(
    " ",
  );

// Volume, reporter, page: "495 F.3d 191". A docket such as "14 Civ. 9148" has
// the same shape.
const CITATION = /\b(\d+) (?!Civ|Cr)([A-Z][A-Za-z0-9.'’ ]*?) ?(\d+)\b/;

// "3:11-cv-887", "3:2011-cv-887", "SA-06-CA-760", "14 Civ. 9148"
const DISTRICT_DOCKET =
  /^(?:(\d+|[a-z]+)[:-])?(?:19|20)?(\d\d)[ -]+(civ|cv|ca|cr|m)[ .-]+0*(\d+)/;
// "H-03-1642", "3:94-1815-17": older dockets that leave out the case type
const UNTYPED_DOCKET = /^(?:(\d+):|([a-z]+)-)(\d\d)-0*(\d+)/;
const CASE_TYPES = { civ: "cv", ca: "cv" };

const compact = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, "");
const isSubset = (short, long) => [...short].every((word) => long.has(word));

/** The volume, reporter, and page ("495 f3d 191"), or null if unreported. */
export function reportedCitation(citation) {
  const match = citation.match(CITATION);
  if (!match) return null;
  const reporter = compact(match[2]).replace(/^fed/, "f");
  return `${match[1]} ${reporter} ${match[3]}`;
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
    ENTITY_WORDS.every((word) => a.has(word) === b.has(word))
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

/** A citation that names a docket or a blank U.S. Reports page, not a reporter. */
export function isSlipCitation(citation) {
  return /^No\. |U\.S\. ___/.test(citation);
}

/** Each docket number on the page. Ignores the judge's initials and padding. */
export function dockets(docketNumber) {
  return docketNumber
    .toLowerCase()
    .replace(/\b(?:civil action|civ\. ?a\.|case|nos?\.) ?/g, "")
    .split(/[,;&/]| and | consolidated with /)
    .map((part) => part.trim())
    .filter((part) => /\d/.test(part))
    .map((part) => {
      const typed = part.match(DISTRICT_DOCKET);
      if (typed) {
        const [, division, year, type, number] = typed;
        return {
          division,
          type: CASE_TYPES[type] ?? type,
          number: `${year}-${number}`,
        };
      }
      const untyped = part.match(UNTYPED_DOCKET);
      if (untyped) {
        const [, digits, letters, year, number] = untyped;
        return { division: digits ?? letters, number: `${year}-${number}` };
      }
      return { number: compact(part) };
    });
}

// One division can be written as a number or as letters: "3:" and "EP-" are
// both El Paso. Only two numbers, or two sets of letters, can conflict.
function divisionsConflict(a, b) {
  if (!a || !b || a === b) return false;
  return /\d/.test(a) === /\d/.test(b);
}

/** True when two parsed docket parts name the same docket. */
export function samePart(x, y) {
  return (
    x.number === y.number &&
    (!x.type || !y.type || x.type === y.type) &&
    !divisionsConflict(x.division, y.division)
  );
}

function sameDocket(a, b) {
  // Supreme Court docket numbers repeat from one term to the next.
  if (a.court !== b.court || a.court === "U.S. Supreme Court") return false;
  return dockets(a.docketNumber).some((x) =>
    dockets(b.docketNumber).some((y) => samePart(x, y)),
  );
}

function sameCitation(a, b) {
  const citation = reportedCitation(a.citation);
  return citation !== null && citation === reportedCitation(b.citation);
}

/**
 * @param {{id: string, title: string, decisions: {id: string, citation: string, court: string, docketNumber: string}[]}[]} cases
 * @param {[string, string][]} separateRulings pairs of "<slug>#<decision id>"
 *   confirmed to be different rulings; a pair exempts its two decisions'
 *   docket comparison and its two pages' case-name comparison
 * @returns {string[]} one message for each page pair that looks like the same ruling
 */
export function findDuplicateCases(cases, separateRulings = []) {
  const pairKey = (pair) => pair.toSorted().join();
  const allowed = new Set(separateRulings.map(pairKey));
  const exemptPages = new Set(
    separateRulings.map((pair) =>
      pairKey(pair.map((ref) => ref.split("#")[0])),
    ),
  );
  return cases.flatMap((a, index) =>
    cases.slice(index + 1).flatMap((b) => {
      const pairs = a.decisions.flatMap((x) => b.decisions.map((y) => [x, y]));
      const reasons = [
        pairs.some(([x, y]) => sameCitation(x, y)) && "citation",
        pairs.some(
          ([x, y]) =>
            !allowed.has(pairKey([`${a.id}#${x.id}`, `${b.id}#${y.id}`])) &&
            sameDocket(x, y),
        ) && "docket number",
        !exemptPages.has(pairKey([a.id, b.id])) &&
          sameName(a.title, b.title) &&
          "case name",
      ].filter(Boolean);
      return reasons.length
        ? [`${a.id} and ${b.id}: same ${reasons.join(", ")}`]
        : [];
    }),
  );
}
