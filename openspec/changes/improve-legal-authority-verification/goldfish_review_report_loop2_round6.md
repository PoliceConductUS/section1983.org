# Goldfish review report: loop 2, round 6

Document: `design.md`, with `implementation-notes.md`. Reviewers: design critic, structural, implementation readiness, codebase details, zoom-out, comprehension, style.

**Result: not clean.**

| Reviewer         | Blocker | Major |
| ---------------- | ------- | ----- |
| Codebase details | 1       | 0     |
| Zoom-out         | 0       | 3     |
| Design critic    | 0       | 2     |
| Readiness        | 0       | 2     |
| Structural       | 0       | 1     |
| Comprehension    | 0       | 1     |
| Style            | 0       | 1     |

## Owner-approved cuts (zoom-out)

- **CourtListener decision check dropped.** The existing link check covers `opinionUrl` values, and the review-log identity check is the guard. The new module, its fixtures and its tests are removed.
- **Outside-repo rule dropped.** `--out` is refused only inside `AUTHORITIES_DIR`.
- **`review-queue.json` dropped.**
  - A case is unreviewed while any of its decisions has no line in the review log.
  - Before step 5, a sync removes the log lines of every case the merge changed.
  - After step 5, a sync reviews changed cases inside the merge commit.

## Resolutions

- **Derived state links on case pages (codebase Blocker, readiness Major).** The description of current behavior was corrected. `Case.astro` adds a link to each derived state hub in "Browse related cases", and stored state chips keep their links. The a11y spec checks a Fifth Circuit case page.
- **Defense note fires on undone rulings (design critic, comprehension, readiness, style, codebase).**
  - Only later decisions with `isSuperseded` false count, judged by their in-force outcomes.
  - A `later-ruling` entry is removed once the other page's ruling is undone, and it uses the same test.
  - New test: a reversed defense summary judgment.
- **Rulings on another page that go for the plaintiff (readiness Major).** The rule now says such a ruling goes unrecorded only when it affirmed this page's ruling, went for the plaintiff without reversing or vacating it, or has an unconfirmed outcome.
- **"Later ruling" undefined (design critic Major).**
  - A later ruling now means one that decides a claim, a defense or an appeal. Procedural orders are excluded.
  - Pages whose decisions all have neutral outcomes record only treatment by other cases.
  - A page with more than five later rulings stops its batch for the owner.
  - The first batch records its readings and model cost per case, so the estimate can be revised.
- **First supersession row ambiguous (style Major).** Split into appellate rules 1 to 3.
- **Behavior decided in File changes (structural Major).** The CourtListener check is cut. The circuit, meta and statute-of-limitations text moved to Decision 3, "Other hub copy", and the full statute-of-limitations sentence is given.
- **Too much code-level detail (zoom-out Major).** The personal-storage domain list and the report and privacy test inventories moved to the notes. Further moves can follow if reviewers still flag them.

**Minors and nits applied**

- **Leftovers from the standing cut:** removed "no `kind`".
- **Definitions:**
  - `unconfirmed` is defined more broadly.
  - `laterTreatment` allows one entry per kind and case.
  - "Later ruling" is defined in Later history.
  - The precedential exception is stated for court features.
- **Source rules:**
  - An `opinion` source still needs the identity check.
  - Every current `courtlistener` value passes the `opinionUrl` rules.
- **Appellate table:** the mixed QI row names its appellate outcomes.
- **Report:**
  - Docket matches across courts are a stated known limit, with a new `docket-other-court` fixture.
  - The report's case-file parsing and its `headlineDecision` import are stated.
  - The timeout layer is now marked as kept on purpose.
- **Privacy check:** `--numstat -z`, plus header-path unquoting and trailing-TAB stripping, with a test for a file name containing a space.
- **Validate order:** `test:privacy` and `test:authorities` are split, so each step-2 commit passes `validate`.
- **Hub helpers:** the structural entry type; `hubSummaryFromEntry` returns stored tags; the shared-tag count rule is clarified.
- **File changes rows:** dead code listed for deletion (`ORDINAL_TO_SLUG`, `DISTRICT_STATE_PATTERNS`); missing names added.
- **Reader-facing text:**
  - **Hubs:** the plaintiff hub intro now says "Open the case"; the QI hub's "It" is resolved; the state hub says "published".
  - **Glossary:** state courts added to "Publication not confirmed"; the Erie sentence reworded.
  - **`/cases/` help:** a Nationwide line; the Court help lists all levels; the full help paragraph is given, with the match rule.
- **Calibration:** "page requests have returned HTTP 403"; "expected to exit 0"; "agent rules forbid"; removed "The site makes no promises to the reader."
- **Context:** the duplicated promotion rule and the writer-only formatting detail were trimmed.
- **Structure:**
  - The Overview shows `read-source.mjs`.
  - The hook check moved to step 3; "Syncing the parent branch" is now a heading.
  - The parent agent's worktree is explained, and the risk labels are filled in.
- **Tests:** the Louisiana filter case is tied to the step-3 batch that first produces one.

**Not applied:** sorting the File changes rows, renumbering H4 subsections in Decision 1, reordering the Test Plan, a `reviews` field, and token figures. These are layout changes or estimates with no data behind them.
