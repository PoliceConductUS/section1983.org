# Goldfish Annotated Review Report: Round 43

Status: CLEAN (first of two after the round-41 restart). No Blocker or Major from any reviewer.

Target: `design.md` (638 lines, after round 42). Structural 16 Nits, readiness 11, design critic 15, codebase 13.

## Applied after the round (safe Nits)

- Sync: `git town sync` runs only when the shared local parent ref also equals `origin/<parent>`; if it is ahead, wait for its agent to push, then fetch and repeat.
- The key-line regex is stated as case-sensitive (a case-insensitive match would refuse an existing brainstorm line).

## Declined Nits

Long paragraphs and table cells, unlabeled link-check paragraph, fixtures placement, split bullets, near-duplicate test labels, File changes order, diagram, escaped-pipe note, non-http finding wording, Dismissed Claims copy, tag fallback in titles, `sourceKind` pairing in `caseSchema`, step references before definition, attribution, note precedence on mixed decisions, "circuit" qualifier, lookup map keys, function signatures, `supersedes` uniqueness, docket shape, review log field placement and format, `--slugs` raw-text scope, encoding scope, short HOME, `--fields` configuration exits, unclearable R&R pending, `other-ruling` scope, reader exit codes, state hub tag copy, signed URLs, rewrite method, remotes with no tracking refs, `artifact.canonical`, scanner alternatives, homepage court count, URL terminators, key variants, token qualifier, hook hint, revert hooks, hook failure modes, fixture globs, unnamed fixture folder, line-615 wording, unverified counts and API details. Carried to writing-plans.
