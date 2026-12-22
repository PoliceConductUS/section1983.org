# Goldfish review report: loop 2, round 13

Document: `design.md`, with `implementation-notes.md`. Reviewers: design critic, structural, implementation readiness, codebase details, zoom-out, comprehension, style.

**Result: not clean.** No Blocker.

| Reviewer         | Major |
| ---------------- | ----- |
| Structural       | 0     |
| Zoom-out         | 1     |
| Comprehension    | 1     |
| Codebase details | 1     |
| Readiness        | 2     |
| Design critic    | 2     |
| Style            | 3     |

## Resolutions

- **`later-ruling` before the in-force state is final (comprehension, zoom-out).**
  - The Cross-page pass now runs in two steps. First, `reversed` entries are set, newest later ruling first. Then the Mirror pass runs. Last, `later-ruling` entries are added against the final in-force state (Order items 5 to 7).
  - A stale `later-ruling` entry is removed and logged as `cross-page=removed:`. It no longer counts as a broken cross-field rule.
- **Cleanup when a decision becomes unconfirmed (design critic).** Before a decision is set `unconfirmed`, every `reversed` and `later-ruling` entry that names it, on any page, is removed, and items 5 to 7 rerun. A content test rejects a `reversed` entry that names an unconfirmed ruling.
- **Undoing a ruling across pages beyond appellate reversal (design critic).** `reversed` now means "a later ruling on another page that the Supersession table would list", which covers trial-court vacaturs and amended complaints. There are still four kinds. A test for an amended complaint across two pages was added.
- **`supersedes` naming other pages (readiness).** The reading inputs are split. This page's decisions are ones `supersedes` may name. Other pages' decisions are given for context only. The `supersedes` row now says "on the same case page".
- **Uniqueness key (readiness and style as Major; four others as Minor).** The schema rejects duplicate (`kind`, `case`, `decision`) entries, comparing `decision` as written. A content test resolves an unset `decision` to the named page's headline. The File Changes row and the Test Plan match, with an accept case added.
- **`/c/` citation links (codebase details).** A new **CourtListener clusters** rule resolves these links with `citation-lookup`, rewrites them to `/opinion/<id>/<slug>/`, and fails the identity check when the citation matches no cluster or several. The endpoint was added to the start-up check. A non-CourtListener source gets its cluster by citation lookup, or logs `no-cluster` when none matches.
- **Token claim (style).** The claim now covers only userinfo and query strings. A token in a URL's path or fragment is listed under Privacy leak.
- **Two-readings coverage claim (style).** The mitigation now lists only the fields that are read twice. The residual names `later-ruling`, the Mirror copies, and docket-based `supersedes`.

## Minors applied

- The Mirror pass reaches every page in the case. A three-page vacatur test was added.
- `decision` is required when the named page has several decisions.
- `later-ruling` entries show their note and link.
- From step 2 on, `AUDIT-INSTRUCTIONS.md` is the operative text for reviewers.
- The step 4 source swap is limited to `docket-entry` and `unknown` sources.
- The migration script uses `courts.ts` to decide what counts as a circuit court.
- The review log has a `cross-page-reading` field. `cross-page` and `mirrored-from` are lists. Lines are sorted by slug, then decision order, and the meaning of `holding=rewritten` is defined.
- `cwd` was dropped from the report's `run`.
- The state hub File Changes row now names `introLink` and the dropped fallbacks.
- Test Plan:
  - scenarios split into their own bullets;
  - the Shared remand ruling bullet names which test checks what;
  - the "Decisions library" heading was renamed;
  - Build independence names `astro build`.
- Wording fixes: the reading-prompt order, the repeated pointer and exit rules in Decision 7, the privacy guard rationale, the Scale hedge, the reviewer parenthetical, and comma splices.
