# Goldfish review report: trimmed design, round 3

Reviewers: zoom-out, comprehension, style, design critic, structural, readiness, codebase. Codebase was clean.

**Result: not clean.**

## Majors and resolutions

| Finding                                                                                                                           | Raised by                                                     | Resolution                                                                                                              |
| --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| The `state-high` label showed "(publication not confirmed)" on every Supreme Court of Texas opinion, a gap the round-2 fix opened | zoom-out, comprehension, design critic, structural, readiness | The qualifier "on a court with no `published` rule or on an unconfirmed decision" added, matching the state appeals row |
| Risk line said readings use the opinion text only, contradicting Decision 8                                                       | style                                                         | "readings that never see the site's holding or body"                                                                    |

## Nits applied

Federal appeals circuit descriptions only; the Fifth Circuit "most of the cases" claim corrected; article sentence fixed; cross-page dismissal undone through `reversed`; the old-filter-link reason cites the no-backward-compatibility non-goal; Status covers a decision that resolves to no folder; the _Barnes_ test names the computed label; the slip-citation example no longer resembles _Young_. In the notes: stale "parent branch" lines, a typo, and a `||` that broke a table row.

## Nits carried

"(no longer in force)" for an overruling by another case; partial `overruled` entries that undo every outcome show "Superseded"; id renaming after the broken-rules pass; state hub copy sits under Decision 4; anti-goals overlap non-goals.
