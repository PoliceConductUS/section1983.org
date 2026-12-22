# Stage 5: Initial Zoom Out report

Target: `review_bundle.md` (full file). Reviewers: zoom-out, inventive catalyst.

## Zoom-out reviewer

Verdict: REVISE (no Blockers; five Majors).

1. **Major: two copies of the design rules.** `implementation-notes.md` keeps the pre-trim design text (bundle lines 846-1194), which overlaps almost every section of `design.md`; drift has started (Later-history exclusions at 211 vs 897), and the plan picked up names matching neither. Fix: keep one copy of each rule; delete "Design text moved here by the trim"; make the notes detail-only.
2. **Major (YAGNI): the library report exceeds this change's needs.** No audit problem needs the library comparison; the suggestion scan, `authority-map.json`, step-4 reconciliation, two findings, `--out` containment, ~35 fixtures, and the 30-item inventory serve `library-authority-writer`. Fix: (a) move them to that change and keep a `--fields <slug>` lookup, or (b) cut the report to status plus the comparison table.
3. **Major: cross-page treatment machinery is unsized.** `reversed`, `later-ruling`, cross-page readings, the Mirror pass, stale-entry removal, and the cascade exist for multi-page cases, but the bundle never counts them. Fix: count multi-page case groups in `cases/` and record it; if small, merge each group into one page, or keep only `reversed` set by the reviewer.
4. **Major: plan's hooks do not load `.env`.** Plan Task 8 runs `node scripts/privacy-check.mjs`; the governing File Changes row runs `node --env-file-if-exists=.env "$(git rev-parse --show-toplevel)/scripts/privacy-check.mjs"` with a "node not found" message. Without it the library-path and token checks are skipped. Fix: copy the governing command; add a refusal check on a synthetic `AUTHORITIES_DIR` segment; test that the env file is loaded.
5. **Major: plan's step-1 a11y assertion contradicts the design.** The derived Louisiana/Mississippi link assertion belongs to the step-3 batch that first leaves a Fifth Circuit case tagged only `texas` (File Changes row, bundle line 1098).
6. **Nit: interface drift** between plan and notes: `caseTitle` signature and argument order; `isPersonalStorageUrl` vs `isPersonalStorage`; Task 5 omits `dockets()` and `samePart()`.
7. **Nit:** the CourtListener link checker already matches every courtlistener URL; drop the plan clause that changes it.
8. **Nit:** the Young a11y assertion assumes the superseded reading before step 3 confirms it; assert two entries, and the marker only if the reading says so.
9. **Nit:** three copies of the review rules (Decision 8, notes, `scripts/AUDIT-INSTRUCTIONS.md`); make the instructions file operative from step 2.
10. **Nit:** the no-`.env` build check may run with a `.env` present; move it aside or rely on CI.

## Inventive catalyst reviewer

Verdict: changes recommended (advisory; no Blocker).

1. **Major F1: cross-page undoing is stored by hand as derived data.** `later-ruling` entries are mechanical, mirror copies can be missed with no test, and an unconfirmed later ruling on another page adds no note while one on the same page does. Fix: let `supersedes` name `<slug>#<id>` in the same case (replacing `reversed`), compute a case-group timeline at build time, and run the outcome helpers over the group; `later-ruling` and the Mirror pass disappear.
2. **Major F2: nothing checks the review log against front matter.** The log is the only evidence of two readings, but no test checks that each decision has a line or that logged values equal stored values, and `caseSchemaFinal` lands all at once in step 5 with hand fixes. Fix: a test that parses the log and, for each logged case, asserts one line per decision, equal values, and `caseSchemaFinal` passing.
3. **Major F3: mechanical review steps left to agent discipline.** Identity check, history and treatment queries, excerpt extraction, and the rate limit are deterministic, but each session redoes them, so the two readings may get different inputs. Fix: a local `scripts/review-inputs.mjs` that builds one cached input bundle per decision, throttled, and reports identity.
4. **Major F4: plan's hooks do not load `.env`** (same as zoom-out 4). Add a hook test with `AUTHORITIES_DIR` only in a temporary `.env`, and stage a library-path line in Task 8 step 7.
5. **Nit F5:** directory listings in the main process can still hang; one long-lived reader child with a watchdog would remove that.
6. **Nit F6:** the same rules live in three places; give each one normative home, or check shared tables are equal.
7. **Nit F7:** plan contradictions: `isPersonalStorageUrl` vs `isPersonalStorage`; `caseTitle` signature; Tasks 1 to 4 and 7 commit outside the one-commit cutover; the Task 1 court test reads `court:` by regex and breaks after migration (parse with `yaml`).
