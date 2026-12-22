# Goldfish review report: trimmed design, round 4

Reviewers: zoom-out, comprehension, style, design critic, structural, readiness, codebase. Zoom-out, comprehension, design critic, readiness, and codebase were clean.

**Result: not clean.**

## Majors and resolutions

| Finding                                                                                                                                        | Raised by  | Resolution                                                                                                                                           |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| QI-denied intro said immunity holds unless earlier cases made the conduct illegal, leaving out obvious violations (_Hope_, _Taylor v. Riojas_) | style      | "unless the law, usually through earlier cases, had already made clear…"                                                                             |
| "Reads no … map, or case file" contradicted scanning staged case and map edits and `--all`                                                     | structural | The check opens no library record and does not load the map or case front matter as data; it scans their text like any other file (design and notes) |

## Nits applied

"Lost claims show…"; Monell glossed as a claim against the city; "for each defendant"; review rules cover steps 3 and 5; the configuration-error line names no library path and names a case file by its repository path; unconfirmed ids use the docket's posture or `ruling`; the worked example says fields are omitted.

## Nits carried

`qi-granted` not on the Claims Dismissed or Lost hub (appellate QI grants left off, fails safe); "QI Split" outranks a final win in titles; "Final wins" heading; `--out` kept; `limited` read twice; the single-readings list is not exhaustive; step 4's log-line update for a replaced source.
