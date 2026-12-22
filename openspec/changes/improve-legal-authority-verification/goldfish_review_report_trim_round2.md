# Goldfish review report: trimmed design, round 2

Reviewers: zoom-out, comprehension, style, design critic, structural, readiness, codebase. Design critic and comprehension were clean.

**Result: not clean.** Every fix narrows or restores a sentence; no mechanism was added.

## Majors and resolutions

| Finding                                                                 | Raised by       | Resolution                                                                                                                       |
| ----------------------------------------------------------------------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| "Still stands" in the article overclaims                                | style, zoom-out | "that no later ruling on its case page has undone"; Goal reworded the same way                                                   |
| Texas "do not publish" notice is at the end of the opinion, not the top | style           | Glossary: the top-of-page notice is federal; the Texas notice and the post-2003 memorandum rule move to the state appeals bullet |
| Branch sentence contradicted the leaks risk                             | structural      | This change is developed on `correct-legal-guidance` itself; the risk names this branch                                          |
| No display for a later decision with `sourceKind: unknown`              | structural      | Each entry shows the not-found sentence and contact link                                                                         |
| `laterTreatment.case` defined as the page "about" the ruling            | structural      | "the case page that records the later ruling"                                                                                    |
| Unconfirmed Texas appeals decisions read as published                   | readiness       | Unset counts as published except on an unconfirmed decision; both state labels show "(publication not confirmed)"                |
| Library docket ignored the docket in the citation                       | readiness       | Library docket is the record's docket or the "No." docket in its citation                                                        |
| Slug-named folder mapped to another decision still served the headline  | readiness       | Headline uses it unless the map gives it to another decision; the finding applies only when the headline resolves to it          |
| Dismissed-cases description left unchanged                              | codebase        | Description restored from the pre-trim text; survived-dismissal description restored too                                         |

The precedence rule now reads: where the design states a rule briefly, the fuller rule in the notes applies; where the two conflict, the design governs.

## Nits applied

`published` required on state high and intermediate courts; library citation's full date; "no slug-named folder"; the Pearson/Saucier wording; headline goes to the ruling the body covers; "Reviewer" covers steps 3 to 5; "Rulings usually say why"; Legal-basis tags move groups; the Fifth Circuit glossary sentence gets "published"; `national` is a filter value only.

## Nits carried

Migration drafts `published: true` for table entries (overwritten in step 3); `--out` kept; procedure detail in Decision 10 and the sync steps; Goals heading wording; the Approaches column name.
