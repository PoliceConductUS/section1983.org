# Goldfish review report: loop 2, round 3

Document: `design.md`, with `implementation-notes.md`. Reviewers: design critic, structural, implementation readiness, codebase details, zoom-out, comprehension, style.

**Result: not clean.** Every reviewer raised at least one Major. Zoom-out 1, style 7, comprehension 2, structural 1, readiness 3, design critic 2, codebase 2.

## Owner decision

Zoom-out proposed moving the library report, the map, step 4 and their fixtures to `library-authority-writer`. The owner chose to keep the report in this change.

## Resolutions

**Shared Majors**

- All seven reviewers flagged the search description, which said "latest". It now uses the headline decision's holding, and the Headline flag test checks search.
- Four reviewers found a gap: a later ruling that is the subject of another case page had no correct home.
  - It is never an entry, since the two pages would then share a citation and fail the duplicate check.
  - It is recorded in `laterTreatment` with `case`, as `reversed`, `vacated`, or the new `later-ruling`. `later-ruling` has the standing effect of a `kind: later-ruling` supersedes entry.
  - A ruling on another page that affirmed or went for the plaintiff is not recorded.
  - Schema and Test Plan cases cover it.
- Readiness and others found the helper signatures missing. `implementation-notes.md` now gives the signatures of every helper in `case-decisions.ts`. Each takes the decision list and an index, and the design calls `isSuperseded(decisions, index)`.

**Style**

- QI hub intro: a denial helps only if it came out before your officer acted and comes from the Supreme Court or your circuit.
- Plaintiff hub intro and article sentence: rewritten in second person, and the intro says when a case leaves the page.
- Glossary:
  - the state appeals court rule no longer overstates which trial courts are bound;
  - unpublished opinions are "not precedent";
  - the Texas Court of Criminal Appeals rule moved under state high court;
  - adds the Erie prediction step;
  - "Publication not confirmed" tells the reader to open the opinion.
- State hub intro: describes tag membership and defines "precedential".
- Help text:
  - the Court item says "each court that ruled in the case";
  - the combining rule covers tag groups;
  - "QI" is spelled out;
  - the State item says "a state in the federal circuit that made the case's main ruling".
- Circuit hub meta description: no topic list. The Supreme Court hub says "case library".
- The privacy alternative states what it costs, not a judgment.

**Comprehension**

- Each step-3 batch adds missing circuit state tags, and the Decision 8 rules say so too. A content test fails when a case is missing one.
- Context names the parent branch and what it removes.
- The review log gains `resolved=set-reading`, `resolved=unconfirmed`, `source=none`, and its file shape.
- Other fixes:
  - the by-hand check wording;
  - the rollback wording;
  - "scanned folder";
  - Slip citation is evaluated for every decision;
  - `reportedCitation()` is located and defined;
  - the court table is confirmed to cover every current court value;
  - state hubs are limited to `STATE_LABELS` keys;
  - the `readerCommand` path is appended as the last argument;
  - no `.git/hooks` hook is in use.

**Structural, readiness, design critic, codebase Minors**

- `isSlipCitation` copies the regex exactly, with the space after "No.". The level comes from `courts.ts`.
- Rollback reverts only this branch's non-merge commits, and closing the pull request is also a full rollback.
- Each `--fields` folder is one block (layout in `implementation-notes.md`), with report-mode configuration checks and exit 0.
- Fixture changes:
  - new `unknown-decision-id` fixture;
  - `tier-mismatch` and `en-banc-parenthetical` are specified exactly;
  - exact fixture paths;
  - named CourtListener fixture files.
- The schema test is split by schema, the duplicate line is removed, and `unconfirmed` with `posture` or `published` is tested.
- The timeout test targets `verified-match` and has a `node:test` timeout.
- New `--out` tests check a successful write and an overwrite.
- The main process checks that `SOURCE.yaml` exists before starting a reader.
- Rules made explicit:
  - `caseSchema` enforces the `sourceKind` and `opinionUrl` pairing whenever `sourceKind` is set;
  - `posture` and `published` are exempt on `unconfirmed` decisions;
  - `published` is defined for state high courts;
  - dates are compared as `YYYY-MM-DD` strings;
  - a year-only parenthetical gives no library date;
  - the suggestion scan excludes the decision's own folder;
  - `holding=rewritten` is logged whenever the holding changed;
  - the segment rule applies to every segment when the library path is not under home.
- Smaller fixes:
  - the published-unset wording;
  - the Decision 5 source text covers any non-headline decision;
  - `--fields` is in the options list;
  - the Overview adds the CourtListener and personal-storage flows;
  - the marker wording matches across Decisions 1 and 4;
  - the titles fixture's outcomes are named;
  - the outcome chip's full class string;
  - the CourtListener `run` signature and token rule;
  - the circuit sentence is appended last;
  - the full help sentence is given;
  - the Old filter links reason stands on its own.

**Zoom-out Minors adopted**

- `scripts/migration-plaintiff-won.json` and `--plaintiff-won` are removed.
- `--out` writes the same plain text as the terminal.
- The migration serialization lives only in `implementation-notes.md`.

Privacy grep over both change folders: no matches.
