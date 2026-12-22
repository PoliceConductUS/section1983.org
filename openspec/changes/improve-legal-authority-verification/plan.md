# Improve Legal Authority Verification Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace each case page's single decision with a `decisions[]` list whose in-force outcomes, court levels, and source links drive every case page, hub, filter, title, and search entry, and add a local read-only library lookup and a privacy check.

**Architecture:** Pure, plain-object helpers in `src/lib/` (`courts.ts`, `personal-storage.ts`, `case-schema.ts`, `case-decisions.ts`) hold every rule; Astro pages and layouts only render what the helpers return. Two standalone Node scripts (`scripts/authorities-check.mjs`, `scripts/privacy-check.mjs`) use Node built-ins plus `yaml`; the Astro build does not import them, and they do not run during it. Review work after the code lands is a documented agent procedure, logged in `docs/case-review-log.md`.

**Tech Stack:** Astro 7, Zod from `astro/zod`, TypeScript with erasable syntax only, Node 26 `node:test`, `yaml` 2.9.1, Playwright a11y tests.

**Spec:** `openspec/changes/improve-legal-authority-verification/design.md` (governs), `implementation-notes.md` (fuller rules), and `specs/*/spec.md`. Each task names the design decision and notes section it implements; read both before starting it. Where this plan and the notes or design disagree, the design governs, then the notes; commands, signatures, and test lists cite the notes instead of restating them.

## Global Constraints

- Work on branch `correct-legal-guidance` in its own folder; after every commit follow the design's "Syncing the parent branch" procedure, ending in `git town sync`. Never rebase. Squash-merge only.
- No backward compatibility: remove `courtlistener`, the five old outcome tags, and the old top-level decision fields outright. No redirects or aliases.
- New `src/lib` modules use erasable TypeScript only (no `enum`, `namespace`, parameter properties). `case-decisions.ts` imports `case-schema.ts` with `import type` only.
- Helpers take plain objects; `dateDecided` may be a `Date` or a `YYYY-MM-DD` string; compare as `YYYY-MM-DD` strings.
- `yaml` devDependency pinned to exactly `"2.9.1"`.
- Never write, print, or commit the library location, the home folder, the cloud-sync folder prefix, the CourtListener token, or any `SOURCE.yaml` content other than a public citation, docket number, or public `storage.uri` used as `opinionUrl`. Fixtures are synthetic.
- Never open a file under `AUTHORITIES_DIR` except through `scripts/lib/read-source.mjs` (code) or `npm run authorities:check -- --fields` (agents).
- Reader copy is exact as quoted in `design.md` and `implementation-notes.md` (design governs on conflict); review it against `README-STYLE.md` before each commit that changes it.
- Every commit leaves `npm run validate`, `npm run lint`, and `npm run build` passing.
- Contact URL: `https://policeconduct.org/about/contact/`.
- Relative imports between new `src/lib` modules use the `.ts` extension, as `src/lib/case-hub-index.ts` does.
- "Step N" without a task name means Migration Plan step N in `design.md`.
- Commits: Tasks 1–4 each commit modules nothing imports yet (Migration Plan step 1 allows this). Tasks 5, 6, and 7 land together as the one cutover commit in Task 6, because the cutover changes callers' shapes and removes the tags the existing a11y spec uses.
- A `.env` already exists in the checkout and holds the Sentry values `astro.config.mjs` requires. Never read it. Build independence from the library is proven by CI, which builds with no `.env` and placeholder Sentry values (`.github/workflows/validate.yml`).

## Review Focus

1. **A case whose only decision is unconfirmed** (no outcomes, no posture): hub index, title, search, filter, and grouping must treat it as having no outcomes without throwing. Test in Task 3 (`groupPlaintiffRulings` and `caseInForceOutcomes` on an unconfirmed-only case) and Task 5 (`caseTitle` with empty outcomes falls back to the tag label, and to no second label when no tag qualifies).
2. **`dateDecided` as `Date` versus string on a shared date**: two decisions on the same date must keep file order as "later". Test in Task 3 (`headlineDecision` and `inForceOutcomes` with a `Date` and a string on one day).
3. **A `laterTreatment` entry naming a page with no `decision` id** falls back to that page's headline. Test in Task 4 (`checkCrossPage` on synthetic pages resolves the headline when `decision` is unset, and fails when the named page has several decisions).
4. **`?outcome=` or `?level=` values with no button** (typos, old links): the page must show a removable pill with the raw value, hyphens as spaces, escaped. Test in Task 7 (a11y spec opens `/cases/?outcome=not-a-value` and finds the pill "not a value ✕").
5. **Case title over `maxLength` with a long outcome label** ("Reversed or Vacated for Plaintiff"): title must still fit. Test in Task 5 (`caseTitle` with a long name and that label stays within 60 characters).

