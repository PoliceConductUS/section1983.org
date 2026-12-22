# Goldfish review report: loop 2, round 12

Document: `design.md`, with `implementation-notes.md`. Reviewers: design critic, structural, implementation readiness, codebase details, zoom-out, comprehension, style.

**Result: not clean.** No Blocker.

| Reviewer         | Major |
| ---------------- | ----- |
| Structural       | 0     |
| Zoom-out         | 0     |
| Style            | 1     |
| Comprehension    | 1     |
| Readiness        | 2     |
| Codebase details | 2     |
| Design critic    | 2     |

## Resolutions

- **Rulings on other pages in the same case (comprehension, design critic, readiness, codebase details).**
  - The readings now read only `overruled` and `limited`.
  - A new Cross-page pass runs after every page's readings. It reads `reversed` with the later ruling's settled outcomes and opinion passages, and it derives `later-ruling` from the defense test. Each line it changes logs `cross-page=<slug>#<id>`.
  - Every page in the case is read in one date sequence.
  - Pages join a case through the History check, not by docket alone. The Bryan County pair is the worked example.
  - A content test checks that the named ruling is later. Failures of the content tests go to the Broken cross-field rules, which now run after the Mirror pass.
- **Withdrawn and en banc opinions (design critic).** A new supersession row covers a withdrawn or replaced opinion and a grant of rehearing en banc, with a test.
- **Mirror pass limits (readiness).** A copied entry lists the affirmed decision's own undone outcomes. An existing entry is kept, and a broken copy goes to the Broken cross-field rules.
- **Texas memorandum opinions in the glossary (style).** The glossary says that a Texas civil memorandum opinion issued since 2003 is still precedent.

## Minors applied

- Owner hold covers every page in the case.
- Log values added: `treatment-search=no-cluster` and `treatment-search=unavailable`, `history=not-applicable`, and `holding=unchecked`. The order of the field group is now defined.
- `laterTreatment` uniqueness now includes `decision`. The schema rejects `decision` without `case`.
- After a sync, a case goes back to unreviewed only when its front matter changed.
- A source swap on an `unconfirmed` decision, or on a decision classified from a fallback opinion, re-reviews the whole case.
- The Young entry count is now "at least two".
- Map `folder` must be a single path segment.
- Decision 7's process mechanics moved to the notes. On a timeout stop, "library not available" goes to stderr and stdout stays empty.
- Tests added: the timeout test uses 5000 ms, plus `--fields` with a missing slug, the `HOME` warning, and the token notice.
- The test inventories are bulleted lists, and the Test Plan scenarios are sub-bullets.
- The History check, Treatment search, and Owner hold are labeled rules, and duplicate restatements of them were removed.
- Migration step 3 refers to the Order and no longer restates it.
- The Overview diagram shows the review pipeline.
- Wording fixes: the plaintiff-hub article sentence, "motions won or survived", the privacy-guard rationale, the treatment-risk sentence, the folder count, the `sourceKind` trigger, the unconfirmed note in Decision 5, and a trailing space.
- Accepted limitation in Risks: an unconfirmed later ruling on another page adds no note.
