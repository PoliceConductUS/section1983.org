# Stage 8: Intermediate Zoom Out report

Target: `review_bundle.md` (full file), read with the stage 5-7 reports. Reviewer: zoom-out. Verdict: REVISE (no Blockers; six Majors).

## A. Shared root causes

- **A1 (Major): three normative texts, and a plan that restates instead of citing.** Line 98 makes the notes binding; lines 846-1194 repeat the design; the plan restates commands and signatures. This one cause produces most earlier findings (hook command, interface names, Task 10 order, step numbering, truncated sections, label spec, the unconfirmed-published contradiction). Fix: one home per rule; delete the duplicated "full text" sections; the plan cites notes sections and File Changes rows instead of restating; extend line 98's precedence to the plan; align `tasks.md` section 2 numbering with Migration Plan step 2.
- **A2 (Major): cross-page undoing is the largest cost and error source, and no audit problem needs it.** Groups are rare and only across courts (the duplicate test passes with empty `SEPARATE_RULINGS`). Fix (a cut): count the groups; keep `reversed` (two readings); drop `later-ruling`, the Mirror pass, stale-entry removal, the rerun cascade, and their log fields; accept the missing cross-page defense note; merge any group of three or more pages.
- **A3 (Major, YAGNI): the library report exceeds the goal.** Its only link to the goal is a `storage.uri` becoming an `opinionUrl`. Fix: keep `read-source.mjs` and `--fields <slug>` (masking, timeout); move the comparison, status, suggestion scan, `authority-map.json`, step 4, `--out`, and fixtures to `library-authority-writer`; rewrite Goal line 109 and proposal line 37. Owner confirmation needed, since line 109 sets the goal.
- **A4 (Major): hooks skip the library-path check.** Fixed by A1 plus a test that `AUTHORITIES_DIR` set only in a temporary `.env` is refused.

## B. Earlier fixes to reject or replace

1. Catalyst F1 (cross-page `supersedes` + group timeline): reject; use A2.
2. Catalyst F3 (`review-inputs.mjs`): reject; one sentence that both readings receive the same fetched text.
3. Catalyst F2 (log-vs-front-matter test): narrow to a presence check (every decision id has a log line by step 5).
4. Catalyst F5 (reader watchdog): reject; moot under A3.
5. Design critic #3 (`--out` and suggestion rules): replace with A3; extending the privacy check would reopen its settled scope.
6. Design critic #6 ("Partly Dismissed"): reject; "Survived Dismissal" on a partial dismissal is accurate.
7. Structural M8 (spec rules for mirror passes): decide A2 first, then narrow the capability description.
8. Structural M6 / ZO-5 (Fifth Circuit a11y assertion): cut it; the unit test covers derivation. Young: assert entry count only.
9. ZO-10 / Comp-15 (no-`.env` build): rely on CI. ZO-7: accept.
10. Comp-1 (Git Town): name the parent branch in one sentence only.
11. Design critic #4: accept unlabeled random-order values and a disagreement rate; one sentence on model retirement.

## C. Conflicts

F1 vs ZO-3 (choose ZO-3/A2); structural M8 vs A2; design critic #3 vs ZO-2 (choose ZO-2/A3); Comp-2 should follow A2; proposal line 67 "no route added or removed" is false under design critic #2 and A2 — fix once with the no-redirect policy; style M7 is a rewording only, add no readings; design critic #4 must keep the deciding reading final; catalyst F2 reads only the repository, so no CI library dependency.

## D. Remaining Major most threatening the goal

Appellate defense wins on the merits miss "Claims Dismissed or Lost" (design critic #1). Fix: add appellate rows "holds the complaint fails to state a claim" → `dismissed` and "holds the defendants are entitled to summary judgment" → `summary-judgment-for-defense`; one test. Reject adding `reversed-for-defense` to the hub (a defense vacatur would then list as a lost claim). Close behind: style M2-M5 legal copy.

Delivery risk: about 300 decisions through up to 12 passes. A2, A3, and B3 are the cuts that make the review likely to finish.

## E. Nits

Unify the later-ruling exclusion lists (211 vs 897); fix `||` at 1091; drop each source H1 when bundling; the dangling lead-ins go away under A1.
