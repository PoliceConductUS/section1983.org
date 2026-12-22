## ADDED Requirements

### Requirement: Local read-only report command

`npm run authorities:check` SHALL compare each site decision with the owner's library at `AUTHORITIES_DIR` and print a plain-text report. It MUST NOT write inside the library and MUST NOT run in CI. The site build MUST NOT depend on the library or on `.env`.

#### Scenario: Fixture library unchanged

- **WHEN** the report runs against the fixture library
- **THEN** every fixture file is byte-identical afterward

#### Scenario: Build without the library

- **WHEN** `astro build` runs with no `.env` and no library
- **THEN** it passes

### Requirement: Isolated record reads

Each `SOURCE.yaml` SHALL be read by `scripts/lib/read-source.mjs` in a child process with a timeout, which prints only `{ tier, citation, docketNumber, uri }` as JSON or nothing, with its stderr discarded. A timed-out read SHALL be reported as Unreadable SOURCE.yaml. After a fixed number of timeouts the run SHALL stop with exit code 2 and "library not available", printing no report.

#### Scenario: Timeout stop

- **WHEN** reads keep timing out past the limit
- **THEN** the run exits 2, prints "library not available", and prints no report

### Requirement: Folder resolution

`scripts/authority-map.json` SHALL map a slug and decision id to a `folder` and to `sameDecision` citations. Without a mapped `folder`, the headline decision SHALL use the folder named like the slug unless the map gives it to another decision of the case. The report SHALL look in `verified/cases/` before `candidates/cases/`.

#### Scenario: Slug folder given to another decision

- **WHEN** the map gives the slug-named folder to a non-headline decision
- **THEN** the headline decision does not use it

### Requirement: Status

Status SHALL be Verified when the folder is under `verified/cases` and its tier label is `verified`, Candidate for any other existing folder, and No folder when the decision resolves to no existing folder; a non-headline decision with no mapped `folder` SHALL have no status and SHALL list its suggested folders.

#### Scenario: Candidate tier in the verified folder

- **WHEN** a folder under `verified/cases` carries `tier: candidate`
- **THEN** the decision's status is Candidate

### Requirement: Citation comparison

The report SHALL compare each decision with its record using the design's comparison table, first matching row deciding: `sameDecision` match; same reporter citation; same known docket with the same full date; same known docket with a different or absent date; different known dockets; different reporter citations; otherwise Cannot compare.

#### Scenario: Same docket, different date

- **WHEN** both dockets are known and equal and the dates differ
- **THEN** the finding is Same docket, date not matched

### Requirement: Library docket

The library docket SHALL be the record's docket number, or else the docket after "No." or "Nos." in its citation; an `undetermined` docket with no docket in the citation is unknown.

#### Scenario: Different dockets

- **WHEN** both dockets are known and differ
- **THEN** the finding is Citation mismatch

#### Scenario: Unknown library docket

- **WHEN** the record's docket is `undetermined` and its citation names none, and the site citation is a slip citation
- **THEN** the result is Cannot compare

### Requirement: Fields mode with masking

`--fields <slug>` SHALL print, for each folder the report names for that case, only the folder name, `spec.citation`, the docket number, and `spec.source.storage.uri`. A URI that is not `http(s)`, is on a personal-storage host, or carries userinfo or a query string SHALL print as `non-web`, `personal-storage`, or `credentialed`.

#### Scenario: Personal-storage URI masked

- **WHEN** a record's URI is on a personal-storage host
- **THEN** `--fields` prints `personal-storage` in its place

### Requirement: Public-only output and exit codes

The report SHALL print only slugs, ids, folder names, statuses, findings, and site citations, and MUST NOT print library paths or record notes. `--out <path>` SHALL also write the report to a file and MUST be refused inside `AUTHORITIES_DIR`. A complete run SHALL exit 0 whatever the findings. A configuration error SHALL exit 2 with one stderr line that names no library path.

#### Scenario: Out path inside the library refused

- **WHEN** `--out` names a path inside `AUTHORITIES_DIR`
- **THEN** the run is refused and nothing is written

#### Scenario: Missing library

- **WHEN** `AUTHORITIES_DIR` names a folder without `verified/cases`
- **THEN** the run exits 2 with one stderr line naming no library path