---

### Task 1: Court table and personal-storage hosts

Implements design Decision 4 (court table, `published` rules) and the notes section "Personal-storage hosts".

**Files:**

- Create: `src/lib/courts.ts`, `src/lib/personal-storage.ts`
- Test: `scripts/case-decisions.test.mjs` (create; later tasks add to it)
- Modify: `package.json` (add `yaml` `"2.9.1"` devDependency; add the script `test:case-decisions` (`node --test scripts/case-decisions.test.mjs`) and call it in `validate` right after `test:cases`)

**Interfaces:**

- Produces:
  - `type CourtTableLevel = "supreme-court" | "circuit" | "district" | "state-high" | "state-intermediate"`
  - `interface CourtInfo { level: CourtTableLevel; shortName: string; circuit?: string; published?: "always" | "unless-marked" }`
  - `COURTS: Record<string, CourtInfo>` keyed by the full court name exactly as it appears in `cases/*.md` today
  - `courtInfo(court: string): CourtInfo | undefined`
  - `PERSONAL_STORAGE_HOSTS: readonly string[]` (the list in the notes)
  - `isPersonalStorage(url: string): boolean` — true when the host equals a listed host or ends with `.` + a listed host

- [ ] **Step 1: Write failing tests** in `scripts/case-decisions.test.mjs`:
  - `test("every court in cases/ is in the court table")`: parse each `cases/*.md` front matter with `yaml`; collect the top-level `court` (old shape) or every `decisions[].court` (new shape); assert more than zero courts were collected and `courtInfo(court)` is defined for each.
  - `test("court table levels")`: `courtInfo("U.S. Supreme Court").level === "supreme-court"`; Northern District of Texas → `{ level: "district", shortName: "N.D. Tex.", circuit: "fifth" }`; Supreme Court of Texas → `published: "always"`; each Texas Court of Appeals key → `level: "state-intermediate"`, `published: "unless-marked"`.
  - `test("personal-storage hosts")`: true for `https://drive.google.com/x`, `https://www.dropbox.com/s/x`, `https://foo.sharepoint.com/x`; false for `https://www.google.com/x` and `https://www.courtlistener.com/opinion/1/x/`.
- [ ] **Step 2: Run** `node --test scripts/case-decisions.test.mjs` — expected FAIL (module not found).
- [ ] **Step 3: Implement** both modules with the rows of the design's court table (Decision 4), using the existing full court strings in `cases/`. Run the tests with `node --test scripts/case-decisions.test.mjs`.
- [ ] **Step 4: Run** `node --test scripts/case-decisions.test.mjs` — expected PASS.
- [ ] **Step 5: Commit** (`npm install` first for `yaml`): `git add src/lib/courts.ts src/lib/personal-storage.ts scripts/case-decisions.test.mjs package.json package-lock.json && git commit -m "feat: add court table and personal-storage host list"`. These modules are unused by the build until Task 6; the build stays green.

### Task 2: Case schemas

Implements design Decision 1 (field table, unconfirmed rules, later treatment) and notes "Decision 1 field table and rules (full text)" and the notes Test Plan (full text) "Schema" list.

**Files:**

- Create: `src/lib/case-schema.ts`, `src/lib/case-decisions.ts` (constants only in this task)
- Test: `scripts/case-decisions.test.mjs`

**Interfaces:**

- Consumes: `courtInfo`, `isPersonalStorage` (Task 1)
- Produces in `src/lib/case-decisions.ts`: `OUTCOMES: readonly { value: string; label: string; side: "plaintiff" | "defense" | "neutral" }[]` and `POSTURES: readonly { value: string; label: string }[]`, from design Decision 2, in title-priority order
- Produces in `src/lib/case-schema.ts`: `makeCaseSchema({ final }: { final: boolean })`, `caseSchema = makeCaseSchema({ final: false })`, `caseSchemaFinal = makeCaseSchema({ final: true })`; `type CaseData = z.infer<typeof caseSchema>`. A `decisions[]` element is the `Decision` type of Task 3. The builder sets the final field shape first, then applies `.strict()` and `superRefine`; Zod refuses to extend a refined object.

