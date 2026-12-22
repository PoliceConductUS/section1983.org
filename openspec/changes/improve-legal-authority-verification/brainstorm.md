## Design Summary

Make every case page traceable to its source and honest about what each ruling was, without making any promise to the reader.

- Each case file's front matter gets a `decisions[]` list. Each decision has its own citation, court, date, docket, posture, outcomes, precedential weight, holding, opinion URL, and optional later-treatment note.
- Outcomes are recorded per decision and separate procedural wins from final judgments. The Plaintiff Victories hub shows every pro-plaintiff ruling, grouped as final wins, appeals won, and motions survived.
- Precedential weight is a factual label about the court and publication status. It gets its own filter, apart from the geographic filters.
- Verification is internal. A case counts as verified when its folder in the owner's Drive library has `tier: verified`. A local-only command reports verified, candidate, and missing cases, plus citation and URL mismatches. Candidates are checked and promoted when they pass all five checks.

The full design is in `design.md`.

## Alternatives Considered

### Approach A: everything in each case file's front matter

- **How:** `decisions[]` replaces the single-decision fields. A local script compares the site against the Drive library.
- **Pros:** one file per case, and no build dependency on Drive.
- **Cons:** a one-time migration of 289 files.
- **Outcome:** chosen by the owner.

### Approach B: a separate `decisions` content collection

- **How:** one YAML file per decision, linked to its case by slug.
- **Pros:** decisions can be added without touching prose.
- **Cons:** a case's facts are split across files, and the rule that every mentioned case must exist gets a second place to check.
- **Why not:** splits what readers and writers see as one case.

### Approach C: generate decision data from the Drive library

- **How:** a sync script copies citation, court, date, and URL into the site.
- **Pros:** the least typing.
- **Cons:** the site's facts would depend on a private folder whose court labels are inconsistent, and 65 matched folders lack a public URL.
- **Why not:** it imports the library's gaps into the site and ties the build to private data.

## Agreed Approach

Approach A. The owner chose to keep everything in each case file's front matter.

## Key Decisions

- **"Verified"** means the case's folder exists in the owner's verified-cases library with `tier: verified`. The folder vouches for the opinion's identity, citation, and text, not for the site's summary.
- **Candidates** (`tier: candidate`) are checked against the folder's five verification checks and promoted to `verified` when all pass.
- **Verification runs locally only.** It is not part of CI. Nothing from the Drive folder is committed, so no manifest is kept.
- **The folder's `binding` flag does not carry over.** It describes binding effect in the owner's own case.
- **No promises to the reader.** Case pages show no verification badge or last-verified date. Pages link the opinion and state facts about the court.
- **One page per case**, with a list of decisions.
- **Plaintiff Victories** shows every ruling that went the plaintiff's way, grouped by how far it got.
- **Builder's calls, stated in the design:** outcome and posture values, weight values and labels, the `AUTHORITIES_DIR` variable, the report format, the migration order, and removing the old outcome tags and the `courtlistener` field without compatibility shims.
- **The agent's classifications are final.** The owner does not review outcome, posture, or weight calls.
- **Library changes are written directly** to the Drive folder: candidate promotions, corrections to folders that hold the wrong authority, and new folders in the existing layout for site cases that have none.

## Open Questions

None.

## Scope change (2026-12-20)

After seven design review rounds, the owner chose to split library writes (adding folders, promoting candidates, correcting records) into the separate change `library-authority-writer`. This change keeps the site work and a read-only library report.
