# Brainstorm: Library authority writer

Not yet an OpenSpec change: create it with `npm run openspec -- new change library-authority-writer` when work starts.

Split out of `improve-legal-authority-verification` on 2026-12-20, after seven design review rounds. The site work converged; the library writer drew new Blocker and Major findings in every round from 4 to 7, because existing records vary widely. This change carries the writer forward on its own.

## The owner's decisions (carried over)

- "as you encounter tier: candidate, try to verify it and change to verified if you can fully verify it"
- "agent's reading is final; write Drive changes directly"
- Verified means the folder is in the library's `verified/cases` directory.

## Depends on

`improve-legal-authority-verification`: the `decisions[]` front matter, `src/lib/courts.ts`, `scripts/authority-map.json`, `scripts/lib/outside-repo.mjs`, and the read-only report (`npm run authorities:check`), whose findings are this change's backlog.

Library hygiene moved here from the parent's report (loop 2, round 2): this change finds and fixes tier labels that do not match their directory, candidate copies of verified folders, extra metadata files beside `SOURCE.yaml` (sync conflict copies), and `spec.source.storage.uri` values that are not a specific opinion (search pages, bare site roots, whole dockets, personal-storage hosts) or that differ in host from the site's `opinionUrl`.

## Open findings to resolve first

Round 7 of the parent change's review (`../improve-legal-authority-verification/goldfish_review_report_round7.md`, findings 2–13) lists the writer's unresolved Blockers and Majors. Rounds 5 and 6 list the resolutions already folded into the draft below.

## Draft design moved from the parent change (round 6 text, not yet revised for round 7)

The parent's `courts.ts` table had library columns (`libraryCourt`, `libraryJurisdiction`, `folderToken`) used only by the writer; this change adds them back. Decision numbers below refer to the parent's design as it stood before the split.

### 8. Promoting candidates

A folder is promoted when all five checks pass:

| Check     | Rule                                                                                                                               | Done by                           |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| identity  | The PDF is the latest decision the site cites.                                                                                     | Agent readings of the PDF's text. |
| citation  | The confirmed citation (`citation.value`) is that decision's citation, checked against the opinion or an official reporter.        | Agent readings.                   |
| caption   | The case name in `metadata.title` (the text before the first comma) matches the opinion's caption.                                 | Agent readings.                   |
| pdf       | `$PDFTOTEXT_BIN <pdf> -` returns at least 200 characters of text.                                                                  | Writer.                           |
| retrieval | The source URI resolves without credentials other than the CourtListener API token, and the agent confirms it serves this opinion. | Writer fetches; agent confirms.   |

