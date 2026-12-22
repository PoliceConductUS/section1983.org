# Goldfish review report: loop 2, round 4

Document: `design.md`, with `implementation-notes.md`. Reviewers: design critic, structural, implementation readiness, codebase details, zoom-out, comprehension, style.

**Result: not clean.** Zoom-out was clean, with Minors only. Style 5 Majors, comprehension 1, structural 2, design critic 1, readiness 2, codebase 2.

## Resolutions

**Shared Majors**

- **Circuit state-tag test fails at step 1.** Four reviewers found this: 16 or more Fifth Circuit cases lack a circuit state tag, so the step-1 content test failed. Following zoom-out's derivation proposal:
  - circuit-state membership is now derived at build time from the headline decision's court;
  - `hubCaseFromEntry` adds the derived states to `HubCase.tags`, and the `/cases/` cards use the same list;
  - stored tags are left alone;
  - the step-3 tagging rule and the content test are removed, and a hub test checks the derivation.
- **Rollback.** Three reviewers found the procedure contradicted its own claims. Rollback is now closing the pull request.

**Readiness**

- By-hand privacy checks use a new `npm run privacy:check` that loads `.env`.
- A run that prints either "skipped" warning does not count.
- Step 5 runs the check before the pull request is marked ready.

**Comprehension**

- The report rules now cover non-headline decisions, not only earlier ones.
- The finding is renamed "Folder holds another decision".
- New `headline-first` fixture.

**Style (reader-facing copy)**

- Plaintiff hub intro: says which rulings stop counting and why.
- State hub intro: states exactly what a precedential circuit decision binds.
- State hub note: says "main ruling".
- Court help text: covers rulings listed on the case page.
- Glossary state-law paragraph: second person, and federal courts follow state appeals courts unless convinced otherwise.
- Copy Minors adopted:
  - the article sentence;
  - the `introLink` label;
  - the unpublished, publication-not-confirmed, and superseded glossary items;
  - "district court denial";
  - Appeals won text;
  - "You can filter cases six ways:";
  - "police behavior";
  - the parallel unknown-outcome note;
  - the pre-1996 parenthetical dropped on undone decisions.

**Minors adopted**

- `isSuperseded` returns the marker or `false`. "Overruled" also shows when an overruling lists every outcome.
- `decisionBlockModel(decisions, caseTitle)` returns `headerSource` plus entries, and every entry in a multi-decision block carries its source.
- `groupPlaintiffRulings` takes content collection entries.
- The lookup maps are rekeyed explicitly. Outcomes are lookup keys only.
- A hover rule is added for `tag-chip--outcome`.
- Decision 8 and review-log changes:
  - the fourth reading is removed: a cross-field schema break goes straight to the `unconfirmed` fallback;
  - the unconfirmed whole-decision `supersedes` rule matches Decision 1;
  - the report-and-recommendation holding says the district judge's ruling is unknown;
  - fallback opinions count as primary sources;
  - `identity=none` with `source=none`;
  - a re-review replaces the earlier log line;
  - `SEPARATE_RULINGS` stays, with a rule for adding pairs.
- Schema rule changes:
  - `outcomes` is exempt on `unconfirmed` decisions;
  - the `opinionUrl` row covers docket entry pages that carry order text;
  - `storage.courtlistener.com` URLs are rejected;
  - holdings follow `README-STYLE.md`.
- Privacy check:
  - library segments are flagged only next to a `/`;
  - `--no-renames` is added;
  - `+++` lines count as headers only before the first `@@`;
  - the token notice goes to stderr.
- Report changes:
  - exact terminal line templates;
  - `--fields` forms for not found, missing, and unreadable;
  - `--out` takes an absolute path;
  - status counts exclude non-headline decisions with no folder;
  - new `mapped-missing` fixture;
  - `earlier-decision-match-2025` named.
- CourtListener tests and fixtures:
  - successful `/c/` lookup, missing citation, malformed `/c/`, missing docket, attachment page, `storage.courtlistener.com`;
  - `run` with a dummy token, and `--slugs` scope.
- Wording fixes:
  - "case library" and "library" are defined;
  - `caseSchema` runs until step 5;
  - `STATE_HUB_MIN` is located;
  - the migration runs on syncs only until step 5;
  - "which the owner accepts" dropped.

Privacy grep over both change folders: no matches.
