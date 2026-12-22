## ADDED Requirements

### Requirement: Privacy check forms

`scripts/privacy-check.mjs` SHALL flag, case-insensitively: the home folder; the `AUTHORITIES_DIR` value and its distinctive segments (those holding a digit, `@`, or a space, next to a `/`); the macOS cloud-sync folder prefix, built in code from parts so the literal appears in no file; and the `COURTLISTENER_API_TOKEN` value. With `AUTHORITIES_DIR` unset it SHALL warn and run the other checks. It SHALL use Node built-ins only and SHALL NOT open a library record.

#### Scenario: Home folder in a staged line

- **WHEN** a staged change adds a line holding the home folder path
- **THEN** the check exits 1 and prints the file and line number

#### Scenario: Matched text never printed

- **WHEN** the check flags a line
- **THEN** its output does not contain the matched text

### Requirement: Scan modes

By default the check SHALL scan the lines the staged change adds against `HEAD`, including merges. `--message <file>` SHALL scan a commit message, skipping `#` lines and anything after the scissors line. `--all` SHALL scan every regular tracked file in the working tree, skipping symlinks, missing files, and binary files.

#### Scenario: Commit message scan

- **WHEN** a commit message holds the `AUTHORITIES_DIR` value
- **THEN** `--message` exits 1

#### Scenario: Clean tree

- **WHEN** `--all` runs on a tree with no flagged form
- **THEN** it exits 0

### Requirement: Exit codes

The check SHALL exit 0 when clean, 1 on a hit, and 2 when `git` fails.

#### Scenario: Git failure

- **WHEN** the check runs outside a git repository
- **THEN** it exits 2

### Requirement: Git hooks

`.githooks/pre-commit`, `.githooks/pre-merge-commit`, and `.githooks/commit-msg` SHALL run the check and fail closed. They SHALL be enabled with `git config core.hooksPath .githooks`. `AGENTS.md` SHALL forbid `--no-verify` on commits and merges. The check SHALL NOT be part of `npm run validate`.

#### Scenario: Commit refused

- **WHEN** a commit stages a line holding the home folder in a repository with the hooks enabled
- **THEN** the commit is refused

#### Scenario: Merge refused

- **WHEN** a merge brings in a line holding the home folder
- **THEN** the merge commit is refused
