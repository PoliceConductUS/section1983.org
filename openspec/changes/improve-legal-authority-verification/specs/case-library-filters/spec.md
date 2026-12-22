## ADDED Requirements

### Requirement: Outcome filter group

`/cases/` SHALL replace the "What happened in court" group with an Outcome group whose buttons are the in-force outcome labels across each case's decisions. The URL SHALL carry the selection as `outcome=`. Within the Outcome group a case SHALL match any selected value.

#### Scenario: Filter by QI denied

- **WHEN** a reader opens `/cases/?outcome=qi-denied`
- **THEN** only cases with an in-force `qi-denied` outcome are listed, and the count matches the cards shown

### Requirement: Court filter group

`/cases/` SHALL add a Court group with the seven filter levels (`supreme-court`, `circuit-precedential`, `circuit-nonprecedential`, `circuit-unconfirmed`, `district`, `state-high`, `state-intermediate`), drawn from every decision of each case. The URL SHALL carry the selection as `level=`. Within the Court group a case SHALL match any selected value; across groups it SHALL match all.

#### Scenario: Combine Court and Outcome

- **WHEN** a reader selects the District court level and the QI Denied outcome
- **THEN** every listed case has a district decision and an in-force `qi-denied` outcome

### Requirement: State and Legal basis groups

The State group SHALL use the state hub membership list, showing `national` as "Nationwide". The Legal basis group SHALL add `qualified-immunity`, `summary-judgment`, `malicious-prosecution`, `punitive-damages`, and `attorneys-fees`.

#### Scenario: Nationwide label

- **WHEN** a case's headline decision is a Supreme Court decision
- **THEN** the State group lists it under "Nationwide"

### Requirement: Filter counts and help text

Filter buttons SHALL show counts and hide at zero. The help text SHALL describe the six groups and SHALL say that filters match cases, not single rulings.

#### Scenario: Zero-count button hidden

- **WHEN** no case has a state appeals court decision
- **THEN** the State appeals court button is hidden

### Requirement: Old outcome tag links not redirected

Links that use the removed outcome tags SHALL NOT be redirected or mapped. Links in the repository that use them SHALL be rewritten.

#### Scenario: Old bookmark

- **WHEN** a reader opens `/cases/?tags=qi-defeated`
- **THEN** the list is empty and shows a removable pill for the unknown tag
