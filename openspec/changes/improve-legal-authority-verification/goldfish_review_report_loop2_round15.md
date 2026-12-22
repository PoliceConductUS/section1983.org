# Goldfish review report: loop 2, round 15

Document: `design.md`, with `implementation-notes.md`. Reviewers: design critic, structural, implementation readiness, codebase details, zoom-out, comprehension, style.

**Result: not clean.** No Blocker.

| Reviewer         | Major |
| ---------------- | ----- |
| Structural       | 0     |
| Zoom-out         | 0     |
| Design critic    | 0     |
| Comprehension    | 1     |
| Readiness        | 1     |
| Codebase details | 1     |
| Style            | 2     |

## Resolutions

- **`--fields` could not be tested against the fixtures (readiness, codebase details).** `--cases` is allowed with `--fields` again, and `--fields` reads the slug's case file from it. The round-14 rule that made the two options conflict is gone.
- **No record of the owner's answer on a held case (comprehension; readiness as a Minor).** The answer is given in the task prompt of the reviewing batch. That batch's commit message records "Owner approved: <slug>" or "Owner limited: <slug>". A case with such a line is not held again, and its log uses `history=approved` or `history=limited`. After step 5, a sync that hits a hold aborts the merge and waits for the owner.
- **Reader-facing copy promised complete later history (style).** The plaintiff-hub intro, the survived-dismissal intro and the Outcome help text now say "a later ruling shown on its case page" and "the later rulings it lists".
- **Residual list of reviewer-only fields (style).** It now includes docket-based whole-decision `reversed` entries. It states that `note` is not logged and that no reading checks it.

## Minors applied

- Cross-page content checks:
  - A `reversed` entry where a district ruling undoes a higher court's decision fails a content test. The cross-page reading gets the level rule.
  - The checks state which kinds they cover.
  - Adding a decision to a page sets `decision` on any references to that page that left it unset.
- Unconfirmed decisions: the schemas reject any `laterTreatment` kind on them other than a whole-decision `reversed`.
- Readings:
  - Each reading returns the treating citation for every `overruled` and `limited` entry. The reviewer sets `case` and `decision` on those entries.
  - Readings use the Texas publication paragraph after the court table, not a nonexistent column.
- Treatment search:
  - Hits are taken in the API's score order.
  - The notes now say how excerpts are pulled from each hit, and what that costs in requests.
- History check: a refused docket-entry endpoint logs `partial-docket`, not `checked`.
- CourtListener: a cluster is defined, and the API documentation is linked.
- Notes: the ordering rule for several entries of one kind is defined, and note strings are given exactly, with no final period.
- `reversed`: the list of what it covers now includes withdrawn and en banc opinions.
- Ids on a later review are final at once.
- Privacy check: the by-hand checks name the three skip messages.
- Report:
  - The folder field for a headline decision whose slug-named folder is mapped to another decision is now defined.
  - Fixtures that share a first word use distinct citations and docket numbers.
- Decision block: classes are given, reusing the header's.
- `caseTitle` takes `outcomes` from every caller.
- File Changes rows list the full schema and content-check sets.
- Wording: the prompt-section description, a duplicated clause, the Later history repeat, and a cross-reference.

## Declined

- Zoom-out: removing old-shape support and Slip citation from the report. Both were settled in earlier rounds.
- Zoom-out: moving the Schema test list to the notes (a Nit).
