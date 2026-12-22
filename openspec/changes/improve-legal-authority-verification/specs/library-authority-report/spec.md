## ADDED Requirements

### Requirement: Local read-only library lookup

`npm run authorities:check -- --fields <slug>` SHALL print the public values of the case's slug-named library folder at `AUTHORITIES_DIR`, looking in `verified/cases/` before `candidates/cases/`. It MUST NOT write inside the library and MUST NOT run in CI. The site build MUST NOT depend on the library.

#### Scenario: Fixture library unchanged

- **WHEN** the lookup runs against the fixture library
- **THEN** every fixture file is byte-identical afterward

#### Scenario: Build without the library

- **WHEN** `astro build` runs in a checkout with no `.env`, given only the placeholder Sentry values CI uses
- **THEN** it passes

### Requirement: Isolated record read

`SOURCE.yaml` SHALL be read by `scripts/lib/read-source.mjs` in a child process with a timeout, which prints only `{ tier, citation, docketNumber, uri }` as JSON or nothing, with its stderr discarded. A timed-out or failed read SHALL print `status: unreadable`.

#### Scenario: Read times out

- **WHEN** the reader does not finish within the timeout
- **THEN** the lookup prints `status: unreadable` and no record values

### Requirement: Fields output with masking

The lookup SHALL print the folder name, then `citation`, `docketNumber`, and `uri`, or one of `status: not found`, `status: missing`, `status: unreadable`. A URI that is not `http(s)`, is on a personal-storage host, or carries userinfo or a query string SHALL print as `non-web`, `personal-storage`, or `credentialed`.

#### Scenario: Personal-storage URI masked

- **WHEN** a record's URI is on a personal-storage host
- **THEN** the lookup prints `personal-storage` in its place

#### Scenario: No folder

- **WHEN** no folder named like the slug exists in either directory
- **THEN** the lookup prints `status: not found`

### Requirement: Private output and exit codes

The lookup MUST NOT print library paths or record notes. It SHALL exit 0 when it prints a block. A configuration error SHALL exit 2 with one stderr line that names no library path.

#### Scenario: Missing library

- **WHEN** `AUTHORITIES_DIR` names a folder without `verified/cases`
- **THEN** the lookup exits 2 with one stderr line naming no library path
