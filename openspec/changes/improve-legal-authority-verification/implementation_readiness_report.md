# Stage 9: Implementation Readiness report

Target: `review_bundle.md`, DetailedRange 1967-2242 (the plan), with lines 1-1966 as the spec. Reviewers: implementation readiness, codebase details, style.

## Style reviewer

Verdict: REVISE (one Blocker; fourteen Majors).

1. **Blocker:** Task 7's commit contradicts itself. Task 5 says Tasks 5, 6, 7 land as one cutover commit; Task 6's `git add` has no `tests/` path; Task 7 commits on its own; the design puts the a11y spec in the cutover. Fix: add `tests/a11y` to Task 6's commit and drop Task 7's commit, or say Task 7 is separate.
2. **Major:** the preparatory-commit deviation (Tasks 1-4) is buried in a Task 1 parenthetical; move it to Global Constraints.
3. **Major:** `OUTCOMES`/`POSTURES` listed as both consumed and produced (Tasks 2, 3); list under Task 2 Produces.
4. **Major:** "step 4/5" is ambiguous against task-local steps (2055, 2237-2242); write "Migration Plan step N".
5. **Major:** the migration CLI test names no fixtures and the CLI has no directory argument (2109-2112).
6. **Major:** the Task 1 court regex breaks once `court:` moves under `decisions[]`; parse with `yaml`.
7. **Major:** two skip mechanisms for the content tests (2113 conditional vs 2166 manual); choose one.
8. **Major:** Task 7 Step 2 mixes fail-then-pass in one PASS step; split.
9. **Major:** reader-copy source of truth names only `design.md`, but Task 6 takes filter copy from the notes; name both.
10. **Major:** "No `.env` exists yet" unchecked (2168); confirm absence or move aside.
11. **Major:** `$HOME/x` ambiguous (2202); write the expanded path.
12. **Major:** the `/Library/` grep is too narrow for "shows no library location" (2203); run the privacy check instead.
13. **Major:** Task 10 Step 1 omits confirming `core.hooksPath` and updating `lychee.toml`/`lychee.ci.toml`.
14. **Major:** "cost per case" has no unit.
15. **Major:** design Test Plan groups "Cross-page" and "Specific sequences" have no task.
16. **Nits 16-29:** `reportedCitation` is existing, not Task 5; `DecisionData` vs `Decision`; three names for the label table; Run steps without commands; "every task names its decision" overstated; "never touch the build" imprecise; Review Focus item 1 "or none" has no test; script-definition wording; undefined "the defense test", "the contract", "the starting list", "four private forms"; script change hidden in a `package.json` parenthetical; models not named in Task 10; unnamed `src/lib` files in Task 2's commit.

## Implementation readiness reviewer

Verdict: not ready (one Blocker; eleven Majors).

1. **Blocker B1:** hook command drops `--env-file-if-exists=.env` and the toplevel path, shebang, mode 100755, and node-not-found exit. Fix: copy the notes' command; add `README.md`; add a hook test with `AUTHORITIES_DIR` only in a temporary `.env`.
2. **Major M1:** commit structure contradicts the one-commit cutover, and the a11y spec uses removed tags, so a cutover without Task 7 leaves CI red. Fix: fold Task 7 into the cutover commit; record the preparatory commits in the design.
3. **Major M2:** the Fifth Circuit derived-state assertion cannot pass in step 1.
4. **Major M3:** Task 10 contradicts the notes' Order (1)-(12) and omits id renaming, broken rules, start-up checks, owner-hold mechanics, capped-search list, and recording cost in the commit message.
5. **Major M4:** Young assertion assumes the superseded reading.
6. **Major M5:** cross-page content checks run only on real cases, which have no `laterTreatment` at cutover; make them a pure function tested on synthetic pages.
7. **Major M6:** Task 5 expects `test:cases` to pass while cases are still old-shape.
8. **Major M7:** the court regex stops matching after migration; parse with `yaml`.
9. **Major M8:** test lists are subsets of the notes' Test Plan; point each task at its Test Plan section.
10. **Major M9:** Task 6 Step 2 packs ~15 files into a sentence and omits File Changes rows; cite each row.
11. **Major M10:** Task 5 does not export `dockets`/`samePart` that Task 9 needs.
12. **Major M11:** file lists miss `case-decisions.ts` in Task 2 and the test file in Task 6; the check-courtlistener clause is an unapproved change.
13. **Nits:** names differ from notes (`isPersonalStorage`, `caseTitle`, `id` vs `slug`); `caseSchemaFinal` cannot `extend` a refined schema; no-`.env` assumption; AGENTS.md omissions; weak location grep; unnamed migration fixtures.
