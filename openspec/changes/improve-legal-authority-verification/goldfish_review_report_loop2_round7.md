# Goldfish review report: loop 2, round 7

Document: `design.md`, with `implementation-notes.md`. Reviewers: design critic, structural, implementation readiness, codebase details, zoom-out, comprehension, style.

**Result: not clean.** No Blocker.

| Reviewer         | Major |
| ---------------- | ----- |
| Structural       | 0     |
| Zoom-out         | 1     |
| Style            | 2     |
| Comprehension    | 1     |
| Design critic    | 1     |
| Readiness        | 3     |
| Codebase details | 1     |

## Resolutions

- **`laterTreatment` uniqueness (six reviewers).** Two entries may not share both `kind` and `case`. Entries without `case` are not checked for uniqueness. The Test Plan now accepts two `limited` entries from different cases, and the `case-schema.ts` row names the rule. Display order is `decisionBlockModel`'s job.
- **QI hub intro absolute (style).** "It must have come out before the officer acted. It helps most when its facts are close to yours."
- **Step 2.3 fails `validate` (readiness).** The `.githooks` files are committed in step 2.3 with the privacy check.
- **Reading prompts and models (readiness).**
  - Owner chose Opus 5.5 for the first reading, Fable 5.2 for the second, and Opus 5.5 for the deciding reading. The Opus 5.5 batch session drafts holdings.
  - The prompt inputs and output format are specified, with no site text given to the readings.

## Minors applied

- **Monroe example (design critic):** corrected to `overruled` with `[dismissed, affirmed-for-defense]`. _Saucier v. Katz_, limited by _Pearson_, is now the `limited` example.
- **Stale `later-ruling` entries:** caught by a content test.
- **Owner stop for more than five later rulings:**
  - either all later rulings are added, or only those that change an outcome's state or add a note;
  - a limited history is logged as `history=limited`;
  - Later history now refers to the stop.
- **Worked example premise:** matches the amended-complaint row.
- **Fifth Circuit page assertion:** moved to the first step-3 batch that produces such a page, and stated as not in step 1.
- **Link check wording:** says what the check actually covers, including that docket-entry links are checked only to the docket. Request counts corrected.
- **`unconfirmed` wording:** the "only when" contradiction is fixed.
- **Step 4:** may replace a researched source with a matched `storage.uri`.
- **`--out`:** uses `realpathSync.native` and `path.relative`, with case and prefix tests. Missing-parent exit is stated.
- **Report:** a missing `candidates/cases` is treated as empty; exit-2 tests added; the broken inventory sentence fixed.
- **Types:** helper types live in `case-decisions.ts` with `import type`, using erasable syntax only. `hubSummaryFromEntry` returns a `Date`.
- **Review log:** the `source` meaning is defined; citations go in code spans; the first batch's cost is recorded in its commit message.
- **Privacy check:** prints the path and line number, never the matched text.
- **Copy:**
  - the US-100 replacement text is given;
  - the Outcome help says undone rulings are not counted;
  - "Open the opinion, when one is linked".
- **Remaining tests and layout:**
  - the Browse line render condition;
  - the interlocutory test wording;
  - the "drops nothing" test;
  - the Overview map arrow and report inputs;
  - Scale claims calibrated.

## Not applied

- Dropping old-shape support in the report.
- A shared front-matter reader.
- Renaming `isSuperseded`.
- Merging `laterTreatment` kinds.
- Further copy moves to the notes.
- Making Decision 1 subsections into H4 headings.
- Listing fixture files individually.
- A dollar ceiling on review cost.

All are Minor or Nit. Most are layout or naming choices, and the cost ceiling needs owner data.
