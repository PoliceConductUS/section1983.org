# Goldfish review report: trimmed design, round 1

Target: `design.md` after the trim (517 lines; the full pre-trim text is in `implementation-notes.md`, "Design text moved here by the trim").

Reviewers: zoom-out, comprehension, style, design critic, structural, readiness, codebase.

**Result: not clean.** Every Major was a qualifier the trim dropped or a wording contradiction. All are fixed by narrowing text; no mechanism was added.

## Majors and resolutions

| Finding                                                                                           | Raised by                           | Resolution                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `published` required on every state appellate decision contradicts the Texas `unless-marked` rule | all seven                           | Required except on courts with a `published` rule; Texas stores `false` only for a marked opinion; "publication not confirmed" only on courts with no rule |
| A reinstated verdict had no row making it a final win                                             | structural, design critic, zoom-out | Appellate row restored: reversing a ruling that set aside a plaintiff's judgment lists `judgment-for-plaintiff`                                            |
| Non-headline decisions without a folder fell through to Candidate                                 | structural, design critic, style    | Status rule: a missing folder is No folder; a non-headline decision with no map entry has no status                                                        |
| An `undetermined` library docket counted as a mismatch                                            | structural, zoom-out, style         | Docket rows require both dockets known; an absent or `undetermined` docket skips them                                                                      |
| `note` rule contradicted its example                                                              | style                               | Rule says the note states the treatment and names the treating citation                                                                                    |
| Risk line contradicted the precedential Court level                                               | style                               | Risk line says the level reflects publication and recorded history                                                                                         |
| Appellate rule 2's "it" was ambiguous                                                             | readiness                           | "each ruling that the reviewed ruling had affirmed"                                                                                                        |
| `SEPARATE_RULINGS` lost its case-name exemption                                                   | readiness (codebase Nit)            | Restored in Decisions 8 and 9 and the Test Plan                                                                                                            |
| State tag count inconsistent                                                                      | readiness, codebase, style          | At most one; none for a case that arose in no state                                                                                                        |
| Existing glossary sentences say any circuit decision binds                                        | codebase                            | File Changes row adds "published" to the two existing sentences                                                                                            |

## Nits applied

Unconfirmed id suffix `ruling`; the three record fields named; "unreviewed list" replaced by review-log lines; the branch sentence and step 2.4 corrected (this branch already removes the library location); strike-through limited to decisions that are not superseded; "Hub placement by court"; `laterTreatment` note text in the residual list; article copy ("still stands", "get past each stage"); `summary-judgment-for-plaintiff` on liability; the configuration-error line names no path; the hub helpers marked new; the article's full path.

## Nits carried

Unconfirmed decisions lose publication information (fails safe); mirror copies are stored derived data; group sort within the plaintiff hub; `--fields` `credentialed` label for query strings; second-person additions to hub intros; "case library" in reader copy; glob paths in File Changes.