- [ ] **Step 1: Write failing tests**, one `test()` per rule, each asserting `caseSchema.safeParse(x).success === false` for the bad input and `true` for a valid base case built by a `validCase(overrides)` helper in the test file:
  - every rejection and acceptance in the notes Test Plan (full text) "Schema" list, including a `laterTreatment.kind` outside `reversed`, `overruled`, `limited`, and `reversed` without `case`.
  - `caseSchemaFinal`: rejects a confirmed decision without `posture`, `outcomes`, `sourceKind`, or (unless `unknown`) `opinionUrl`; rejects a circuit decision without `published`; accepts a Texas Court of Appeals decision without `published`; rejects two state tags and a stored `national`.
  - Accepts: the single-decision base case; a two-decision _Young_-shaped case with `supersedes: [{ id: "2024-09-motion-to-dismiss" }]`.
- [ ] **Step 2: Run** `node --test scripts/case-decisions.test.mjs` — expected FAIL.
- [ ] **Step 3: Implement** `case-schema.ts` through `makeCaseSchema`: a decision object schema plus `superRefine` on the case for cross-decision rules (sort order, ids, `supersedes`, headline count, trial-cannot-list-appellate using `courtInfo(...).level`); `final: true` adds the step-5 requirements. State tags are the keys of `STATE_LABELS` in `src/lib/case-hubs.ts`.
- [ ] **Step 4: Run** `node --test scripts/case-decisions.test.mjs` — expected PASS.
- [ ] **Step 5: Commit** `git add src/lib/case-schema.ts src/lib/case-decisions.ts scripts/case-decisions.test.mjs && git commit -m "feat: add decisions case schemas"`.

### Task 3: Decision helpers

Implements design Decision 1 (headline, outcome states, notes, supersession, superseded marker), Decision 2 (labels, grouping), Decision 4 (precedential split, label table), Decision 5 (block model), and notes "Decision helpers" and "Decision 1 Superseded marker and Later history (full text)".

**Files:**

- Modify: `src/lib/case-decisions.ts`
- Test: `scripts/case-decisions.test.mjs`

**Interfaces:**

