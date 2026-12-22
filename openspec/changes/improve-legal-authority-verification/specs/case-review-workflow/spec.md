## ADDED Requirements

### Requirement: Migration script

`scripts/migrate-case-decisions.mjs` SHALL convert each case's single-decision fields into `decisions[0]` with `id: decision-1` and remove the outcome tags. A second run SHALL change nothing. The script SHALL be deleted in the final step.

#### Scenario: Old tags removed

- **WHEN** a case carries `plaintiff-won`
- **THEN** the migrated tags do not hold it

#### Scenario: Idempotent

- **WHEN** the migration runs on an already migrated file
- **THEN** the file is unchanged

### Requirement: Migration drafts

The migration SHALL draft outcomes from tags (`qi-defeated` to `qi-denied`, `qi-granted` kept, `case-dismissed` to `dismissed`, `survived-mtd` to `survived-dismissal`, `plaintiff-won` dropped), `published` from circuit citations (`true` for F., F.2d, F.3d, and F.4th; `false` for F. App'x; otherwise unset), and `opinionUrl` from `courtlistener` with `sourceKind: opinion`.

#### Scenario: Tag mapping

- **WHEN** a case carries `qi-defeated`
- **THEN** the migrated decision lists `qi-denied`

#### Scenario: Federal Appendix citation

- **WHEN** a circuit decision's citation is in F. App'x
- **THEN** the migrated decision has `published: false`

### Requirement: Two-reading classification

Outcomes, `published`, `supersedes`, and `overruled` and `limited` entries SHALL be read twice, independently, by two different models with the "First reading" and "Second reading" prompts in `scripts/AUDIT-INSTRUCTIONS.md`. The readings MUST NOT receive the site's holding or body, or the drafted values of the decision being read. When they disagree on a field, a deciding reading SHALL settle it, and its value SHALL be final. Decisions in one case SHALL be read in date order.

#### Scenario: Disagreement settled

- **WHEN** the two readings give different outcomes for a decision
- **THEN** a deciding reading sets the outcome and the log records all three readings

### Requirement: Sources for classifications

Classifications SHALL be read from the decision's own public opinion or order, or from a public opinion that describes the ruling. They MUST NOT be read from library files. Before any `opinionUrl` is written, the reviewer SHALL confirm that caption, court, date, and docket match. When no source describes a ruling, the decision SHALL be `unconfirmed` and its holding SHALL state what the motion or ruling addressed without stating the result.

#### Scenario: No public source

- **WHEN** no public opinion or order describes a ruling
- **THEN** the decision is unconfirmed with `sourceKind` `unknown` or `docket-entry`, and the page is kept

### Requirement: Later history and owner hold

Review SHALL check each decision's later history through the CourtListener v4 API and add each later ruling in the case as a decision entry or a `laterTreatment` entry under Decision 1 of the design. A page whose history check finds more than five later rulings SHALL be held with every page in its case and named in the batch commit message for the owner's decision.

#### Scenario: Held case

- **WHEN** the history check finds six later rulings
- **THEN** the case's pages are left out of the batch and named in its commit message

### Requirement: Review log

Every classification SHALL be recorded in `docs/case-review-log.md`, one line per decision, with each field's value, the source, identity, history, treatment search, holding check, models, and, on disagreement, each reading and the deciding one. The log SHALL hold only slugs, values, and public citations and URLs. A case SHALL count as unreviewed while any of its decisions has no log line.

#### Scenario: Log line per decision

- **WHEN** a batch reviews a two-decision case
- **THEN** the log gains two lines for that case

### Requirement: Private library material in review

Reviewers SHALL see library fields only through `npm run authorities:check -- --fields`, and only for folders the report names. No agent SHALL open a `SOURCE.yaml` or any other library file, and no record value other than a public citation, docket number, or `storage.uri` used as an `opinionUrl` SHALL enter the repository.

#### Scenario: Opinion URL from the library

- **WHEN** a decision Matches its folder and the folder's URI is a public, specific opinion
- **THEN** the reviewer may use that URI as `opinionUrl` after the identity check
