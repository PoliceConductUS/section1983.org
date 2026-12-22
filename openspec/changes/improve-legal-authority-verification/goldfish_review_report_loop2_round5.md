# Goldfish review report: loop 2, round 5

Document: `design.md`, with `implementation-notes.md`. Reviewers: design critic, structural, implementation readiness, codebase details, zoom-out, comprehension, style.

**Result: not clean.** Zoom-out 1 Major, style 4, comprehension 2, structural 1, readiness 2, design critic 3, codebase 2.

## Resolutions

**Standing state cut (zoom-out Major; owner approved "Cut it, add a plain note")**

- Outcomes now have one derived state, in force or undone.
- `supersedes` loses `kind`. The "goes for the defense" supersession row lists nothing.
- `laterTreatment` `later-ruling` keeps `case`, adds only a note, and rejects `outcomes`.
- Two plain notes, with no hub effect:
  - The defense note is derived: a later decision with defense-side outcomes and no plaintiff-side outcome, or a `later-ruling` treatment.
  - The unknown-outcome note appears when a later `unconfirmed` decision has `isSuperseded` false. This also resolves the design critic's Minor on the two definitions.
- The plaintiff rulings hub, its grouping and titles use in-force outcomes. The hub intro, Goals line, article text and Approaches row were rewritten to match.
- Standing-only tests were removed or rewritten.

**Derived states (structural, comprehension, readiness, design critic, codebase Majors)**

- Derived states come only from a headline court with `level` `circuit`, plus `national` for a Supreme Court headline.
- They are merged into `HubCase.tags` without duplicates.
- State buttons and their counts come from the same list. The a11y spec checks the Louisiana count against the cards.
- Hub tests assert on `hubCaseFromEntry(...).tags`, with hub fixtures of at least `STATE_HUB_MIN` cases.

**Stored circuit-state tags (design critic Major)**

- Step 3 sets each case's stored state tag to the state where it arose and removes `national`.
- `caseSchemaFinal` rejects two state tags and a stored `national`.
- This makes the hub note and the State help text true.

**Holding check (comprehension Major)** is now a separate pass after the fields settle. The review agent drafts the holding, and the second reading's model checks it.

**Style Majors** were applied as proposed: the unpublished-opinion and publication-not-confirmed glossary entries, the QI hub intro, and the state hub label sentence.

**Minors and nits applied**

- `STATE_HUB_MIN` path; "case library" in Context; "(260 minus 148)".
- `laterTreatment` `reversed`/`vacated` also goes on rulings the reviewed ruling affirmed, with a test.
- Case pages link derived state hubs (stated, with a test).
- `--fields` masks URIs with userinfo or a query string as `credentialed`. The schema rejects userinfo in `opinionUrl`.
- The suggestion scan excludes every folder resolved for any decision of the case, and the `headline-first` and `earlier-decision-reconciled` fixtures were corrected. The scan trigger covers Missing and Unreadable SOURCE.yaml.
- Slip citation format rule; `headerSource` optional; `HubLink.kind` `"outcome"`; strict map validator; exact `yaml` specifier; `--fields` order.
- Step 2 reordered into numbered substeps, with the privacy script committed first.
- Review rules split into named bullets. The log grammar and chip classes moved to the notes.
- Style copy: the Appeals won and Motions survived text, circuit meta, the example paragraph, the match rule, State and Court help, the state high court entry, Erie wording, the article sentence, "We have not found a public copy of this ruling."
- Codebase: `statesForTags` deleted; `date` format; courts-cited count over every decision; CourtListener fixture content tree and the unrecorded-request rule; numstat `core.quotePath=false` with a non-ASCII binary test.
- Node version stated; the outside-repo reason; the duplicate step-5 statement trimmed.

**Declined**

- Renaming the outcome labels to "Appeal Won by Plaintiff (Reversed or Vacated)", and spelling out "Qualified Immunity" in the block. The labels feed page titles under a 60-character limit, and the glossary links explain "QI".
