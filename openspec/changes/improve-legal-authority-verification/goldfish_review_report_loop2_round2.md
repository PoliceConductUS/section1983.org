# Goldfish review report: loop 2, round 2

Document: `design.md`. Reviewers: design critic, structural, implementation readiness, codebase details, zoom-out, comprehension, style.

**Result: not clean.** Zoom-out 5 Majors, structural 2, comprehension 2, style 8, codebase 2. Design critic and readiness had Nits only. The owner approved the five zoom-out cuts.

## Resolutions

**Zoom-out (owner-approved cuts)**

1. An optional `headline: true` flag keeps the page on the ruling it is about. Every later ruling in the case is its own entry. `later-ruling-for-defense` is removed, and `laterTreatment` `reversed` and `vacated` require `case`.
2. The report keeps folder, status, the citation comparison, "Folder holds an earlier decision", Slip citation, and suggestions. These hygiene findings move to `library-authority-writer`: Candidate copy also exists, Tier label does not match directory, No specific source, Extra metadata file, and Different host.
3. The CourtListener check sends one request per second, and any 429 fails the run. The batch retry logic is gone.
4. Implementation detail moves to the new `implementation-notes.md`: report signature and process handling, `read-source.mjs` exit codes, privacy-check git commands and parsing, the CourtListener client, migration serialization, and the fixture list.
5. Reads run one at a time, each in a child process, with one stop rule: 20 timeouts. A README note says to make the library folder available offline before running the report.

**Structural**

- A report and recommendation the district judge has not ruled on gets no entry. The Recommendation-only test is removed, and the schema test still rejects `posture: report-and-recommendation`.
- The privacy check is its own Decision 10. The Approaches row now says the rejected full guard ran inside the hooks, and the check flags strings "in every scanned line".
- Migration changes:
  - each step-3 batch removes its reviewed slugs from the queue;
  - after step 5 a sync queues nothing and reviews cases inside the merge commit;
  - the parent's library-location removal is merged before step 2.

**Comprehension**

- The reading prompts are the "First reading", "Second reading", and "Deciding reading" sections of `scripts/AUDIT-INSTRUCTIONS.md`, read by two different Claude models.
- The review-log format now defines `holding=`, `history=`, `models=`, and lines with more than one disagreeing field.

**Style**

- QI hub intro: covers published federal appeals court and Supreme Court denials, in second person.
- Glossary: now a bulleted list with label explanations. Its state-law rule adds the circuit's earlier reading of state law.
- Dismissed hub: renamed "Claims Dismissed or Lost".
- Grouping: one phrase everywhere, "the strongest ruling for the plaintiff that still stands".
- Court labels:
  - circuit decisions with `published` unset get their own level, `circuit-unconfirmed`, outside the precedential split;
  - the precedential rule is a list;
  - the undone-published label is spelled out;
  - filter buttons say "Federal appeals court".
- `unconfirmed`, `laterTreatment`, and the Standing rule are now lists.
- Copy edits: new Motions survived text; "explained in plain language" and "Any" dropped; state hub intro tightened.

**Codebase**

- `--all` checks each path with lstat. It skips symlinks, entries that are not regular files, and missing files.
- The hook test copies `scripts/privacy-check.mjs` into its temporary repository.
- Nits adopted:
  - `--message` skips `#` lines and stops at the scissors line;
  - matching ignores case;
  - `+++` and `---` header lines are not scanned;
  - numstat finds binary files;
  - rollback runs `git revert --no-commit` and then one commit, on this branch only;
  - Risks lists fast-forward merges and pulls, tag messages, and git notes;
  - fixtures cover `--fields` masking.

**Design critic Nits**

- The reader's stderr is discarded, and `read-source.mjs` catches every error.
- A library with no `verified/cases` exits 2.
- The Overruled and Abrogated markers apply only to `laterTreatment` entries that have no `outcomes`.

**Readiness Nits**

- Every decision shows its `laterTreatment` notes.
- The "Qualified Immunity" title fallback is a tag label, not an outcome label.

Privacy grep over both change folders: no matches.
