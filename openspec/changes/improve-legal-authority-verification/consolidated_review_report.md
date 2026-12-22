# Consolidated review report: improve-legal-authority-verification

Mode: consolidated, all rubrics (stages 5-9), one pass. Stage reports: `zoom_out_report.md`, `comprehension_report.md`, `critic_report.md`, `intermediate_zoom_out_report.md`, `implementation_readiness_report.md`. The owner approved two scope cuts after stage 8 and asked for one fix pass with no further review rounds. Every action below is applied.

## 🔴 Blockers

| #   | Action                                                                                                                                                               | Status  |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| B1  | Hooks load `.env` and run the script by toplevel path, with shebang, mode 100755, and the node-not-found exit; add a hook test with `AUTHORITIES_DIR` only in `.env` | Applied |
| B2  | Commit boundaries: Tasks 1-4 are preparatory commits (design now allows it); Tasks 5-7 are one cutover commit including the rewritten a11y spec                      | Applied |
| B3  | Build-independence check: `.env` already exists and holds the Sentry values; CI's build (no `.env`) proves independence                                              | Applied |

## 🟡 Majors

| #   | Action                                                                                                                                                                                          | Status              |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| M1  | One home per rule: notes add detail only; design governs; plan cites notes; duplicated sections retitled or deleted; truncated lead-ins fixed                                                   | Applied             |
| M2  | Cut cross-page machinery to `reversed` only: `later-ruling`, Mirror pass, stale removal, cascade, and their log fields removed; cases with 3+ pages merged                                      | Applied (owner cut) |
| M3  | Cut the library report to `--fields <slug>`: comparison, status, suggestions, `authority-map.json`, `--out`, step-4 reconciliation, most fixtures moved to `library-authority-writer`           | Applied (owner cut) |
| M4  | Appellate defense wins on the merits: two rows added (`dismissed`, `summary-judgment-for-defense`) and a test                                                                                   | Applied             |
| M5  | Legal copy: district rulings bind no court in another case; QI standard is a constitutional right; consensus and obvious-violation routes; Monell custom and policymaker; QI-denied description | Applied             |
| M6  | "Precedential" defined in the glossary                                                                                                                                                          | Applied             |
| M7  | Proposal: two-reading claim calibrated; state hub routes may change; library lookup scope                                                                                                       | Applied             |
| M8  | Deciding reading sees values unlabeled and in random order; disagreement rate and cost in the first batch's commit; model-unavailable rule                                                      | Applied             |
| M9  | Approach B rejection states its trade-off                                                                                                                                                       | Applied             |
| M10 | Step numbering: "Step N" means Migration Plan step N; references prefixed                                                                                                                       | Applied             |
| M11 | Plan interfaces match the notes: `isPersonalStorage`, `caseTitle(name, citation, court, tags, outcomes, maxLength)`, `dockets`/`samePart` exports, `id` field kept, `makeCaseSchema` builder    | Applied             |
| M12 | Task 10 follows the notes' Order (1)-(10), start-up checks, hooksPath, lychee, commit-message contents                                                                                          | Applied             |
| M13 | Tests: court check parses `yaml`; `checkCrossPage` pure function tested on synthetic pages; self-skipping content test; `readCases()` maps old shape; tasks point at the notes Test Plan lists  | Applied             |
| M14 | Fifth Circuit derived-state a11y assertion cut (unit test covers it); Young assertion checks entry count only                                                                                   | Applied             |
| M15 | `check-courtlistener-links.mjs` left unchanged                                                                                                                                                  | Applied             |
| M16 | Task 6 Step 2 lists each file's change and cites its File Changes row                                                                                                                           | Applied             |
| M17 | Spec fixes: label short-name rule, no-source scenario allows `docket-entry`, QI scenario, later treatment kinds, lookup spec rewritten                                                          | Applied             |

## 🟢 Nits applied

Later-history exclusion list unified (costs, certiorari dismissed as improvidently granted); § 1915A; survived-dismissal intro; dismissed-hub intro; article sentence; 🏛️ glyph removed; broken `||` table cell; unconfirmed-published contradiction; `$HOME` probe expanded; privacy check replaces the narrow grep; Git Town parent named; `.ts` import extension; `ORDINAL_TO_SLUG` deletion; AGENTS.md `core.hooksPath` rule; script-definition wording; run commands added to steps.

## Rejected (with reason)

| Finding                                                              | Reason                                                        |
| -------------------------------------------------------------------- | ------------------------------------------------------------- |
| Catalyst F1 cross-page `supersedes` and a case-group timeline        | Replaced by the cut (M2)                                      |
| Catalyst F3 `review-inputs.mjs` tool                                 | One rule instead: both readings receive the same fetched text |
| Catalyst F2 full log-versus-front-matter test                        | Step 5 already requires a log line for every decision         |
| Catalyst F5 reader watchdog                                          | Moot after the report cut                                     |
| Design critic #3 `--out` hardening                                   | `--out` removed (M3)                                          |
| Design critic #6 "Partly Dismissed" label                            | "Survived Dismissal" on a partial dismissal is accurate       |
| Structural M8 spec requirements for mirror passes                    | Mirror pass removed (M2)                                      |
| Remaining style nits (QI Split wording, glossary state-court detail) | Left to task 1.20's style review of reader copy               |

## Traceability

| Raw finding                                                         | Action |
| ------------------------------------------------------------------- | ------ |
| ZO-4, F4, Comp-3, Readiness B1, Codebase B2                         | B1     |
| Comp-4, Style-9 B1, Readiness M1, Codebase M4, M6, F7               | B2     |
| ZO-10, Comp-15, Style-9 M10, Codebase B1, Readiness N3              | B3     |
| ZO-1, ZO-9, F6, Style-7 M8, Structural M2, Stage 8 A1               | M1     |
| ZO-3, F1, Design #5, Design nit 11, Stage 8 A2                      | M2     |
| ZO-2, Design #3, F5, Stage 8 A3                                     | M3     |
| Design #1, Stage 8 D                                                | M4     |
| Style-7 M1-M5                                                       | M5     |
| Style-7 M6                                                          | M6     |
| Style-7 M7, Design #2                                               | M7     |
| Design #4                                                           | M8     |
| Design #5                                                           | M9     |
| Comp-6, Comp-7, Structural M1, Design nit 7, Style-9 M4             | M10    |
| ZO-6, Comp-5, Readiness N1, M10, Codebase M1-M3, M10                | M11    |
| Comp-2, Readiness M3, Style-9 M13, M14                              | M12    |
| Readiness M5-M8, Codebase M7-M9, Style-9 M6, M7, M15, Structural M5 | M13    |
| ZO-5, ZO-8, Comp-13, Structural M6, Readiness M2, M4, Codebase M5   | M14    |
| ZO-7, Readiness M11, Codebase M11                                   | M15    |
| Readiness M9                                                        | M16    |
| Structural M7, Comp-14, Design nits 8-9, Structural N13, Style-7 M2 | M17    |
