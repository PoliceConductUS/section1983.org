## Why

An audit of PR #16 found that 183 case pages link no opinion, that state hubs call district and unpublished decisions "binding precedent", that `plaintiff-won` mixes remands with verdicts while 90 cases carry no outcome tag, and that a case with several rulings has one date and one holding. Readers use these pages to judge what a ruling means for their own case, so each page has to show what each ruling decided, which court decided it, and where to read it. The owner's private research library holds a folder for most cases; a local lookup lets review use a public opinion URL the library already records. Comparing the whole site with the library is the follow-on change `library-authority-writer`.

## What Changes

**Case data**

- From: one set of decision fields per case page (`citation`, `court`, `dateDecided`, `docketNumber`, `courtlistener`, `holding`) and outcome tags mixed with topic tags.
- To: a `decisions[]` list in front matter, each decision with its own id, court, date, docket, posture, outcomes, `published` flag, holding, source link, supersession, and later treatment.
- Reason: a case's rulings differ in date, court, outcome, and source.
- Impact: breaking. The old fields, the `courtlistener` field, and the tags `plaintiff-won`, `qi-granted`, `qi-defeated`, `case-dismissed`, and `survived-mtd` are removed with no compatibility layer. Old filter links such as `?tags=qi-defeated` show an empty result.

**Court labels**

- From: state hubs and the State filter call results "binding precedent".
- To: every decision shows its court level and, where it applies, its publication status, linked to a new glossary section; a new Court filter selects by level.
- Impact: non-breaking for URLs; reader copy changes.

**Outcome hubs, titles, and search**

- From: hubs, titles, and search built on outcome tags.
- To: built on in-force outcomes of each decision. `/cases/topic/plaintiff-won/` becomes "Rulings for the Plaintiff", grouped as final wins, appeals won, and motions won or survived; `/cases/topic/dismissed-cases/` becomes "Claims Dismissed or Lost". Hub URLs stay.

**Case page**

- To: a decision block lists every ruling, and each ruling links its opinion or docket entry, or says "We have not found a public copy of this ruling." with a link to the contact form.

**Library lookup (local only)**

- New `npm run authorities:check -- --fields <slug>`: a read-only lookup of the citation, docket, and source URL in a case's library folder, with private URLs masked. It never runs in CI and never writes to the library.

**Privacy check**

- New `scripts/privacy-check.mjs` and git hooks that refuse commits and merges holding the home folder, the library location, the cloud-sync folder prefix, or the CourtListener token.

**Review workflow**

- Outcomes, `published`, `supersedes`, and later-treatment entries are classified by two independent model readings, with a deciding reading on disagreement. Other fields (posture, headline, state tag, source) are single readings. Every value is logged in `docs/case-review-log.md`.

## Capabilities

### New Capabilities

- `case-decision-records`: the `decisions[]` front matter, its schemas, outcome values, supersession, later treatment, outcome states, and the headline decision.
- `court-level-labels`: the court table, publication rules, precedential split, decision labels, and the glossary section that explains them.
- `case-outcome-hubs`: outcome-based topic hubs, the Rulings for the Plaintiff grouping, circuit and state hub copy, titles, duplicates, and search keywords.
- `case-page-decisions`: the case page header, decision block, source links, and the not-found contact prompt.
- `case-library-filters`: the `/cases/` Outcome and Court filters and the changed State and Legal basis groups.
- `library-authority-report`: the local read-only lookup of a case's library folder.
- `repository-privacy-check`: the privacy check script and the git hooks that run it.
- `case-review-workflow`: the migration, review rules, two-reading classification, and review log.

### Modified Capabilities

None. `openspec/specs/` holds no specs yet.

## Impact

- **Content collections:** `cases/*.md` (all 289 files migrated, then reviewed); `terms-and-concepts-content/binding-precedent.md`; one article.
- **Routes:** `/cases/`, `/cases/[slug]/`, `/cases/topic/*`, `/cases/circuit/*`, `/cases/state/*`, `/statute-of-limitations/[state]/`, `/search.json`. State hub routes may be added or removed as membership changes, and a case with three or more pages is merged into one; removed URLs are not redirected.
- **Code:** new `src/lib/case-schema.ts`, `src/lib/courts.ts`, `src/lib/case-decisions.ts`, `src/lib/personal-storage.ts`; changes to `src/content.config.ts`, `src/lib/case-hubs.ts`, `src/lib/case-hub-index.ts`, `src/lib/seo.ts`, `src/layouts/Case.astro`, `src/layouts/CaseHub.astro`, and the case pages.
- **Workflow commands:** new `npm run authorities:check` and `npm run privacy:check`; git hooks in `.githooks/` enabled with `git config core.hooksPath .githooks`.
- **Dependencies:** `yaml` devDependency.
- **External systems:** the CourtListener v4 API during review, with the owner's token in the untracked `.env`. The build has no dependency on the library.
