# Stage 7: Critic review report

Target: `review_bundle.md`, FeatureRange 1-1966. Reviewers: design critic, structural, style.

## Structural reviewer

Verdict: REVISE (no Blockers; eight Majors).

1. **Major M1:** Migration Plan step numbers (2.1-2.7) do not match `tasks.md` numbers (2.1-2.12), and the notes cite step numbers ("step 2.2 commit", "step 2.5 removes"). Fix: renumber one side, or prefix every reference "Migration Plan step 2.x".
2. **Major M2:** the "full text" sections are truncated (lines 909 "switch to outcomes:", 913 "Group text:", 917 "is dropped:") though line 848 says the full text is kept. Fix: restore or point to design Decisions 3 and 4; qualify line 848.
3. **Major M3:** `||` in a code span breaks the table row at line 1091. Fix: escape or write "or".
4. **Major M4 (bundle only):** source H1 headings collide with the bundle's wrapper H2 headings. Fix: drop each source's H1 when bundling.
5. **Major M5:** tasks 1.2, 1.4, 1.5 write tests into `scripts/case-decisions.test.mjs`, which task 1.15 creates; task 1.3 names no test file. Fix: create the test file in 1.2; narrow 1.15 to the content checks.
6. **Major M6:** no task covers the step-3 Fifth Circuit derived-state a11y assertion required by the notes. Fix: add a task 3.x and add it to design line 574 and its File Changes row.
7. **Major M7:** the `court-level-labels` spec says every label ends with the short name; the Supreme Court has none and the pre-1996 label ends with a parenthetical. Fix: "includes the court's short name, except the U.S. Supreme Court".
8. **Major M8:** the `case-review-workflow` spec omits Decision 8 rules (pages in one case together, cross-page and mirror passes, broken rules, holding check, treatment search, `SEPARATE_RULINGS`, per-batch link checks). Fix: add requirements or narrow the proposal's description.
9. **Nits N1-N14:** wrong pointer for the hover rule (624); a Risks entry cited from the design exists only in the notes (886); the notes say an unconfirmed decision never counts as published, contradicting the Supreme Court of Texas rule (863); step columns in the notes' table disagree with the design (498, 507 vs 1073, 1090); decision list "1, 2, or 8" vs "1, 2, 4, 8" (1115); repeated token and stray punctuation (799, 1007, 640); redundant bold pseudo-headings (1068, 1125, 1176); the From/To pattern applied to only one proposal block; state hub copy listed under the wrong capability (53); unexplained 🏛️ glyph (412); task 1.1 pulls in step-2 scripts; task 3.5 comes after the commits it gates; task 4.2 omits "stays unconfirmed"; the no-source scenario fixes `unknown` though `docket-entry` is allowed; the dense `published` Required cell.

## Style reviewer

Verdict: REVISE (no Blockers; eight Majors). Legal statements checked and found accurate: 5th Cir. R. 47.5.3, Tex. R. App. P. 47.7 and 77.3, Supreme Court and circuit binding effect, interlocutory QI appeals, Erie order, and the cited case histories.

1. **Major M1:** "A district court ruling binds no other court" implies it binds its own court later; it binds no court in another case (Camreta v. Greene, 563 U.S. 692, 709 n.7). Fix glossary and QI-denied copy.
2. **Major M2:** "what the officer did was illegal" misstates QI; the test is a clearly established federal right (Davis v. Scherer). Fix copy and the spec scenario at line 1483.
3. **Major M3:** the clearly-established sources omit the robust-consensus route (Wilson v. Layne; al-Kidd) and the obvious-violation route (Hope; Taylor). Add a sentence.
4. **Major M4:** Monell reduced to "policy"; add custom and final policymaker.
5. **Major M5:** "officers lost qualified immunity" overstates a denial that is often appealable and can be raised again; reword the QI-denied description.
6. **Major M6:** "published" and "precedential" used interchangeably and "precedential" undefined; define once and align filter buttons with labels.
7. **Major M7:** the proposal says every decision is classified by two readings; several fields are single readings and no-source decisions get none. Calibrate the sentence.
8. **Major M8:** duplicated design text in the notes (same as zoom-out 1); retitle and keep only added detail.
9. **Nits N1-N11:** negative-first hub intros (324, 326); the not-found prompt mixes "ruling" and "opinion" (33, 401, 1550); outcome help sentence (743); filter instructions order (745); article sentence explains mechanics (340); "QI Split" label undefined (477, 1037); glossary clarity for unpublished, state high court, and state appeals (378-382); state hub should say state courts need not follow the circuit (395); screening should cite § 1915A too (268); formatting: `||` (1091), stray punctuation (640), dense `published` cell (186), step-number prefixes (563, 1106, 1190).

## Design critic

Verdict: Revise (no Blockers; six Majors). Repository claims checked and accurate: 106 of 289 cases carry `courtlistener`; the court table covers the district courts in `cases/`; `STATE_HUB_MIN = 10`; Node 26.15.1 supports `--env-file-if-exists` and `.ts` imports; CI runs `npm run validate`.

1. **Major:** defense wins on appeal on non-QI grounds list only `reversed-for-defense`, which no hub includes, so a case lost on appeal on the merits never reaches "Claims Dismissed or Lost". Fix: add defense-side rows to the appellate table (fails to state a claim gives `dismissed`; defendants entitled to summary judgment gives `summary-judgment-for-defense`), or add `reversed-for-defense` to the hub; add a test.
2. **Major:** the proposal says no route is added or removed, but step 3 tag cuts and derived circuit states can drop or add state hubs. Fix: say state hub routes may change; list before/after state hubs in the PR at step 5; state the no-redirect policy.
3. **Major:** the report's suggested folder names and `--fields` values come from the private library, not public sources, yet `--out` may write inside the repo and the privacy check does not cover them. Fix: refuse `--out` inside the repository; narrow the "public names" claim; add a rule that unmapped suggestions and `--fields` values never go into commits, logs, PR text, or the map until confirmed from a public opinion.
4. **Major:** the deciding reading uses the same model as reading 1 and sees attributed values. Fix: show the disputed values unlabeled in random order; report disagreement rates and which side the decider took in the first batch's cost report; state what happens if a model is retired mid-review.
5. **Major:** Alternative B (a separate decisions collection) is rejected in one clause without weighing the cross-page machinery A requires. Fix: state the concrete trade-off.
6. **Major:** title labels pick a plaintiff label for a mixed ruling (`[survived-dismissal, dismissed]` is titled "Survived Dismissal"). Fix: a neutral label such as "Partly Dismissed" when one decision has in-force outcomes on both sides at the same stage; add a test.
7. **Nits:** step-number mismatch (as structural M1); label spec "ends with short name" (as structural M7); the no-source scenario should allow `docket-entry`; the cost check has no named number for the owner's continue decision; mirror-copy completeness rests only on the log.
