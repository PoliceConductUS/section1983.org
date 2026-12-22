# Goldfish review report: loop 2, round 8

Document: `design.md`, with `implementation-notes.md`. Reviewers: design critic, structural, implementation readiness, codebase details, zoom-out, comprehension, style.

**Result: not clean.** No Blocker.

| Reviewer         | Major |
| ---------------- | ----- |
| Structural       | 0     |
| Style            | 0     |
| Zoom-out         | 2     |
| Comprehension    | 2     |
| Design critic    | 2     |
| Readiness        | 1     |
| Codebase details | 1     |

## Resolutions

- **Reading inputs (comprehension, design critic, codebase details).**
  - A case's decisions are read oldest first. A decision is read only after every earlier decision's fields are settled.
  - Each prompt gets the case's other decisions (id, court, date, docket, posture, and the settled outcomes of the earlier ones), the history results, and the text of each treating opinion.
  - Agreement rules are defined for object lists: `supersedes` entries are matched by `id`; `laterTreatment` entries by `kind` and `case`, or by the treating decision's citation. `note` is not compared.
  - The log gains a `treatment-source=` field and a value encoding. Each reading and the holding check run as separate subagents. The prompt outlines are in the notes.
- **Appellate rule 1 (comprehension).** A ruling is listed whole only when the appeal undid every outcome for every claim and party. A partial-affirmance test was added.
- **Trial court supersedes appellate (design critic).** The trial-court and amended-complaint rows reach only the same trial court's earlier rulings. The schema rejects a `district` decision naming a decision of another level. A test was added.
- **Missing outcomes (readiness).**
  - New outcomes: `summary-judgment-for-plaintiff` (the plaintiff group is now "Motions won or survived") and `plaintiff-appeal-dismissed` (defense side).
  - New-trial grants and trial-court vacaturs list `other-ruling`, with `supersedes`.
  - Certiorari denials and dismissals as improvidently granted are not rulings.
  - Screening outcomes are defined.
  - Tests added.
- **Scheme simplification (zoom-out M2, owner decision).**
  - `laterTreatment` kinds were merged from seven to four: `reversed`, `later-ruling`, `overruled`, `limited`. The marker now reads "Overruled or abrogated".
  - `posture` is set by the reviewer and is no longer part of the two readings.
  - Texas publication is derived from a `published` rule in `courts.ts`: `always` for the Supreme Court of Texas, `unless-marked` for the courts of appeals.
- **Code-level detail (zoom-out M1).** The `/cases/` pill, focus, and help text moved to the notes. Decision-block markup is in the notes.

## Minors applied

- **Owner stop:** the case is skipped and the batch continues; step 5 cannot finish while a case waits on the owner.
- **Logging:** `headline` setter and `headline=true` log field; log template gains `limited`, the position of `resolved`, and the holding-check model.
- **`Case.astro`:** `decisions` prop; derived state links as `kind: "state"`.
- **Hub copy:** full Supreme Court meta description; Supreme Court binding claim limited to federal law; "case library" wording in the Fifth Circuit description and the hub count line.
- **Source links:** migrated links pass the identity check; masked `storage.uri` values are never used.
- **Report:** hub-drop action; "Unused map entry: <slug>/<id>" position; the Unreadable finding matches the exit codes; the finding was renamed to "Same docket, date not matched".
- **Schema:** `id` pattern; `unconfirmed: false` rejected; strict nested objects.
- **Glossary and terms:** "later panels" and "abrogated" defined; screen-reader text for struck outcomes.
- **Other:**
  - US-100 status stays In progress;
  - the commit for `authorities:check` is named;
  - the differently-cased `--out` test runs only on a case-insensitive filesystem;
  - single-read fields are named in Risks;
  - the directory-listing hang is in Risks;
  - "step N.M" is defined;
  - nits.

## Declined

- **Drop the cross-page `later-ruling` content test (zoom-out):** it is the only guard against stale entries.
- **Trim the report's suggestion scan and fixtures (zoom-out):** step 4 depends on the scan, and each fixture covers a row or finding.
- **Rewrite the Privacy guard row (style):** wording only, low value.
