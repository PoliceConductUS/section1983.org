# Goldfish Annotated Review Report: Round 1

Status: resolved (auto accept: 32 fixes applied; [20] link escalated and not applied; [34] declined)

**Target:** `openspec/changes/improve-legal-authority-verification/design.md` (full file, lines 1-181)

**Reviewers:** design critic (DC), structural (ST), implementation readiness (IR), codebase details (CB). All four completed.

**Round result:** not clean. 7 Blocker and 22 Major findings are unsettled.

Each item merges duplicates raised by several reviewers. Raw IDs use the form `<reviewer>-1-<n>`, in each reviewer's report order.

## Prioritized Findings & AI Suggestions

### [1] Private Drive path committed in the design (DC-1-1, ST-1-1, IR-1-B1) - Severity: Blocker

- **Affected Scope:** [Lines 12-14](design.md#L12-L14) (Context)
- **Discrepancy Description:** Line 13 writes the full Drive path, which contains the owner's email address and the docket number of the owner's own case. Line 14 describes the folder's private contents. This breaks the non-goal on line 32 and the anti-goal on line 41.
- **Rationale:** The design breaks its own privacy rule before any code exists.
- _**AI Suggestion:**_ PROPOSE FIX
- _**Justification:**_ Valid. The path belongs only in the untracked `.env`.
- _**Proposed Edit:**_
  - Location: Context, lines 12-14.
  - Change: Replace the path with "a private research library on the owner's machine, located by the `AUTHORITIES_DIR` setting in the untracked `.env`". Describe its contents in general terms ("private working files"), with no case name or docket number.

### [2] _Chiaverini_ is not tagged `plaintiff-won` (CB-1-B1) - Severity: Blocker

- **Affected Scope:** [Line 9](design.md#L9) (Context, problem 3)
- **Discrepancy Description:** The design says `plaintiff-won` mixes remands such as _Barnes_ and _Chiaverini_. _Chiaverini_ carries no outcome tag. _Barnes_ does carry `plaintiff-won` (checked).
- **Rationale:** The example that motivates problem 3 is false.
- _**AI Suggestion:**_ PROPOSE FIX
- _**Justification:**_ Checked in `cases/chiaverini-v-city-of-napoleon.md`. 90 cases carry no outcome tag at all, which is a second problem worth stating.
- _**Proposed Edit:**_
  - Location: Line 9.
  - Change: Name only _Barnes v. Felix_ as the remand example. Add: "90 cases carry no outcome tag at all, including _Chiaverini_."

### [3] No decision date feeds search or structured data today (CB-1-B2, IR-1-N2) - Severity: Blocker

- **Affected Scope:** [Line 74](design.md#L74) (Decisions §1)
- **Discrepancy Description:** `search.json.ts` emits no date. The structured data in `Case.astro` has only `dateModified`. The real uses of `dateDecided` are:
  - the "Decided:" line (Case.astro:64-69, 113);
  - the hub sort and the date shown in hub lists (CaseHub.astro:49-51, 130).

  The design also does not define "latest".

- **Rationale:** A builder would wire the date to the wrong places.
- _**AI Suggestion:**_ PROPOSE FIX
- _**Justification:**_ Valid. Checked against the files.
- _**Proposed Edit:**_
  - Location: Line 74.
  - Change: "Latest" means the last element of `decisions[]`. The schema checks that `decisions[]` is sorted by `dateDecided`. The latest decision supplies:
    - the header's citation, court, docket number, "Decided:" date and holding box;
    - the date shown in hub lists and their newest-first sort;
    - the court used to assign the circuit hub;
    - the `holding` used in the meta description and in related-case descriptions.

### [4] The five promotion checks do not match SOURCE.yaml (DC-1-2, ST-1-6, IR-1-M1, CB-1-B3) - Severity: Blocker

- **Affected Scope:** [Lines 121-131](design.md#L121-L131) (Decisions §6)
- **Discrepancy Description:**
  - Folders state their scope as "identity, reporter citation, caption, readable PDF, and full-text Markdown". The design merges identity with caption and adds a "public URL resolves" check.
  - Only 126 folders carry a scope note at all.
  - 65 folders have no public URL, so the added check would block their promotion.
  - The Markdown check has no method.
  - The scope note also says that holdings and later treatment are not covered.
- **Rationale:** The criteria cite a source that does not say what the design claims.
- _**AI Suggestion:**_ PROPOSE FIX
- _**Justification:**_ Valid.
- _**Proposed Edit:**_
  - Location: §6.
  - Change: Define the scope in the design itself, using the folder's five items:
    1.  Identity: the opinion is the case and decision the slug names.
    2.  Reporter citation: confirmed against the opinion or an official reporter.
    3.  Caption: matches the opinion.
    4.  The PDF is readable.
    5.  The full-text Markdown matches the PDF: spot-check the first page, the last page, and 3 random pages for complete text.
  - A public URL is recorded when one is found, but it does not decide promotion.
  - State that promotion does not verify holdings, pinpoints, or later treatment.

### [5] Migration step 1 cannot pass the build (IR-1-B4, CB-1-B4) - Severity: Blocker

- **Affected Scope:** [Lines 67-69, 145, 160, 172](design.md#L67-L172)
- **Discrepancy Description:** `posture`, `weight` and `outcomes` are required in step 1. No tag gives a posture. 90 cases have no old outcome tag. No rule gives a draft weight.
- **Rationale:** Every phase must leave a buildable state.
- _**AI Suggestion:**_ PROPOSE FIX
- _**Justification:**_ Valid.
- _**Proposed Edit:**_
  - Location: §1 table, §7, Migration Plan.
  - Change: In step 1, `posture`, `outcomes`, `published` and `opinionUrl` are optional. The migration script fills them with fixed drafts:
    - **Outcomes from old tags:**
      - `qi-defeated` becomes `qi-denied`.
      - `qi-granted` stays `qi-granted`.
      - `case-dismissed` becomes `dismissed`.
      - `survived-mtd` becomes `survived-dismissal`.
      - `plaintiff-won` is left unmapped for review.
    - **`published`:** `false` when the citation contains "F. App'x" or "WL". `true` for "F.", "F.2d", "F.3d" and "F.4th".
    - **`posture`:** left empty.
  - The step-3 commit makes every field required once the review has filled them.

### [6] The file list is incomplete (IR-1-B2, CB-1-M1, ST-1-4, CB-1-N2, IR-1-N3) - Severity: Blocker

- **Affected Scope:** [Line 156](design.md#L156) (Decisions §8)
- **Discrepancy Description:** The list leaves out these files:
  - `src/pages/cases/[slug].astro`
  - `src/pages/index.astro`
  - `src/pages/statute-of-limitations/[state].astro`
  - `src/pages/articles/[...slug].astro`
  - `scripts/seo.test.mjs`
  - `tests/a11y/case-filters.spec.ts`
  - the article that links `plaintiff-won,pro-se`
  - `binding-precedent.md`
  - `package.json`
  - the new scripts

  It also has these problems:
  - It names the hub pages generically instead of by path.
  - It lists `check-courtlistener-links.mjs`, which regex-scans raw text and needs no change.
  - It treats `CaseHub.astro` as reading the collection, when it only takes props.

- **Rationale:** The standard requires an exact list of files to create, change and delete.
- _**AI Suggestion:**_ PROPOSE FIX
- _**Justification:**_ Valid. Checked against the files.
- _**Proposed Edit:**_
  - Location: §8.
  - Change: Replace it with a table of every path, each marked Create, Modify or Delete, with one line on what changes.

### [7] No test plan (IR-1-B3, CB-1 standard gap) - Severity: Blocker

- **Affected Scope:** Whole document.
- **Discrepancy Description:** The design names no test cases.
- **Rationale:** The standard requires test cases for the happy path and edge cases.
- _**AI Suggestion:**_ PROPOSE FIX
- _**Justification:**_ Valid.
- _**Proposed Edit:**_
  - Location: A new "Test Plan" section.
  - Change: Add tests for:
    - **Schema:** accepts a valid case. Rejects old fields, removed tags, empty `outcomes` and unsorted decisions.
    - **Selection:** picking the latest decision, and handling superseded decisions.
    - **Plaintiff Victories:** grouping and precedence.
    - **Titles:** `caseTitle` for the new outcomes and the QI split.
    - **Filters:** matching driven by query parameters, through the updated a11y spec.
    - **`authorities:check` on test folders:**
      - verified, candidate, and no folder;
      - a citation mismatch, an incomplete citation, and a slip citation;
      - `AUTHORITIES_DIR` missing;
      - an output path inside the repo, which must be refused.
    - **Build:** `npm run build` passes with `AUTHORITIES_DIR` unset.

### [8] No H1 title (ST-1-2) - Severity: Major

- **Affected Scope:** Line 1.
- **Discrepancy Description:** The document starts at H2.
- _**AI Suggestion:**_ PROPOSE FIX
- _**Justification:**_ The fix is cheap, and the OpenSpec template permits it.
- _**Proposed Edit:**_ Add `# Design: Improve legal authority verification` as the first line.

### [9] Risks leave out privacy and scale (ST-1-3) - Severity: Major

- **Affected Scope:** [Lines 158-166](design.md#L158-L166)
- **Discrepancy Description:** The risks list has no data-leak risk and no rate or scale limits.
- _**AI Suggestion:**_ PROPOSE FIX
- _**Proposed Edit:**_
  - Add a privacy risk: the report could leak private data. Mitigation: `--out` refuses paths inside the repo, and the report prints only the slug, the status and the public citation.
  - Add a CourtListener rate-limit risk for research and link checks. Mitigation: about 1 request per second, and cache the results.

### [10] State hubs still say "binding precedent" (ST-1-5) - Severity: Major

- **Affected Scope:** [Line 98](design.md#L98)
- **Discrepancy Description:** `src/pages/cases/state/[state].astro:48` repeats the claim.
- _**AI Suggestion:**_ PROPOSE FIX
- _**Proposed Edit:**_ Change that sentence too: "A case is tagged to a state when it arose there, or when it comes from the federal circuit that covers that state."

### [11] Report used before it is built, wrong cross-reference, wrong step order (ST-1-7, DC-1-12, IR-1-M3, IR-1-N4) - Severity: Major

- **Affected Scope:** [Lines 133, 147-150, 168-177](design.md#L133-L177)
- **Discrepancy Description:**
  - The step-2 review relies on the report, but no step builds it.
  - A cross-reference says "section 6" but means 6a.
  - No step covers fixing wrong folders or creating new ones.
  - The design does not say whether a corrected folder may then be used.
- _**AI Suggestion:**_ PROPOSE FIX
- _**Proposed Edit:**_
  - Reorder the migration steps:
    - Step 0: build `authorities:check`.
    - Step 1: cut over the schema and the code that reads it.
    - Step 2: fix the library: wrong folders first, then new folders, then promotions.
    - Step 3: review the cases in batches, using only folders the report shows as matching.
    - Step 4: make the fields required.
  - Fix the cross-reference.
  - State that a corrected folder can be used once the report shows it as matching.

### [12] Library writes have no backup and no real rollback (DC-1-3) - Severity: Major

- **Affected Scope:** [Lines 138, 165, 177](design.md#L138-L177)
- **Discrepancy Description:**
  - The design says files are "never deleted", but they are replaced in place.
  - A git revert cannot undo writes to Drive.
  - A moved folder keeps a stale `metadata.name` and stale absolute paths.
- _**AI Suggestion:**_ PROPOSE FIX
- _**Proposed Edit:**_
  - Before any write, copy the folder to `$AUTHORITIES_DIR/../.section1983-backups/<date>/<slug>/`.
  - Never overwrite in place. The displaced authority always moves to a distinct slug.
  - When a folder moves, rewrite `metadata.name` and every absolute path field.
  - Rollback means restoring the backed-up folders.

### [13] New or rewritten SOURCE.yaml content and its validation are undefined (DC-1-4, IR-1-M2, CB-1-M12, IR-1-N6) - Severity: Major

- **Affected Scope:** [Lines 138-141](design.md#L138-L141)
- **Discrepancy Description:** "Same layout" leaves these undefined:
  - the labels and `binding`;
  - `citedIn`, `researchUse`, `caseRecord` and `documents[]`;
  - the absolute paths;
  - the format of notes;
  - the tool that converts PDF to Markdown.

  Nothing validates what gets written.

- _**AI Suggestion:**_ PROPOSE FIX
- _**Proposed Edit:**_
  - **Required keys:** `apiVersion`, `kind`, `metadata.name`, `metadata.title`, `metadata.labels.category: cases`, `metadata.labels.tier`, `metadata.labels.court` and `metadata.labels.jurisdiction`.
  - **`labels.court`:** uses a normalized set of values (`supreme-court`, `ca5`, and so on).
  - **`spec.binding`:** keeps the library's existing meaning. It is true only for the Supreme Court and for published Fifth Circuit decisions.
  - **Also required:** `spec.citation`, `spec.source.storage.uri`, `artifact.canonical` with its sha256, and the Markdown representation with its sha256.
  - **Omitted for new folders:** `researchUse`, `caseRecord` and `documents[]`.
  - **Notes:** go in `spec.notes[]` in this format: `"section1983 <YYYY-MM-DD>: <action>; checks: identity, citation, caption, pdf, markdown"`.
  - **Conversion:** `pdftotext -layout`.
  - **Validation:** `authorities:check` re-reads every folder it wrote and recomputes the hashes.

### [14] URL mismatches will be noise (DC-1-5, IR-1-M11) - Severity: Major

- **Affected Scope:** [Line 115](design.md#L115)
- **Discrepancy Description:** The library often uses a different host for the same opinion, for example `tile.loc.gov`.
- _**AI Suggestion:**_ PROPOSE FIX
- _**Proposed Edit:**_ Decide a mismatch by citation identity only. List URL differences for information ("different host"), not as mismatches.

### [15] Citation normalization is undefined for slip, WL and docket-only citations (DC-1-6, IR-1-M11, CB-1-M11) - Severity: Major

- **Affected Scope:** [Lines 115-117](design.md#L115-L117)
- **Discrepancy Description:** The design gives no comparison key for these citation forms. It also ignores the existing `reportedCitation()` function.
- _**AI Suggestion:**_ PROPOSE FIX
- _**Proposed Edit:**_
  - Reuse `reportedCitation()` from `scripts/lib/case-duplicates.mjs` and its existing slip-citation patterns.
  - For any other citation, compare on the normalized docket number plus the year.

### [16] Plaintiff Victories precedence and later reversals (DC-1-7, IR-1-M6, CB-1-M6) - Severity: Major

- **Affected Scope:** [Lines 68, 82-92](design.md#L68-L92)
- **Discrepancy Description:** A win that was later reversed still counts, and "furthest" has no defined order.
- _**AI Suggestion:**_ PROPOSE FIX
- _**Proposed Edit:**_
  - A decision is superseded when a later decision in the same case reverses or vacates it.
  - Superseded decisions still show on the case page. They do not count for hubs, filters or titles.
  - Precedence: final wins, then appeals won, then motions survived.

### [17] The pro se "win rate" invitation stays (DC-1-8, CB-1-M1) - Severity: Major

- **Affected Scope:** [Line 92](design.md#L92)
- **Discrepancy Description:** `/cases/` and the article "You Will Probably Lose" both say the `plaintiff-won,pro-se` filter returns nothing. That stops being true, and both still invite readers to infer a win rate.
- _**AI Suggestion:**_ PROPOSE FIX
- _**Proposed Edit:**_ Remove the invitation in both places. Replace it with a link to the Plaintiff Victories hub that makes no claim about rates.

### [18] `weight` duplicates `court`, and the pre-1996 Fifth Circuit rule (DC-1-9) - Severity: Major

- **Affected Scope:** [Lines 69, 96](design.md#L69-L96)
- **Discrepancy Description:**
  - Nothing cross-checks `weight` against `court`.
  - Unpublished Fifth Circuit opinions issued before 1996 are precedential.
  - `state-court` lumps state high courts and intermediate courts together.
- _**AI Suggestion:**_ PROPOSE FIX
- _**Proposed Edit:**_
  - Drop `weight`.
  - Get the court level from `court`, through a new `src/lib/courts.ts` map of all 26 distinct court strings. Each entry gives the level, a short name and the circuit.
  - Store `published: boolean`, for circuit decisions only.
  - For an unpublished Fifth Circuit decision issued before January 1, 1996, add "(precedential before 1996)" to its label.
  - Split state courts into two levels: state high court and state intermediate court.

### [19] No rule for a decision with no public opinion (DC-1-10) - Severity: Major

- **Affected Scope:** [Lines 71, 162, 173](design.md#L71-L173)
- _**AI Suggestion:**_ PROPOSE FIX
- _**Proposed Edit:**_
  - Add `sourceKind: opinion | docket-entry`.
  - When no opinion text is public, `opinionUrl` may point to the CourtListener RECAP docket entry. The link then reads "Read the docket entry".
  - A decision with neither cannot be added.

### [20] No alternatives for the riskier choices, and owner decisions unlinked (DC-1-11, ST-1-9) - Severity: Major

- **Affected Scope:** [Lines 43-51, 135](design.md#L43-L135)
- **Discrepancy Description:** No alternatives with trade-offs are given for:
  - making the agent's classification final;
  - writing to the library directly;
  - storing weight versus deriving it;
  - how the Plaintiff Victories hub groups cases.

  Owner decisions are attributed without a link.

- _**AI Suggestion:**_ PROPOSE FIX for the alternatives. ESCALATE for the link.
- _**Justification:**_ The alternatives help a human reader. The owner made these decisions in this design session, and no issue or PR exists to link. That fact is outside every file a reviewer could read.
- _**Proposed Edit:**_
  - Add a short "Other decisions considered" list, giving the rejected option and its trade-off for each.
  - Attribute these decisions as "decided by the owner in the design session, 2026-12-20".

### [21] The `/cases/` filter mechanics are undefined (IR-1-M4, CB-1-M4, DC-1-14, CB-1-N1) - Severity: Major

- **Affected Scope:** [Lines 88, 97](design.md#L88-L97)
- _**AI Suggestion:**_ PROPOSE FIX
- _**Proposed Edit:**_
  - **Card data:** each case card gets `data-outcomes` and `data-court-levels`, built from decisions that are not superseded.
  - **URL:** new query parameters `outcome=` and `level=` sit alongside `tags=`.
  - **Matching:** within the outcome group or the level group, a case matches any selected value. Across groups, a case must match all of them.
  - **Counts:** come from the same data.
  - **Legal issues group:** `qualified-immunity`, `summary-judgment`, `malicious-prosecution`, `punitive-damages` and `attorneys-fees` move into it.
  - **Help text:** list the exact new wording.
  - **a11y spec:** use `?tags=texas&outcome=qi-denied`.

### [22] Data shape for hubs and related content (IR-1-M5, CB-1-M2, CB-1-M3) - Severity: Major

- **Affected Scope:** [Line 90](design.md#L90)
- _**AI Suggestion:**_ PROPOSE FIX
- _**Proposed Edit:**_
  - `HubCase` gains `outcomes: string[]`, taken from decisions that are not superseded.
  - `TopicMeta` gains an optional `outcomes?: string[]`. A case joins a hub when its tags or its outcomes match.
  - Key `CASE_TAG_TO_TERMS` and `CASE_TAG_TO_ARTICLE_TAGS` by the new outcome values. `[slug].astro` looks them up with the case's tags plus its outcomes.

### [23] Layout for the grouped hub (IR-1-M6, CB-1-M6) - Severity: Major

- **Affected Scope:** [Line 92](design.md#L92)
- _**AI Suggestion:**_ PROPOSE FIX
- _**Proposed Edit:**_
  - `CaseHub.astro` gains an optional `groups` prop: `{ heading, intro, cases }[]`.
  - Each group is sorted newest first.
  - Spell out the three headings, their intro sentences and the hub intro.

### [24] No `affirmed-for-plaintiff` outcome (IR-1-M7) - Severity: Major

- **Affected Scope:** [Lines 80-86](design.md#L80-L86)
- _**AI Suggestion:**_ PROPOSE FIX
- _**Proposed Edit:**_ Add `affirmed-for-plaintiff` to the "Appeals won" group.

### [25] Display labels and data shapes (IR-1-M8, CB-1-M7, CB-1-M9, DC-1-17) - Severity: Major

- **Affected Scope:** [Lines 67, 72, 96](design.md#L67-L96)
- _**AI Suggestion:**_ PROPOSE FIX
- _**Proposed Edit:**_
  - Define `laterTreatment` as `{ note: string, case?: slug }`, and check the slug against the case collection.
  - Add label tables for posture, outcome and court level.
  - Take short court names from `src/lib/courts.ts`.
  - Add `screening` and `report-and-recommendation` to `posture`.

### [26] Page layout for a case with one decision (IR-1-M9, CB-1-M7) - Severity: Major

- **Affected Scope:** [Line 104](design.md#L104)
- _**AI Suggestion:**_ PROPOSE FIX
- _**Proposed Edit:**_
  - Every case shows a "Decision" or "Decisions" block, even with only one decision.
  - The block shows the court-level label, outcomes, posture, any `laterTreatment` note and the opinion link, and it sits above the body.
  - The header keeps the docket number and the holding box, taken from the latest decision.

### [27] Rules for code that reads a case with several decisions (IR-1-M10, CB-1-M5, CB-1-M11) - Severity: Major

- **Affected Scope:** [Line 156](design.md#L156)
- _**AI Suggestion:**_ PROPOSE FIX
- _**Proposed Edit:**_
  - **Titles:** `caseTitle(title, citation, court, outcomes)` uses the outcomes of decisions that are not superseded, in label-priority order. "QI Split" applies when that set has both `qi-denied` and `qi-granted`.
  - **Duplicate check:** compares every decision's citation and docket number.
  - **Search:** keywords include every decision's citation and docket number.

### [28] "The schema rejects them" is false with a plain `z.object` (CB-1-M8, ST-1-12) - Severity: Major

- **Affected Scope:** [Line 152](design.md#L152)
- _**AI Suggestion:**_ PROPOSE FIX
- _**Proposed Edit:**_
  - Make the case schema `.strict()`.
  - Add a refinement to `tags` that rejects the five removed outcome tags.

### [29] Dependencies, `.env` loading and script interfaces unspecified (IR-1-M11, CB-1-M10) - Severity: Major

- **Affected Scope:** [Lines 108, 145](design.md#L108-L145)
- _**AI Suggestion:**_ PROPOSE FIX
- _**Justification:**_ Checked: `yaml` 2.9.1 is present only because another package depends on it.
- _**Proposed Edit:**_
  - Add `yaml` as a devDependency.
  - Run the report with `node --env-file-if-exists=.env scripts/authorities-check.mjs [--out <path>]`. It refuses an `--out` path inside the repo.
  - Exit codes: 0 means no mismatches, 1 means findings, 2 means a configuration error.
  - The migration script is `scripts/migrate-case-decisions.mjs`. It is committed in step 1 and deleted in the step 4 commit.

### [30] Per-decision holdings and citation fixes conflict with the summary non-goal (DC-1-16) - Severity: Nit

- **Affected Scope:** [Lines 34, 149-150, 160](design.md#L34-L160)
- _**AI Suggestion:**_ PROPOSE FIX
- _**Proposed Edit:**_
  - Narrow the non-goal. Writing the holding for each new decision entry, and correcting wrong citations, are in scope. A general accuracy review of the narrative text is not.
  - Count this work in the review-effort risk.

### [31] The table marks `opinionUrl` required while the migration keeps it optional (ST-1-10, DC-1-13, IR-1-N1) - Severity: Nit

- _**AI Suggestion:**_ PROPOSE FIX
- _**Proposed Edit:**_ Mark the field in the table as "yes (from migration step 4)".

### [32] "6a" numbering, uneven reasons for builder's calls, commit wording (ST-1-8, ST-1-11, ST-1-12) - Severity: Nit

- _**AI Suggestion:**_ PROPOSE FIX
- _**Proposed Edit:**_
  - Renumber the sections.
  - Give a reason for each builder's call.
  - Replace "Each step lands as its own commit" with "every commit leaves a passing build".

### [33] New opinion hosts and lychee (IR-1-N5) - Severity: Nit

- _**AI Suggestion:**_ PROPOSE FIX
- _**Proposed Edit:**_ State that `links:validate` checks the new hosts. A host that blocks CI goes into `lychee.ci.toml`, following the existing pattern.

### [34] "Outcomes are free tags" leaves out that `qualified-immunity` is treated as an outcome (CB-1-N1) - Severity: Nit

- _**AI Suggestion:**_ DECLINE
- _**Justification:**_ The fix in [21] covers it by moving `qualified-immunity` to the Legal issues group.
