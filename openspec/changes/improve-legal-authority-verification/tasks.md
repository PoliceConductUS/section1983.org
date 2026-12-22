## 1. Cutover (one commit; Migration Plan step 1)

- [ ] 1.1 Add the `yaml` devDependency and the new npm scripts listed in `implementation-notes.md`
- [ ] 1.2 Create `src/lib/courts.ts` with every court in `cases/` and tests for levels, short names, circuits, and `published` rules
- [ ] 1.3 Create `src/lib/personal-storage.ts` with the host list and its tests
- [ ] 1.4 Write failing schema tests for every Decision 1 rule, then create `src/lib/case-schema.ts` with `caseSchema` and `caseSchemaFinal` until they pass
- [ ] 1.5 Write failing tests for headline, outcome states, supersession rows, notes, superseded marker, grouping, filter levels, and labels, then create `src/lib/case-decisions.ts` until they pass
- [ ] 1.6 Write `scripts/migrate-case-decisions.mjs` and its test (tag mapping, each `published` rule, unchanged second run)
- [ ] 1.7 Run the migration over all 289 case files and point `src/content.config.ts` at `caseSchema`
- [ ] 1.8 Update `src/lib/case-hubs.ts` and `src/lib/case-hub-index.ts`: outcome hubs, grouping, derived states, `circuitForCourt` from the court table, rekeyed lookup maps, and Decision 3 hub copy
- [ ] 1.9 Update `caseTitle` in `src/lib/seo.ts` and `scripts/seo.test.mjs` for in-force outcomes and the QI Split rule
- [ ] 1.10 Update `src/layouts/Case.astro`: header from the headline, source link, not-found contact prompt, decision block, outcome chips, derived state links
- [ ] 1.11 Update `src/layouts/CaseHub.astro` for the grouped Rulings for the Plaintiff hub
- [ ] 1.12 Update `src/pages/cases/**`, `src/pages/index.astro`, `src/pages/statute-of-limitations/[state].astro`, `src/pages/articles/[...slug].astro`, and `src/pages/search.json.ts` to read decisions; add the Outcome and Court filters and the new help text
- [ ] 1.13 Add `tag-chip--court` and outcome-chip hover styles to `src/styles/global.css`
- [ ] 1.14 Update `scripts/lib/case-duplicates.mjs` and `scripts/case-duplicates.test.mjs` for per-decision comparison and the `SEPARATE_RULINGS` exemptions
- [ ] 1.15 Create `scripts/case-decisions.test.mjs` with the cross-page content checks
- [ ] 1.16 Delete `scripts/remap-tags.mjs`
- [ ] 1.17 Add the "How this site labels courts" glossary section and the "published" wording to `terms-and-concepts-content/binding-precedent.md`; replace the win-rate paragraph in the article and on `/cases/`
- [ ] 1.18 Update `tests/a11y/case-filters.spec.ts` for the Outcome and Court filters, the grouped hub, and chips
- [ ] 1.19 Update US-100 in `USER-STORIES.md` and `requirements.md`; add the CourtListener token note to `README.md`
- [ ] 1.20 Review changed reader copy against `README-STYLE.md` and fix violations
- [ ] 1.21 Run `npm run validate`, `npm run lint`, and `npm run build`, confirm `astro build` passes with no `.env`, commit, and sync

## 2. Report and privacy check (Migration Plan step 2)

- [ ] 2.1 Add `AUTHORITIES_DIR` and `COURTLISTENER_API_TOKEN` to the untracked `.env`
- [ ] 2.2 Write failing tests for each flagged form, scan mode, skip, exit code, and the three hooks in a temporary repository; then write `scripts/privacy-check.mjs` and `.githooks/*` until they pass
- [ ] 2.3 Run the check by hand on the staged change and commit the privacy check, its test, and the hooks
- [ ] 2.4 Run `git config core.hooksPath .githooks` and confirm a throwaway staged line holding the home folder is refused
- [ ] 2.5 Confirm `requirements.md` and `scripts/AUDIT-INSTRUCTIONS.md` hold no library location
- [ ] 2.6 Write synthetic fixtures in `scripts/fixtures/authorities/` and failing tests for each status, comparison row, finding, exit code, `--fields` masking, the timeout stop, stderr isolation, the `--out` refusal, and an unchanged fixture library
- [ ] 2.7 Write `scripts/lib/read-source.mjs`, `scripts/authorities-check.mjs`, and an empty `scripts/authority-map.json` until the report tests pass; add the fixtures to `.prettierignore`
- [ ] 2.8 Remove the home-folder path from `docs/content-plan-from-skills-2026-09-05.md`
- [ ] 2.9 Rewrite `scripts/AUDIT-INSTRUCTIONS.md` with the lasting case rules (Decisions 1, 2, 4, 8) and the First, Second, and Deciding reading prompts; update `AGENTS.md` (case editing rule, no `--no-verify`) and `README.md` (hooks, offline library)
- [ ] 2.10 Run `npm run validate`, `npm run lint`, and `npm run build`; commit and sync
- [ ] 2.11 Run `npm run privacy:check -- --all` and confirm it exits 0 with no warnings
- [ ] 2.12 Run `npm run authorities:check` for the starting list

## 3. Case review (Migration Plan step 3)

- [ ] 3.1 Create `docs/case-review-log.md` with its line format
- [ ] 3.2 Review the first batch (one case and all pages in its case per unit): history check, treatment search, opinion URL with identity check, two readings and a deciding reading, holding check, single readings, cross-page and mirror passes; record its cost per case and report it to the owner
- [ ] 3.3 Review the remaining cases in batches, each one commit that confirms `core.hooksPath`, adds review-log lines, runs `npm run links:validate` and `npm run links:courtlistener`, updates `lychee.toml` and `lychee.ci.toml`, names held cases and dropped state hubs in its message, and is followed by the sync procedure
- [ ] 3.4 In Young's batch, add the Young two-entry assertion to `tests/a11y/case-filters.spec.ts`
- [ ] 3.5 Run `npm run validate`, `npm run lint`, and `npm run build` before each batch commit

## 4. Report reconciliation (Migration Plan step 4)

- [ ] 4.1 For each decision that does not Match, pick from its suggested folders, confirm from the public opinion, and set `folder` or `sameDecision` in `scripts/authority-map.json`
- [ ] 4.2 Replace `docket-entry` or `unknown` sources with a matched folder's public opinion URL after the identity check, and update those review-log lines
- [ ] 4.3 Record the remaining findings as the backlog for `library-authority-writer`

## 5. Finish (Migration Plan step 5)

- [ ] 5.1 Sync, then review every case with a decision that has no log line, including held cases
- [ ] 5.2 Re-run and reconcile `npm run authorities:check`
- [ ] 5.3 Switch `src/content.config.ts` to `caseSchemaFinal` and fix any case it rejects
- [ ] 5.4 Delete `scripts/migrate-case-decisions.mjs` and its test
- [ ] 5.5 Confirm `scripts/AUDIT-INSTRUCTIONS.md` matches Decisions 1, 2, 4, and 8
- [ ] 5.6 Run `npm run validate`, `npm run lint`, `npm run build`, and `npm run privacy:check -- --all`; check the pull request title and body by hand; mark the pull request ready
