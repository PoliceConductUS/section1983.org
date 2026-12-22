# Goldfish Annotated Review Report: Round 19

Status: resolved (auto accept: all PROPOSE FIX applied; no ESCALATE)

Target: `design.md` (616 lines, after round 18). Not clean: no Blockers; 2 Majors, both from implementation readiness. Design critic, structural, and codebase details found Nits only.

## Merged findings and resolutions

| #   | Severity | Finding                                                                                                                                                                                                                                                | Resolution                                                                                                                         |
| --- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Major    | What an `unconfirmed` decision counts toward contradicts the court, title, and search rules; its `supersedes` undefined. (design critic as Nit)                                                                                                        | Excluded from outcome-derived features only; court, citation, docket used; schemas reject `supersedes` on it; test.                |
| 2   | Major    | `git town sync` commits a merge before old-shape cases can be migrated; mixed-shape files.                                                                                                                                                             | Parent merged with `git merge --no-commit`, procedure run, merge committed, then `git town sync`; mixed-shape files fixed by hand. |
| 3   | Nit      | Unconfirmed holding rewritten; home-path pattern skips URL paths; more record keys and an anchored header canary; clerk-only entries; refused docket endpoints; all state-hub fallbacks; table pipe.                                                   | Applied.                                                                                                                           |
| 4   | Nit      | Diagram, headings, test-plan grouping, section names, Risks format, `run` argv, double-undo marker, map `folder` validation, README hook scope, library nested copies, unverifiable counts and API limits, README lychee sentence, remap-tags wording. | DECLINE: safe failure modes or plan-level detail; carried to writing-plans.                                                        |
