# Goldfish review report: loop 2, round 11

Document: `design.md`, with `implementation-notes.md`. Reviewers: design critic, structural, implementation readiness, codebase details, zoom-out, comprehension, style.

**Result: not clean.** No Blocker.

| Reviewer         | Major |
| ---------------- | ----- |
| Structural       | 1     |
| Zoom-out         | 1     |
| Comprehension    | 1     |
| Style            | 2     |
| Readiness        | 2     |
| Codebase details | 2     |
| Design critic    | 3     |

## Resolutions

- **Source-finding order (structural, comprehension, style, readiness, codebase details).** Decision 8 has one **Order**: find the source and run the identity check; history check and treatment search, then split the case into entries; posture, then rename ids; readings, oldest decision first; cross-field rules; Mirror pass; holding check; headline and state tag; `opinionUrl` and `sourceKind`, then link checks; the log. Step 3 follows it.
- **Glossary splitting a list (style).** The glossary moved ahead of the list, and its bullets have headings.
- **Treatment terms too broad (zoom-out) and prompt size and `cites:` ids (design critic).** The search uses opinion ids from `sub_opinions` and a narrower term list. Up to 20 hits pass to the readings as excerpts, and the full text is read only for a possible overruling. A start-up check confirms that a search for Saucier returns Pearson. Capped searches are listed in the commit message.
- **Cross-page id references and renames (design critic, readiness, codebase details).** All pages in one case are reviewed in the same batch. A rename updates every reference to the old id in the same commit.
- **Circuit hub note (codebase details).** Decision 3 gives replacement text for the `note` in `src/pages/cases/circuit/[circuit].astro`, with the pre-1996 Fifth Circuit clause.
- **Prettier paths (codebase details).** The migration runs Prettier with `cwd` set to the repository root.

## Minors applied

- `SEPARATE_RULINGS` signature and rows; `reportedCitation` matching for citations.
- Marker punctuation, the suggested-folders sentence, the dismissed-ruling intro, the state hub intro, and Goals and Non-Goals wording.
- Sync step 5 uses `$(git merge-base HEAD origin/<parent>)`.
- The always-sleeps test sets `readTimeoutMs: 200`; the unreadable count is per distinct folder.
- Log template field order matches the field list.
