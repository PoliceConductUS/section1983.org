# Goldfish review report: loop 2, round 14

Document: `design.md`, with `implementation-notes.md`. Reviewers: design critic, structural, implementation readiness, codebase details, zoom-out, comprehension, style.

**Result: not clean.** No Blocker.

| Reviewer         | Major |
| ---------------- | ----- |
| Structural       | 0     |
| Zoom-out         | 0     |
| Comprehension    | 0     |
| Style            | 1     |
| Design critic    | 1     |
| Codebase details | 1     |
| Readiness        | 2     |

## Resolutions

- **Defense note depended on how a case was split across pages (design critic).** `later-ruling` no longer skips a ruling that also has a `reversed` entry. It is added only to a decision with an in-force plaintiff-side outcome, which is the same condition the defense note uses, and a content test checks this. A new test covers a partial reversal and a later ruling on another page.
- **Texas publication rule missing from the reading inputs (codebase details).** The readings and `AUDIT-INSTRUCTIONS.md` now include Decision 4's `published` rules.
- **Cross-page reading log (readiness, with Minors from style and codebase details).** `cross-page-reading` is a sorted list with one item per later ruling. Every pair read is logged, including pairs whose result is `none`. `models` lists the deciding model whenever any cross-page pair was decided.
- **Owner hold procedure (readiness).** A held case's edits are discarded. Under a limit, the reviewer adds every ruling found, classifies as usual, removes the entries that undo nothing and add no note, and reruns the steps that follow. The rule now says which decisions log `history=limited`.
- **Reviewer-only fields that change hubs (style).** The residual now names the Mirror copies and the docket-based whole-decision entries, along with the log field that records each.

## Minors applied

- A whole-decision `reversed` entry may name an unconfirmed ruling when the docket supports it, and an unconfirmed decision may carry one. The cleanup rules keep these entries.
- The Mirror pass skips the reversing ruling's own page. A content test rejects a `case` that names its own page.
- The cross-page `reversed` reading no longer gets the later ruling's in-force state, because supersession is not chained. It now gets the tables. The newest-first order was dropped.
- If the treatment-search start-up check fails, the batch commit message names it.
- Ids on later reviews: existing ids stay, and new entries get final ids directly.
- Argument errors are configuration errors, with tests. The suggestion-scan count is always printed.
- `findDuplicateCases` gives one message per page pair.
- The fixture for the no-leak tests carries a sentinel note.
- `AUDIT-INSTRUCTIONS.md` defers to the design until this change is archived, and step 5 checks that the two agree.
- Decision 5 lists the entry elements in render order.
- Decision 8: the Mirror pass bullet moved ahead of the Broken cross-field rules, and the duplicate run-order sentence was removed.
- Test Plan: scenarios are back at top level, and one duplicate assertion was removed.
- Wording fixes:
  - the circuit hub row gains its `note`;
  - Non-Goals now covers external links;
  - unpublished-notice wording;
  - the docket-link check wording;
  - the Privacy leak list;
  - where timings are recorded (the commit messages);
  - duplicates removed from the Opinion URL rule;
  - the overview diagram input list;
  - the Risks / Trade-offs name;
  - the slip-fixture sentence removed.
