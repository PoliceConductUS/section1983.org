# Goldfish review report: loop 2, round 10

Document: `design.md`, with `implementation-notes.md`. Reviewers: design critic, structural, implementation readiness, codebase details, zoom-out, comprehension, style.

**Result: not clean.** No Blocker.

| Reviewer         | Major |
| ---------------- | ----- |
| Structural       | 0     |
| Zoom-out         | 0     |
| Style            | 0     |
| Comprehension    | 1     |
| Codebase details | 1     |
| Readiness        | 2     |
| Design critic    | 4     |

## Resolutions

- **Cross-page `decision` check assigned to the per-file schema (comprehension, readiness, and codebase details as Major; zoom-out and design critic as Minor).** The check moved to the content test in `scripts/case-decisions.test.mjs`, for every kind, and is named in Decision 1 and in the File Changes row.
- **`SEPARATE_RULINGS` scope (readiness and design critic).** Entries are now decision pairs, `["<slugA>#<idA>", "<slugB>#<idB>"]`. A listed pair exempts that decision pair from the docket comparison and the two pages from the case-name comparison. The citation comparison still runs. The duplicate input gains `id`. The test now checks both that the real pair passes and that a copied ruling is still reported.
- **Treatment by other cases (design critic).** A treatment search is defined in Decision 8:
  - a CourtListener `cites:` query with treatment terms;
  - at most 20 hits read per decision;
  - the hit count logged as `treatment-search=<hits>/<read>`.

  A new Risks entry says the search is best-effort, not a citator, and the cost estimate now counts the reading of treating opinions.

- **Trial-level outcomes (design critic).** Decision 2 gains a trial-court table for qualified immunity and screening, and appellate rows now add together, with a worked example. Tests added.
- **Mirror onto affirmed rulings (design critic).** A Mirror pass runs after every decision in a case is settled and logs `mirrored-from=<id>`. Decision 8 has an explicit per-case **Order**, and step 3 follows it.

## Minors applied

- **Who sets `decision`:** the reviewer sets `laterTreatment.decision` alone after the readings, and it is not compared.
- **Ids:** an id rule for `unconfirmed` decisions; the first review renames every `decision-1`, and ids never change after that.
- **Terms:** "Reviewer" and "agent" are defined at the start of Decisions, along with the "Decision N, X" reference form.
- **Imports:** `STATE_LABELS` added to the schema's import list.
- **Report:**
  - Slip citation is flagged only when the citation is not reported;
  - `--fields` masking has a precedence order, with fixtures for userinfo and for a personal-storage URI with a query string;
  - "credentialed" is defined;
  - the repository root is found from the script's own location, so the `git` failure exit and its test are gone;
  - 20 read timeouts is no longer listed as a configuration error;
  - counts are sorted in code-point order;
  - test readers are inline argv prefixes.
- **Privacy check:** "next to it" now means immediately before or after; hooks print a clear error when `node` is missing.
- **Copy:**
  - full dismissed-hub intro and QI-denied description;
  - "described enough facts to go forward";
  - "U.S. Supreme Court" in the meta description;
  - the glossary lead-in is limited to federal court;
  - court labels start with the court level;
  - the state hub says "made the ruling the case page is about".
- **Wording:**
  - the Goals and the privacy Non-Goal no longer overclaim;
  - the "even if" clause is on the right branch of the Superseded marker rule;
  - the No source comma splice is fixed;
  - "deciding reading" is used throughout;
  - the 403 claim is dropped;
  - the model ids in the log are named;
  - the `Case.astro` and `[slug].astro` roles are clear;
  - the outcome-chip container condition is stated;
  - the `[slug].astro` circuit is noted as coming through `hubCaseFromEntry`;
  - the notes' broken sentence is fixed.

## Declined

- **H4 headings for Decision 1's labeled parts (structural):** the parts are cited by bold label, and the new "Decision N, X" convention covers it.
- **Labels on every Decision 8 bullet; sorting File Changes by step (structural):** the cost to readability is low, and reordering is churn.
- **Move hub copy and report mechanics to the notes (zoom-out):** declined again; the copy is decided here.
- **Step-5 placement of the Fifth Circuit a11y assertion (zoom-out):** the batch rule is concrete enough.
- **Split dense paragraphs; date the library counts (style):** deferred to the OpenSpec specs.