- Consumes: `courtInfo` (Task 1); `OUTCOMES`, `POSTURES` (Task 2)
- Produces (exact signatures from the notes):
  - `headlineDecision(decisions: Decision[]): Decision`
  - `inForceOutcomes(decisions: Decision[], index: number): string[]`
  - `caseInForceOutcomes(decisions: Decision[]): string[]`
  - `laterRulingNotes(decisions: Decision[], index: number): string[]`
  - `isSuperseded(decisions: Decision[], index: number): false | "superseded" | "overruled"`
  - `courtFilterLevel(decisions: Decision[], index: number): CourtLevel`
  - `courtLevelLabel(decisions: Decision[], index: number): string`
  - `groupPlaintiffRulings<T extends { data: { decisions: Decision[] } }>(entries: T[]): { heading: string; intro: string; entries: T[] }[]`
  - `decisionBlockModel(decisions: Decision[], caseTitle: string): { headerSource: Source | undefined; entries: DecisionBlockEntry[] }`
  - `outcomeLabel(value: string): string`, `postureLabel(value: string): string`
  - Types `Decision`, `CourtLevel` (the seven filter levels), `Source`, `DecisionBlockEntry` as defined in the notes
  - `checkCrossPage(pages: { slug: string; decisions: Decision[] }[]): string[]` (notes, Decision 1 field table and rules, the `reversed requires case` bullet), one message per failed check
  - `COURT_LEVEL_BUTTONS: readonly { level: CourtLevel; label: string }[]` (button text from the design's label table)

- [ ] **Step 1: Write failing tests** (one `test()` each):
  - headline: `headline: true` on the first of two wins; otherwise last; same-date `Date` and string keep file order.
  - Each Supersession table row gives the in-force outcomes it states (build each pair as a literal); _Young_ leaves only the 2025 outcomes in force; partial `supersedes` and partial `overruled` undo only listed outcomes; `limited` undoes nothing; not chained (A superseded by B, B reversed by C: A's outcomes stay undone).
  - notes: QI denial then defense verdict → `["A later ruling in this case went for the defense"]` and denial in force; later unconfirmed → unknown-outcome note; later mixed ruling → no defense note; a defense ruling recorded on another page → no note; both notes in order defense first.
  - every case in the notes Test Plan (full text) "Outcome states", "Notes", "Cross-page", and "Specific sequences" lists, including an appellate holding that the complaint fails to state a claim listing `dismissed`.
  - `checkCrossPage`: one passing and one failing synthetic case for each check the notes list.
  - `isSuperseded`: `"overruled"` for a whole `overruled` entry, `"superseded"` for whole `supersedes`, `false` when one outcome stays.
  - `courtFilterLevel`/`courtLevelLabel`: every row of the label table, including pre-1996 unpublished Fifth Circuit (`circuit-precedential`, "…, unpublished opinion, 5th Cir. (precedential: issued before 1996)"), superseded published circuit (`circuit-nonprecedential`, no precedential note), unset circuit (`circuit-unconfirmed`), Texas appeals unset confirmed (no qualifier), unconfirmed Supreme Court of Texas (no qualifier), unconfirmed Texas appeals ("(publication not confirmed)").
  - `groupPlaintiffRulings`: a case with in-force `survived-dismissal` and `judgment-for-plaintiff` lands only under "Final wins"; reinstated-verdict appellate decision lands under "Final wins"; neutral-only and unconfirmed-only cases land nowhere; empty groups omitted; newest first by headline date.
  - `decisionBlockModel`: single decision sets no `citation`/`holding`/`source` on the entry; two decisions set them on both; `sourceKind: unknown` gives `{ unknown: true, contactText }` where `contactText` is `Know where to find the opinion in ${caseTitle} (${citation})? Send us a link` for the test's title and citation; unconfirmed with `opinion` gives `unconfirmedNote` "Read the opinion for this ruling's outcome", with `unknown` or `docket-entry` "Outcome unknown"; struck outcome has `inForce: false`; `date` formatted "September 12, 2024".
- [ ] **Step 2: Run** `node --test scripts/case-decisions.test.mjs` — expected FAIL.
- [ ] **Step 3: Implement** the helpers. Group text strings are the three in design Decision 3.
- [ ] **Step 4: Run** `node --test scripts/case-decisions.test.mjs` — expected PASS.
- [ ] **Step 5: Commit** `git add src/lib/case-decisions.ts scripts/case-decisions.test.mjs && git commit -m "feat: add decision helpers for outcome states, labels, and grouping"`.

### Task 4: Migration script and cross-page content checks

Implements design Decision 8 (migration) and the notes "Migration script" section; the content checks of design Test Plan "Content".

**Files:**

- Create: `scripts/migrate-case-decisions.mjs`, `scripts/migrate-case-decisions.test.mjs`
- Modify: `scripts/case-decisions.test.mjs` (content checks over real `cases/`), `package.json` (add the script `test:migrate` (`node --test scripts/migrate-case-decisions.test.mjs`) and call it in `validate` right after `test:case-decisions`)

**Interfaces:**

- Produces: `migrateCaseFile(text: string): string` (exported; pure) and a CLI, `node scripts/migrate-case-decisions.mjs [dir]` (default `cases/` from the repository root), that rewrites every `.md` in `dir` in place then runs Prettier as the notes specify.
- Consumes: `checkCrossPage` (Task 3) for the content test.

- [ ] **Step 1: Write failing tests** in `migrate-case-decisions.test.mjs`: `qi-defeated` → `outcomes: [qi-denied]` and tag removed; `case-dismissed` → `dismissed`; `survived-mtd` → `survived-dismissal`; `plaintiff-won` dropped; F.3d circuit citation → `published: true`; F. App'x → `false`; district court → no `published`; `courtlistener` → `opinionUrl` plus `sourceKind: opinion`; no `courtlistener` → neither field; `id: decision-1`; `dateDecided` written as `YYYY-MM-DD`; second run returns identical text; and every item in the notes Test Plan (full text) "Migration" list. Inputs are strings written in the test. Run the CLI on a temporary directory holding three of those strings as files and compare each file to its expected string.
- [ ] **Step 2: Add the content test** to `case-decisions.test.mjs`: read every `cases/*.md` with `yaml` and assert `checkCrossPage(pages)` returns no messages. It skips itself (`{ skip: true }` computed from the files) while any case is old-shape, and runs once none is.
- [ ] **Step 3: Run** `node --test scripts/migrate-case-decisions.test.mjs scripts/case-decisions.test.mjs` — migration tests FAIL, the content test skips.
- [ ] **Step 4: Implement** `migrateCaseFile` and the CLI.
- [ ] **Step 5: Run** the same command — migration tests PASS.
- [ ] **Step 6: Commit** `git add scripts/migrate-case-decisions.mjs scripts/migrate-case-decisions.test.mjs scripts/case-decisions.test.mjs package.json && git commit -m "feat: add case decisions migration script"` (cases not yet migrated).

### Task 5: Hubs, titles, duplicates, search keywords

Implements design Decisions 3, 4 (state hubs), 9 and notes "Decision 3 hub plumbing (full text)" and "Decision 4 state hubs (full text)".

**Files:**

- Modify: `src/lib/case-hubs.ts`, `src/lib/case-hub-index.ts`, `src/lib/seo.ts`, `scripts/seo.test.mjs`, `scripts/lib/case-duplicates.mjs`, `scripts/case-duplicates.test.mjs`

**Interfaces:**

- Consumes: Task 1 `courtInfo`; Task 3 `headlineDecision`, `caseInForceOutcomes`, `outcomeLabel`.
- Produces:
  - `TopicMeta.outcomes?: string[]`, `TopicMeta.grouped?: boolean`
  - `HubCase { id: string; tags: string[]; outcomes: string[]; court: string }`
  - `HubCaseSummary` (moved from `CaseHub.astro` into `case-hub-index.ts`, exported)
  - `hubCaseFromEntry(entry: { id: string; data: { title: string; tags?: string[]; decisions: Decision[] } }): HubCase`
  - `hubSummaryFromEntry(entry)` with the same parameter type, returning `HubCaseSummary`
  - `HubLink.kind` gains `"outcome"`
  - `circuitForCourt(court: string): string | undefined` reads `courtInfo(court)?.circuit`
  - `caseTitle(name: string, citation: string, court: string, tags: string[] | undefined, outcomes: string[], maxLength = 60): string` (notes, Decision 9); update its existing calls in `scripts/seo.test.mjs` and `src/layouts/Case.astro`, and add `outcomes` to the `HubCase` literals in `scripts/seo.test.mjs`
  - In `scripts/lib/case-duplicates.mjs`: export `isSlipCitation(citation: string): boolean` (regex `/^No\. |U\.S\. ___/`), `dockets`, and `samePart` (extracted from `sameDocket()`, whose behavior is unchanged); `reportedCitation` already exists
  - `findDuplicateCases(cases, separateRulings)` where each case keeps today's `id` field and is `{ id, title, decisions: { id, citation, court, docketNumber }[] }` and each separate-rulings pair is `[ "<slug>#<id>", "<slug>#<id>" ]`
- Deletes: `topicsForTags`, `statesForTags`, `ORDINAL_TO_SLUG`, the name-parsing regexes in `case-hubs.ts`.

- [ ] **Step 1: Write failing tests** in `scripts/seo.test.mjs`: `buildHubIndex` puts a case on `qualified-immunity-denied` by in-force `qi-denied` and off it when the outcome is absent; puts `dismissed` + `survived-dismissal` on both hubs; `qi-granted` joins `dismissed-cases`; a Fifth Circuit `HubCase` with tag `texas` reaches Louisiana and Mississippi via `hubCaseFromEntry`; a Supreme Court headline adds `national` to tags and no state hub; an overruled Supreme Court case stays on the Supreme Court circuit hub; `caseTitle` returns label "Reversed or Vacated for Plaintiff" for `["reversed-for-plaintiff"]`, "QI Split" for `["qi-denied","qi-granted"]`, "Judgment for Plaintiff" for `["judgment-for-plaintiff","qi-denied","qi-granted"]`, "Qualified Immunity" from the tag with `[]`, a long name with the longest label stays ≤ 60 characters, and no outcomes and no qualifying tag gives no second label.
- [ ] **Step 2: Write failing tests** in `case-duplicates.test.mjs`: a non-headline decision sharing a reported citation with another page is a duplicate; a `SEPARATE_RULINGS` pair exempts the docket comparison and the case-name comparison for those two pages; the existing "every case page cites a reporter, or a docket" test runs per decision; the existing docket assertions pass unchanged through `samePart()`. Convert `SEPARATE_RULINGS` to `<slug>#<id>` pairs. `readCases()` maps an old-shape file to one decision with `id: decision-1`, so the real-case tests pass before and after the cutover.
- [ ] **Step 3: Run** `npm run test:seo && npm run test:cases` — expected FAIL.
- [ ] **Step 4: Implement**: hub table and copy exactly as design Decision 3 (labels, titles, descriptions, intros, circuit notes and descriptions, Supreme Court description, "in the case library" count lines); rekey `CASE_TAG_TO_TERMS` and `CASE_TAG_TO_ARTICLE_TAGS` as the notes say; state derivation via `STATE_CIRCUIT`.
- [ ] **Step 5: Run** — expected PASS for the unit tests. The site build still uses the old schema and is not run here.
- [ ] **Step 6: Do not commit.** Tasks 5, 6, and 7 land together as the cutover commit in Task 6.

### Task 6: Cutover — migrate cases and switch the site to decisions

Implements design Migration Plan step 1, Decisions 5 and 6 rendering, and notes "Decision 5 and 6 layout and filter (full text)", "Decision block markup", "Outcome hub chips".

**Files:**

- Modify: `src/content.config.ts` (cases use `caseSchema`), every `cases/*.md` (by the migration CLI), `src/layouts/Case.astro`, `src/layouts/CaseHub.astro`, `src/pages/cases/[slug].astro`, `src/pages/cases/index.astro`, `src/pages/cases/topic/[topic].astro`, `src/pages/cases/circuit/[circuit].astro`, `src/pages/cases/state/[state].astro`, `src/pages/index.astro`, `src/pages/statute-of-limitations/[state].astro`, `src/pages/articles/[...slug].astro`, `src/pages/search.json.ts`, `src/styles/global.css`, `terms-and-concepts-content/binding-precedent.md`, `articles/you-will-probably-lose-you-might-sue-anyway-heres-why-that-still-matters.md`, `USER-STORIES.md`, `requirements.md`, `README.md` (CourtListener token note), `package.json` (`links:courtlistener` → `node --env-file-if-exists=.env scripts/check-courtlistener-links.mjs`; the script itself is unchanged, since it already finds every CourtListener URL in `.md` text), `scripts/case-decisions.test.mjs`, `tests/a11y/case-filters.spec.ts` (Task 7)
- Delete: `scripts/remap-tags.mjs`

**Interfaces:**

- Consumes: everything from Tasks 1–5.

- [ ] **Step 1: Run** `node scripts/migrate-case-decisions.mjs` and confirm `git diff --stat cases/` touches 289 files and `rg -n "^courtlistener:|^citation:|qi-defeated|plaintiff-won|case-dismissed|survived-mtd" cases/` returns nothing.
- [ ] **Step 2: Switch** `src/content.config.ts` to `caseSchema`, then make each file's change exactly as its row in the notes File Changes table (full text) says, one file at a time: `Case.astro` (header, decision block markup and classes, outcome chips, derived state links, court-label link to `#how-this-site-labels-courts`, title and structured data from the headline), `CaseHub.astro` (`groups`, `introLink`, count line, `ItemList` in group order), `[slug].astro`, `cases/index.astro` (filter groups, pills, focus, empty state, help text per the notes "`/cases/` filter copy"), `topic/[topic].astro`, `circuit/[circuit].astro`, `state/[state].astro`, `index.astro` (courts-cited count over every decision), `statute-of-limitations/[state].astro`, `articles/[...slug].astro`, `search.json.ts`, and `global.css`.
- [ ] **Step 3: Update copy**: the glossary section "How this site labels courts" (anchor `how-this-site-labels-courts`) and the three "published" edits in `binding-precedent.md`; the `/cases/` and article win-rate paragraphs; state hub intro, link, and note; US-100 lines.
- [ ] **Step 4: Run** `npm run test:case-decisions` and confirm the content test no longer skips and passes.
- [ ] **Step 5: Review** every changed reader-facing string against `README-STYLE.md` (negative-first openings, undefined legal labels, second-person voice) and fix violations.
- [ ] **Step 6: Do Task 7**, then run `npm run validate`, `npm run lint`, `npm run build`, and `npm run test:a11y`, all PASS.
- [ ] **Step 7: Commit** the cutover as one commit: `git add -A -- src cases scripts tests terms-and-concepts-content articles USER-STORIES.md requirements.md README.md package.json package-lock.json && git commit -m "feat: record case rulings as decisions with in-force outcomes and court levels"`, then sync.

### Task 7: Filter and case-page accessibility tests

Implements the design Test Plan "Filters (a11y)" and "Case page" for step 1. Part of the Task 6 cutover commit.

**Files:**

- Modify: `tests/a11y/case-filters.spec.ts`

- [ ] **Step 1: Rewrite** every existing test that uses `qi-defeated` (`?tags=texas%2Cqi-defeated` becomes `?tags=texas&outcome=qi-denied`, `[data-tag="qi-defeated"]` becomes `[data-outcome="qi-denied"]`, the pill becomes "Remove filter QI Denied").
- [ ] **Step 2: Write tests**: `/cases/?outcome=qi-denied` shows only cards whose `data-outcomes` include `qi-denied`, and the button count equals the visible cards; selecting "District court" and "QI Denied" narrows to cards having both; `/cases/?outcome=not-a-value` shows a pill "not a value ✕" with `aria-label` "Remove filter not a value"; removing the last pill focuses `[data-tag="all"]`; `/cases/topic/plaintiff-won/` has `h2` headings in group order; every item in the notes Test Plan (full text) "Filters (a11y)" list that the design places in step 1; a migrated case with no `opinionUrl` shows no source line in its header; the axe scan passes on `/cases/`, a case page, and the grouped hub.
- [ ] **Step 3: Run** `npm run test:a11y` with one selector deliberately wrong — expected FAIL.
- [ ] **Step 4: Correct** the selector and run `npm run test:a11y` — expected PASS. Do not commit; Task 6 Step 7 commits it.

### Task 8: Privacy check and git hooks

Implements design Decision 10, Migration Plan steps 2.1–2.4, and notes "Privacy check" and the privacy Test inventory.

**Files:**

- Create: `scripts/privacy-check.mjs`, `scripts/privacy-check.test.mjs`, `.githooks/pre-commit`, `.githooks/pre-merge-commit`, `.githooks/commit-msg`
- Modify: `package.json` (add the scripts `privacy:check` (`node --env-file-if-exists=.env scripts/privacy-check.mjs`) and `test:privacy` (`node --test scripts/privacy-check.test.mjs`), and call `test:privacy` in `validate` right after `test:migrate`), `README.md` (hooks need `node` on `PATH`)

**Interfaces:**

- Produces: `run({ argv, env, cwd, stdout, stderr }): Promise<number>` exported from `privacy-check.mjs`; the CLI calls it with process values and exits with its code. Hooks exactly as the notes File Changes row for `.githooks/*` says: `#!/bin/sh` scripts committed with mode 100755 (`chmod +x` before `git add`); each first exits 1 with "node not found; activate mise" when `node` is not on `PATH` (mise is the project's tool-version manager, `mise.toml`); then runs `node --env-file-if-exists=.env "$(git rev-parse --show-toplevel)/scripts/privacy-check.mjs"` (pre-commit, pre-merge-commit) or the same with `--message "$1"` (commit-msg), and exits 1 on any non-zero code.

- [ ] **Step 1: Owner task:** add `AUTHORITIES_DIR` and `COURTLISTENER_API_TOKEN` to the existing untracked `.env`. Do not read `.env`.
- [ ] **Step 2: Write failing tests**: every item in the notes' privacy Test inventory, including the five hook cases in a temporary repository with `core.hooksPath` set and the hooks and script copied in, plus one hook test where a synthetic `AUTHORITIES_DIR` is set only in a `.env` file in the temporary repository (not in the process `env`) and a commit holding that value is refused.
- [ ] **Step 3: Run** `npm run test:privacy` — expected FAIL.
- [ ] **Step 4: Implement** the script with Node built-ins only, git commands exactly as the notes list them, the cloud-sync prefix assembled from string parts, and output of file and line number only.
- [ ] **Step 5: Run** `npm run test:privacy` — expected PASS.
- [ ] **Step 6: Run** `node scripts/privacy-check.mjs` on the staged change — exit 0 — then commit `git commit -m "feat: add privacy check and git hooks"`.
- [ ] **Step 7: Run** `git config core.hooksPath .githooks`. Then, as the one exception to the Global Constraint on the home folder, write the expanded home folder path into an untracked throwaway file (`printf '%s/x\n' "$HOME" > privacy-probe.txt`), stage it, confirm `git commit` is refused, and unstage and delete it. Do the same with a throwaway line holding the library location, built from `.env` by the shell without printing it (`node --env-file=.env -e 'console.log(process.env.AUTHORITIES_DIR + "/x")' > privacy-probe.txt`).
- [ ] **Step 8: Run** `npm run privacy:check -- --all` and confirm no hit in `requirements.md` or `scripts/AUDIT-INSTRUCTIONS.md`. Sync.

### Task 9: Library lookup, fixtures, and agent instructions

Implements design Decision 7, Migration Plan steps 2.5–2.6, and notes "Library lookup", "Lookup fixtures", and the lookup Test inventory.

**Files:**

- Create: `scripts/lib/read-source.mjs`, `scripts/authorities-check.mjs`, `scripts/authorities-check.test.mjs`, `scripts/fixtures/authorities/**` (synthetic)
- Modify: `.prettierignore` (add `scripts/fixtures/authorities/`), `package.json` (add the scripts `authorities:check` (`node --env-file-if-exists=.env scripts/authorities-check.mjs`) and `test:authorities` (`node --test scripts/authorities-check.test.mjs`), and call `test:authorities` in `validate` after `test:privacy`), `docs/content-plan-from-skills-2026-09-05.md` (remove the home-folder path on line 4), `scripts/AUDIT-INSTRUCTIONS.md`, `AGENTS.md`, `README.md`

**Interfaces:**

- Consumes: `isPersonalStorage` (Task 1).
- Produces: `run({ argv, env, stdout, stderr, readTimeoutMs = 30000, readerCommand }): Promise<number>` exported from `authorities-check.mjs` (notes, Library lookup); `read-source.mjs` CLI with the exit codes in the notes.

- [ ] **Step 1: Write the fixtures** listed in the notes' Lookup fixtures section, by hand, from the contract; include the sentinel string in `verified-match`'s notes and access fields.
- [ ] **Step 2: Write failing tests**: every item in the notes' lookup Test inventory, plus "fixture library byte-identical after a run" (hash every fixture file before and after).
- [ ] **Step 3: Run** `npm run test:authorities` — expected FAIL.
- [ ] **Step 4: Implement** `read-source.mjs` and `authorities-check.mjs`: slug-named folder lookup (`verified/cases/` first), `--fields` masking (first rule wins), and a child-process read with SIGKILL at `readTimeoutMs`.
- [ ] **Step 5: Run** `npm run test:authorities` — expected PASS.
- [ ] **Step 6: Rewrite** `scripts/AUDIT-INSTRUCTIONS.md`: the lasting rules for adding or editing a case (Decisions 1, 2, 4, 8) and the First, Second, and Deciding reading prompts with the outline in the notes' "Reading prompts" section; remove the old library steps. Update `AGENTS.md` (case-editing rule pointing to `scripts/AUDIT-INSTRUCTIONS.md`; never use `--no-verify` on commits or merges; never unset `core.hooksPath`; a `--fields` value goes into the repository only as an `opinionUrl` or citation confirmed from the public opinion) and `README.md` (enable hooks with `git config core.hooksPath .githooks`; make the library folder available offline before `npm run authorities:check`).
- [ ] **Step 7: Run** `npm run validate`, `npm run lint`, `npm run build` — PASS. Commit `git commit -m "feat: add read-only library lookup"` and sync.
- [ ] **Step 8: Run** `npm run privacy:check -- --all` — exit 0, no warnings.

### Task 10: Case review, library URLs, and finish (procedure)

Implements Migration Plan steps 3–5, design Decision 8 (Review rules), and the notes Decision 8 review rules (full text), "Review log", and "Reading prompts". This task is agent procedure, not code; each batch is one commit under the rules below.

**Files:**

- Create: `docs/case-review-log.md` (heading `# Case review log`, line format from the notes)
- Modify: `cases/*.md`, `docs/case-review-log.md`, `scripts/case-duplicates.test.mjs` (`SEPARATE_RULINGS`), `src/lib/courts.ts` (new courts), `lychee.toml`, `lychee.ci.toml`, `tests/a11y/case-filters.spec.ts` (Young), `src/content.config.ts` (final schema)
- Delete (Migration Plan step 5): `scripts/migrate-case-decisions.mjs`, `scripts/migrate-case-decisions.test.mjs`, and `test:migrate` in `package.json`

- [ ] **Step 1: First batch.** Before it, confirm `git config core.hooksPath` prints `.githooks` and run the CourtListener start-up checks in the notes (Decision 8, Treatment search). Pick one case group (every page in one case; merge a case with three or more pages into one page). Work through the notes Decision 8 **Order** items (1) to (10) exactly, items (1) to (3) for every page before any reading, with the models and prompts of design Decision 8 "Two readings" and the Owner hold rules. Run `npm run validate`, `npm run lint`, `npm run build`, `npm run links:validate`, `npm run links:courtlistener`; update `lychee.toml` and `lychee.ci.toml`; commit `"chore: review cases <slugs>"` with the held cases, the capped searches, and the batch's tokens, wall time per case, and disagreement rate in the message; sync. Wait for the owner's decision to continue.
- [ ] **Step 2: Remaining batches** the same way. Each commit message names held cases (more than five later rulings) and any state hub that dropped below or rose above `STATE_HUB_MIN`. Young's batch adds the a11y assertion that its block has at least two entries, each with its own citation and docket number.
- [ ] **Step 3: Opinion URLs from the library** (Migration Plan step 4): for each decision whose source is `docket-entry` or `unknown`, run `npm run authorities:check -- --fields <slug>`; use a public, specific opinion URL there after the identity check, and update that decision's log `source` and `identity`. Commit and sync.
- [ ] **Step 4: Finish** (Migration Plan step 5): sync; review every case with an unlogged decision, including held ones; list the before-and-after state hubs in the PR body; switch `src/content.config.ts` to `caseSchemaFinal` and fix rejections; delete the migration script, its test, and `test:migrate`; confirm `scripts/AUDIT-INSTRUCTIONS.md` matches Decisions 1, 2, 4, 8; run `npm run validate`, `npm run lint`, `npm run build`, `npm run privacy:check -- --all`; check the PR title and body by hand for the four forms Decision 10 flags; mark the PR ready.