**Readings.** Each judgment check (identity, citation, caption, and the agent's half of retrieval) is recorded in the checks file as a list of readings, `{ model, prompt, textSha256, result }`, where `result` is `pass` or `fail` and `textSha256` is the sha256 of the `pdftotext` output the reading was given. The writer recomputes that text and refuses (exit 2) a reading whose hash differs. Each check takes exactly two readings with distinct models and distinct prompts that agree, or exactly three with three distinct models and prompts, decided by majority; any other set is refused (exit 2). The writer copies each reading's model, prompt, hash, and result into the journal. The writer checks the readings' form and the text they read; that the readings were made independently is attested by the agent.

**The PDF** is the local `spec.artifact.canonical` or `spec.artifact.representations[]` entry with `mediaType: application/pdf`, the canonical first, or the file given with `--pdf`. A folder with neither cannot be promoted, and the writer exits 1.

**The source URI** is the one given with `--source-uri`, or else `spec.source.storage.uri`. A search page (the No specific source rule in Decision 7) fails retrieval.

**Retrieval fetch.** A CourtListener URL (`/opinion/<id>/`, `/docket/<id>/`, or `/c/<reporter>/<volume>/<page>/`) is checked through the CourtListener API with `COURTLISTENER_API_TOKEN`, using `scripts/lib/courtlistener.mjs`. That module is extracted from `scripts/check-courtlistener-links.mjs`, throttles to one request per second, and sends citation lookups in batches of at most 250. Any other URL must answer a `GET` with HTTP 200 after redirects. A source that needs a login or a paid service fails the check; such folders stay candidates.

Promotion does not verify holdings, pinpoints, or later treatment.

#### 9. Library changes

Library changes are written directly, without a review stop, by `scripts/authorities-write.mjs`, run as `npm run authorities:write -- <command>`, which is `node --env-file-if-exists=.env scripts/authorities-write.mjs`. It is local only. Options common to every command: `--cases <dir>` (default `cases/`). Environment: `AUTHORITIES_DIR`, `AUTHORITIES_BACKUP_DIR`, `AUTHORITY_MAP` (default `scripts/authority-map.json`), `AUTHORITIES_FORUM_CIRCUIT` (a circuit slug from `courts.ts`, used for `binding`), `PDFTOTEXT_BIN` (default `pdftotext` from poppler), and `COURTLISTENER_API_TOKEN`. Relative paths resolve from the repository root. It uses the system `tar` for archives. It exports `run({ argv, env, fetch, hooks })` like the report.

**Commands:**

- `promote <folder> --checks <file> [--pdf <file>] [--source-uri <url>]`: for a folder in `verified/cases` whose tier label is `candidate`, resolved for a site case through `--cases` and the map. The writer computes all five checks. If any fails, it writes nothing, prints which check failed, and exits 1. If all pass, in one write it:
  - changes the tier line to `verified`;
  - replaces the `spec.citation` value with `citation.value` when they differ;
  - replaces the `spec.source.storage.uri` value with `--source-uri` when given;
  - with `--pdf`, copies the file to `authority.pdf` (refusing when that name exists) and appends one representation (`storage.provider: local`, `storage.path: ./authority.pdf`, `mediaType: application/pdf`, `filename: authority.pdf`, `purpose: local-copy`, `sha256`);
  - removes every note that begins `NOT-VERIFIED`;
  - appends a note.

  It refuses (exit 2) a folder that does not exist, is not in `verified/cases`, is already labeled `verified`, or is not resolved for a site case.

- `cite <folder> --checks <file> [--source-uri <url>]`: for a folder in `verified/cases` labeled `verified`. The checks file holds `citation` readings, `citation.value`, and, with `--source-uri`, `retrieval` readings. When the checks pass, the writer replaces the citation value, and the source URI when given, and appends a note; otherwise it writes nothing and exits 1.
- `add <folder> --input <file> [--map <slug>]`: creates a folder in `verified/cases` (see "New folder record") only when all five checks pass; otherwise it writes nothing and exits 1. It refuses (exit 2) when a folder of that name exists in either tier directory, or when `--map` names a slug that already has a `folder` in the map. With `--map`, after the post-write check passes, it sets `folder` for that slug.
- `rollback <journal-id>`: undoes one journal entry whose `status` is `done`, whose command is `add`, `promote`, or `cite`, and that no later rollback line names. For `add`, it archives and then removes the created folder, and deletes the slug's `folder` from the map. For `promote` and `cite`, it restores the folder from its archive, which also removes an added `authority.pdf`. It refuses (exit 2) any other entry, and an entry whose `SOURCE.yaml` hash differs from the hash the journal recorded after the write; `--force` overrides the hash check only.

**Input files** are YAML, written by the agent outside the repository:

- Checks file: `{ identity: {readings}, citation: {value, readings}, caption: {readings}, retrieval: {readings} }`.
- Add input: `{ title, citation, court, docketNumber, dateDecided, published?, sourceUri, accessMethod, accessNotes[], pdf, checks }`. `court` is a full court name from `courts.ts`. `published` is required for circuit, state high, and state intermediate courts. `sourceUri` is a public URL to the specific opinion or docket entry. `checks` has the checks-file shape, and `checks.citation.value` must equal `citation`.

The writer derives `metadata.labels.court` and `metadata.labels.jurisdiction` from `courts.ts`. It sets `spec.binding` to `true` for the U.S. Supreme Court and for precedential decisions of the circuit named by `AUTHORITIES_FORUM_CIRCUIT` (Decision 4), and to `false` otherwise, matching the library's definition of `binding`. For a state high court decision it also adds the note "binding false: a state high court controls a federal Section 1983 court only on state law".

**Safety rules:**

- The writer refuses to run (exit 2) when `AUTHORITIES_DIR`, `AUTHORITIES_BACKUP_DIR`, or `AUTHORITIES_FORUM_CIRCUIT` is unset, when the backup directory is inside the library, or when any path it uses (`AUTHORITIES_DIR`, the backup directory, `--input`, `--checks`, `--pdf`, the input's `pdf`, and the map file when it is not the default) fails the outside-repo rule.
- A lock file `$AUTHORITIES_BACKUP_DIR/.lock` is created with exclusive create and holds the process id and start time. Another run refuses while the lock is held. A lock is stale, and is replaced, when no process has that id or the process with that id started at a different time.
- Existing folders are never moved or removed, and existing files other than `SOURCE.yaml` are never modified. The only removal is `rollback`.
- Before any change to an existing folder, the writer archives it to `$AUTHORITIES_BACKUP_DIR/<YYYYMMDDTHHMMSSmmmZ>-<folder>.tar.gz`, with paths relative to `AUTHORITIES_DIR`, refusing if that file exists. `add` changes no existing folder and has no archive.
- Edits to an existing `SOURCE.yaml` are line-level text edits:
  - A value edit (tier, citation, source URI) replaces the value on the one matching line (`tier:` under `metadata.labels`, `citation:` directly under `spec`, `uri:` under `spec.source.storage`), and refuses when that value spans more than one line.
  - The note edit removes the lines of each `NOT-VERIFIED` note, then inserts one line after the last line of the last remaining item of `spec.notes`, at that item's indentation; replaces an inline `notes: []` with a one-item block list; or, when `spec.notes` is absent or now empty, writes `notes:` with one item as the last key of `spec`.
  - The representation edit inserts one item after the last line of the last item of `spec.artifact.representations`, or adds the key when absent.
  - Every inserted or replaced value is single-quoted, with `'` written as `''`.
  - The writer re-parses the result and refuses the write unless the parsed record equals the original except for the edited values, a notes list equal to the original minus the `NOT-VERIFIED` notes plus exactly the new note, and a representations list equal to the original plus exactly the new item.
  - The write goes to `.SOURCE.yaml.tmp` in the same folder. Just before renaming it over `SOURCE.yaml`, the writer re-hashes `SOURCE.yaml` and refuses if it changed since it was read. The temporary file is removed on failure.
- New records are written with the `yaml` package's `stringify`, with `indentSeq: false`, `singleQuote: true`, and `lineWidth: 120`, to match the library's style. The map file is formatted with Prettier's `format` API before it is written.
- Notes: `section1983 <YYYY-MM-DD>: <promote|cite|add>; checks passed: <names>`, followed by `; added authority.pdf` or `; source uri replaced` when those apply.
- Once the lock is held, every command appends a line to `$AUTHORITIES_BACKUP_DIR/journal.ndjson`: `{ id: <UTC timestamp with milliseconds>-<folder>, time, command, folder, status, archive (or null), mapSlug (or null), sourceYamlSha256 (after the write, or null), readings, target (for rollback: the entry undone) }`. `status` is `done`, `check-failed` (a check failed and nothing was written), or `failed` (a write was made and undone automatically). Refusals before the lock is held are not journaled.
- After every write the writer re-reads the folder and runs the library file check from Decision 7, plus, for an edit, the re-parse comparison above. On a mismatch it restores the archive (promote, cite) or removes the new folder (add), journals the attempt as `failed`, and exits 1.
- Exit codes: 0 done; 1 a check failed or the post-write check failed; 2 configuration or refusal.

**New folder record.** `SOURCE.yaml` holds only keys from the library's contract, plus `spec.caseRecord.docket`, which the contract's naming rule names. These are the record's keys, and the library file check rejects a missing or extra key:

- `apiVersion: ralph.lit/v1alpha1`, `kind: Authority`
- `metadata.name` (the folder), `metadata.title` (the case name and citation), `metadata.labels` (`category: cases`, `tier: verified`, `court`, `jurisdiction`)
- `spec.binding`, `spec.citation`, `spec.citedIn: []`, `spec.notes`
- `spec.caseRecord.docket` (`court`: the library court label, `docketNumber`)
- `spec.source.storage` (`provider: web`, `uri`), `spec.source.access` (`method`, `notes`)
- `spec.artifact.canonical`: `storage` (`provider: web`, `uri`: the public source), `mediaType` (`text/html` for a CourtListener URL; otherwise the media type of the retrieval GET's `Content-Type`)
- `spec.artifact.representations`: the PDF (`storage.provider: local`, `storage.path: ./authority.pdf`, `mediaType: application/pdf`, `filename: authority.pdf`, `purpose: local-copy`, `sha256`) and the Markdown (`storage.provider: local`, `storage.path: ./authority.md`, `mediaType: text/markdown`, `filename: authority.md`, `purpose: extracted-text-for-search`, `sha256`)

The writer copies the PDF to `authority.pdf` and writes `authority.md` from `$PDFTOTEXT_BIN <pdf> -`.

**Which cases get a new folder:**

- Each site case with no folder. The folder name is the site slug.
- Each site case whose folder holds a different decision, when no other existing folder holds the right one. The existing folder is left untouched. The new folder is named `<slug>-<folderToken>-<year>` from the latest decision (for example `banda-v-state-tex-app-13th-2018` and `gros-v-city-of-grand-prairie-5th-cir-2000`), with a letter suffix (`-b`, `-c`) when that name exists, as the library's rule requires. The writer refuses a name that is neither the slug nor this form. `--map` records it.

The folder holds the latest decision's opinion. Earlier decisions rely on their `opinionUrl`. A case whose opinion has no public source, or whose checks fail, keeps the No folder status, and the report lists it.

#### Court table with library columns (from the parent's Decision 4)

| Court                                                                 | Level                | Short name                          | Circuit         | Library court                       | Library jurisdiction | Folder token   |
| --------------------------------------------------------------------- | -------------------- | ----------------------------------- | --------------- | ----------------------------------- | -------------------- | -------------- |
| U.S. Supreme Court                                                    | `supreme-court`      | U.S.                                | `supreme-court` | `supreme-court`                     | `supreme-court`      | `us`           |
| United States Court of Appeals for the First Circuit                  | `circuit`            | 1st Cir.                            | `first`         | `1st-circuit`                       | `1st-circuit`        | `1st-cir`      |
| United States Court of Appeals for the Second Circuit                 | `circuit`            | 2d Cir.                             | `second`        | `2d-circuit`                        | `2d-circuit`         | `2d-cir`       |
| United States Court of Appeals for the Third Circuit                  | `circuit`            | 3d Cir.                             | `third`         | `3d-circuit`                        | `3d-circuit`         | `3d-cir`       |
| United States Court of Appeals for the Fourth Circuit                 | `circuit`            | 4th Cir.                            | `fourth`        | `4th-circuit`                       | `4th-circuit`        | `4th-cir`      |
| United States Court of Appeals for the Fifth Circuit                  | `circuit`            | 5th Cir.                            | `fifth`         | `fifth-circuit`                     | `fifth-circuit`      | `5th-cir`      |
| United States Court of Appeals for the Sixth Circuit                  | `circuit`            | 6th Cir.                            | `sixth`         | `6th-circuit`                       | `6th-circuit`        | `6th-cir`      |
| United States Court of Appeals for the Seventh Circuit                | `circuit`            | 7th Cir.                            | `seventh`       | `7th-circuit`                       | `7th-circuit`        | `7th-cir`      |
| United States Court of Appeals for the Eighth Circuit                 | `circuit`            | 8th Cir.                            | `eighth`        | `8th-circuit`                       | `8th-circuit`        | `8th-cir`      |
| United States Court of Appeals for the Ninth Circuit                  | `circuit`            | 9th Cir.                            | `ninth`         | `9th-circuit`                       | `9th-circuit`        | `9th-cir`      |
| United States Court of Appeals for the Tenth Circuit                  | `circuit`            | 10th Cir.                           | `tenth`         | `10th-circuit`                      | `10th-circuit`       | `10th-cir`     |
| United States Court of Appeals for the Eleventh Circuit               | `circuit`            | 11th Cir.                           | `eleventh`      | `11th-circuit`                      | `11th-circuit`       | `11th-cir`     |
| United States District Court for the Northern District of Texas       | `district`           | N.D. Tex.                           | `fifth`         | `txnd`                              | `fifth-circuit`      | `nd-tex`       |
| United States District Court for the Western District of Texas        | `district`           | W.D. Tex.                           | `fifth`         | `txwd`                              | `fifth-circuit`      | `wd-tex`       |
| United States District Court for the Southern District of Texas       | `district`           | S.D. Tex.                           | `fifth`         | `txsd`                              | `fifth-circuit`      | `sd-tex`       |
| United States District Court for the Eastern District of Texas        | `district`           | E.D. Tex.                           | `fifth`         | `txed`                              | `fifth-circuit`      | `ed-tex`       |
| United States District Court for the Southern District of New York    | `district`           | S.D.N.Y.                            | `second`        | `nysd`                              | `2d-circuit`         | `sd-ny`        |
| United States District Court for the Eastern District of Louisiana    | `district`           | E.D. La.                            | `fifth`         | `laed`                              | `fifth-circuit`      | `ed-la`        |
| United States District Court for the District of South Carolina       | `district`           | D.S.C.                              | `fourth`        | `scd`                               | `4th-circuit`        | `d-sc`         |
| United States District Court for the District of Maryland             | `district`           | D. Md.                              | `fourth`        | `mdd`                               | `4th-circuit`        | `d-md`         |
| Texas Court of Criminal Appeals                                       | `state-high`         | Tex. Crim. App.                     | none            | `texas-court-of-criminal-appeals`   | `texas`              | `tex-crim-app` |
| Supreme Court of Texas                                                | `state-high`         | Tex.                                | none            | `texas-supreme-court`               | `texas`              | `tex`          |
| Texas Court of Appeals, First District, Houston                       | `state-intermediate` | Tex. App. (Houston [1st Dist.])     | none            | `texas-first-court-of-appeals`      | `texas`              | `tex-app-1st`  |
| Texas Court of Appeals, Thirteenth District (Corpus Christi–Edinburg) | `state-intermediate` | Tex. App. (Corpus Christi–Edinburg) | none            | `texas-thirteenth-court-of-appeals` | `texas`              | `tex-app-13th` |
| Texas Court of Appeals, Fourteenth District, Houston                  | `state-intermediate` | Tex. App. (Houston [14th Dist.])    | none            | `texas-fourteenth-court-of-appeals` | `texas`              | `tex-app-14th` |
| Texas Court of Appeals                                                | `state-intermediate` | Tex. App.                           | none            | `texas-court-of-appeals`            | `texas`              | `tex-app`      |

## Scope moved here from improve-legal-authority-verification (2026-12-21)

The owner cut the site-wide library comparison out of `improve-legal-authority-verification`, which keeps only the `--fields <slug>` lookup. This change now also owns: per-decision status (Verified, Candidate, No folder), the citation comparison table, suggested folders by slug prefix, a committed folder map (`folder`, `sameDecision`), the related findings, `--out`, and reconciling non-matching decisions.
