# Stage 6: Comprehension test report

Target: `review_bundle.md`, FeatureRange 1-1966 and DetailedRange 1967-2242. Reviewer: comprehension.

## What this proposes

Each case page now carries one set of decision fields. The change replaces them with a `decisions[]` list in front matter, where each ruling gets its own id, court, date, docket, posture, outcomes, publication flag, holding, and source link, and can record that it replaced earlier rulings (`supersedes`) or was affected by rulings on other pages or in other cases (`laterTreatment`). From these the site computes which outcomes are still in force, and those drive the hubs, the plaintiff-rulings grouping, the new Outcome and Court filters, page titles, and search. Every decision shows a court-level label linked to a new glossary section, and a decision with no public source asks readers to send one. The old outcome tags and the `courtlistener` field are removed with no compatibility layer. Two local-only tools are added: a read-only report comparing site decisions with the owner's private research library, and a privacy check run as git hooks. All 289 cases are migrated mechanically first, then reclassified by agent reviewers in batches (two model readings, a deciding reading on disagreement, and a committed review log), before the branch switches to a stricter final schema.

## How the existing system works, per this document

There are 289 case pages, each with a single citation, court, date, docket, optional CourtListener URL, and holding. Outcomes are mixed into topic tags (`plaintiff-won`, `qi-granted`, `qi-defeated`, `case-dismissed`, `survived-mtd`), and topic hubs and the `/cases/` filter are built from those tags. State hubs and the State filter call results "binding precedent" even when they include district and unpublished rulings. `circuitForCourt` derives the circuit by parsing court names with regexes. Separately, the owner keeps a cloud-synced library of `SOURCE.yaml` records, in folders named by case slug and split into `verified/` and `candidates/`, whose location has leaked into some committed docs.

## Findings

Verdict: needs revision (no Blockers; six Majors).

1. **Major: parent branch and Git Town sync procedure unexplained** (lines 578-590, 1985; tasks 1.21, 2.10, 3.3). Git Town is never introduced; the parent of `correct-legal-guidance` is never named; concurrent agents on the parent are assumed. Fix: name the parent, say why the branch is stacked, link Git Town, say who commits to the parent.
2. **Major: plan contradicts the review order** (line 2239 vs 997 and 463). The notes run source and identity, then history and treatment, then posture and id renames for every page before any reading; plan Task 10 reorders them and goes decision by decision. Fix: point Task 10 at the notes' 12 ordered steps.
3. **Major: plan's hook command drops two checks** (line 2194 vs 1108). Copy the notes' exact command with `--env-file-if-exists=.env` and the node-not-found guard; define or link mise.
4. **Major: what goes in the cutover commit is contradictory** (lines 2148, 2181, 2033; line 565; tasks.md section 1). Settle one rule and state it the same in design, tasks, and plan.
5. **Major: interface names differ between plan and notes** (`isPersonalStorage` vs `isPersonalStorageUrl`; `caseTitle` signature). Align them and add a precedence line covering the plan.
6. **Major: two "step 2.x" numbering schemes** (Migration Plan vs tasks.md). Prefix references with their source or align the numbers.
7. **Nit:** "step N" used long before it is defined (lines 94-344); add a five-item step summary in Context.
8. **Nit:** dangling lead-ins left by the trim (lines 909, 913, 917).
9. **Nit:** broken table cell from `||` (line 1091).
10. **Nit:** hover-rule pointer goes to the wrong table (line 624).
11. **Nit:** undefined project terms: `README-STYLE.md`, US-100, today's `sameDocket()` rule, `npm run validate`, _Franks_ claims, the subagent-driven skill.
12. **Nit:** "`$HOME/x`" should say the expanded home path (line 2202).
13. **Nit:** the Young assertion assumes the unconfirmed superseded reading (lines 242, 2240).
14. **Nit:** spec says each label ends with the short name; the notes exempt the Supreme Court and the pre-1996 label (line 1727).
15. **Nit:** "No `.env` exists yet" is an assumption (line 2168).
