## ADDED Requirements

### Requirement: Court table

`src/lib/courts.ts` SHALL map every full court name used in `cases/` to `{ level, shortName, circuit?, published? }`, with `level` one of `supreme-court`, `circuit`, `district`, `state-high`, or `state-intermediate`. The build MUST fail on a court that is not in the table. `circuitForCourt` SHALL read the table instead of parsing court names.

#### Scenario: Unknown court fails the build

- **WHEN** a decision names a court that is not in the table
- **THEN** the build fails naming the court

#### Scenario: District court maps to its circuit

- **WHEN** a decision's court is the United States District Court for the Northern District of Texas
- **THEN** `circuitForCourt` returns `fifth`

### Requirement: Publication rules

`published` SHALL be accepted only on circuit, state high, and state intermediate decisions. It MUST be rejected on district courts, the U.S. Supreme Court, and the Supreme Court of Texas, which carries `published: "always"`. On Texas courts of appeals, which carry `published: "unless-marked"`, only `false` SHALL be accepted, stored only for criminal opinions marked "do not publish" and civil opinions so marked before 2003; unset SHALL count as published except on an unconfirmed decision.

#### Scenario: Published flag on a district decision rejected

- **WHEN** a district court decision carries `published: true`
- **THEN** the build fails

#### Scenario: Texas appeals opinion unset

- **WHEN** a confirmed Texas Court of Appeals decision has no `published` value
- **THEN** it is labeled a state appeals court opinion with no publication qualifier

### Requirement: Precedential split for circuit decisions

A circuit decision SHALL be precedential when it is not superseded and either `published` is `true` or it is an unpublished Fifth Circuit opinion dated before January 1, 1996. A circuit decision with `published` unset SHALL be "publication not confirmed". Every other circuit decision SHALL be not precedential.

#### Scenario: Pre-1996 unpublished Fifth Circuit opinion

- **WHEN** a Fifth Circuit decision dated 1994 has `published: false`
- **THEN** its filter level is `circuit-precedential` and its label notes it was issued before 1996

#### Scenario: Superseded published decision

- **WHEN** a published circuit decision is superseded
- **THEN** its filter level is `circuit-nonprecedential` and its label carries no precedential note

### Requirement: Decision labels

Each decision SHALL show a court-level label from the design's court-level label table (Decision 4), including the court's short name (none for the U.S. Supreme Court), and linking to "How this site labels courts" in `terms-and-concepts-content/binding-precedent.md`. A state decision SHALL show "(publication not confirmed)" only when `published` is unset on a court with no `published` rule, or on an unconfirmed decision of a court without a `published: "always"` rule.

#### Scenario: Unpublished circuit opinion label

- **WHEN** a Fifth Circuit decision has `published: false` and is dated 2010
- **THEN** its label reads "Federal appeals court, unpublished opinion, 5th Cir."

#### Scenario: Unconfirmed Supreme Court of Texas decision

- **WHEN** an unconfirmed decision is from the Supreme Court of Texas
- **THEN** its label shows no publication qualifier

### Requirement: Court label glossary

`terms-and-concepts-content/binding-precedent.md` SHALL gain a "How this site labels courts" section with the anchor `#how-this-site-labels-courts`, stating what each label means for binding effect, including the Fifth Circuit pre-1996 rule and the Texas "do not publish" rule, and the order of authority for state-law questions in federal court. Existing sentences there that say a circuit decision binds SHALL say a published circuit decision binds.

#### Scenario: Glossary anchor exists

- **WHEN** the site builds
- **THEN** the binding-precedent page has an element with id `how-this-site-labels-courts`

### Requirement: State hub copy without binding-precedent claims

State hubs and the `/cases/` State help text MUST NOT call their results "binding precedent". The state hub intro SHALL say that a published circuit decision binds the federal district courts in the state and later panels of that circuit, and that each decision's court label shows which court decided it.

#### Scenario: No binding-precedent claim on a state hub

- **WHEN** the Texas state hub is built
- **THEN** its intro and note do not contain "binding precedent"
