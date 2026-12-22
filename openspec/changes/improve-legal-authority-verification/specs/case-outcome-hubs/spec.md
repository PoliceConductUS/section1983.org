## ADDED Requirements

### Requirement: Outcome-based topic hubs

A case SHALL join a topic hub when one of its tags is in the hub's `tags` or one of its in-force outcomes is in the hub's `outcomes`. The hubs built on removed tags SHALL keep their URLs: `/cases/topic/qualified-immunity-denied/` on `qi-denied`; `/cases/topic/dismissed-cases/` on `dismissed`, `summary-judgment-for-defense`, `judgment-for-defense`, and `qi-granted`; `/cases/topic/survived-dismissal/` on `survived-dismissal`; and `/cases/topic/plaintiff-won/` on every plaintiff-side outcome.

#### Scenario: Undone outcome leaves the hub

- **WHEN** a case's only `qi-denied` outcome is undone by a later reversal
- **THEN** the case is not on the QI-denied hub

#### Scenario: Partial dismissal on the dismissed hub

- **WHEN** a case's headline decision lists `survived-dismissal` and `dismissed`
- **THEN** the case is on both the survived-dismissal and the dismissed-cases hubs

### Requirement: Rulings for the Plaintiff grouping

`/cases/topic/plaintiff-won/` SHALL be titled "Section 1983 Rulings for the Plaintiff" and list each case once, in the group of its highest-precedence in-force plaintiff-side outcome: Final wins, then Appeals won, then Motions won or survived. Each non-empty group SHALL have an `h2` and its group text, cases SHALL be newest first within a group, and the page's `ItemList` SHALL follow group order. Neutral outcomes SHALL join no group.

#### Scenario: Case listed under its strongest ruling

- **WHEN** a case has an in-force `survived-dismissal` and an in-force `judgment-for-plaintiff`
- **THEN** it appears once, under Final wins

#### Scenario: Reinstated verdict is a final win

- **WHEN** an appeals court reverses a ruling that set aside a plaintiff's verdict
- **THEN** the appellate decision lists `judgment-for-plaintiff` and the case is under Final wins

### Requirement: Hub copy

The dismissed-cases hub SHALL be labeled "Claims Dismissed or Lost". The QI-denied, survived-dismissal, plaintiff, circuit, and Supreme Court hubs SHALL use the descriptions, intros, and notes given in Decision 3 of the design, and hub count lines SHALL say "in the case library". The `/cases/` win-rate paragraph and the article paragraph beginning "Want to know how hard it is to win a § 1983 case pro se?" SHALL be replaced with links to Rulings for the Plaintiff.

#### Scenario: Win-rate link removed

- **WHEN** `/cases/` is built
- **THEN** it has no link to `?tags=plaintiff-won%2Cpro-se`

#### Scenario: QI-denied intro states the clearly-established standard

- **WHEN** the QI-denied hub is built
- **THEN** its intro says the defense protects an officer unless the law, usually through earlier cases, had already made clear the conduct violated the plaintiff's constitutional rights, and that a strong consensus of other circuits or an obvious violation can be enough

### Requirement: Outcome chips and related-hub links

A case page SHALL show one chip for each outcome hub it joins, after its tag chips, linked to that hub. A case on a state hub that no stored tag reaches SHALL get a link to that hub in its "Browse related cases" line.

#### Scenario: Derived state hub link

- **WHEN** a case's headline decision is a Fifth Circuit decision and the case carries the Texas tag
- **THEN** its "Browse related cases" line links the Louisiana and Mississippi hubs

### Requirement: State hub membership

A case SHALL be on a state hub when it carries that state's tag, or when its headline decision is a circuit decision and the state is in that circuit. A Supreme Court headline SHALL add `national` to the State filter list and to no hub.

#### Scenario: Circuit headline adds covered states

- **WHEN** a case with no Louisiana tag has a Fifth Circuit headline decision
- **THEN** the case is on the Louisiana state hub

### Requirement: Titles from in-force outcomes

`caseTitle` SHALL use the headline decision's citation, court, and in-force outcomes. The second label SHALL be "QI Split" when the in-force outcomes include `qi-denied` and `qi-granted` and no final-win or appeals-won outcome is in force; otherwise the highest-priority in-force outcome label; otherwise "Qualified Immunity" when the case carries the `qualified-immunity` tag. Titles MUST respect the existing `maxLength`.

#### Scenario: Vacatur for the plaintiff

- **WHEN** _Barnes v. Felix_'s headline decision lists `reversed-for-plaintiff`
- **THEN** its title label is "Reversed or Vacated for Plaintiff"

#### Scenario: Final win outranks a QI split

- **WHEN** the headline's in-force outcomes are `judgment-for-plaintiff`, `qi-denied`, and `qi-granted`
- **THEN** the title label is "Judgment for Plaintiff"

### Requirement: Duplicate detection per decision

`findDuplicateCases` SHALL flag two cases with the same case name, or with any decision pair sharing a reported citation or a docket under the existing `sameDocket()` rule. A `SEPARATE_RULINGS` pair SHALL exempt that decision pair from the docket comparison and the two pages from the case-name comparison.

#### Scenario: Shared citation on a non-headline decision

- **WHEN** a second decision on one page has the same reported citation as a decision on another page
- **THEN** the duplicate test fails

### Requirement: Search keywords

Search entries SHALL hold every decision's citation and docket number and the case's in-force outcome labels. The search description SHALL be the headline holding.

#### Scenario: Earlier decision's docket is searchable

- **WHEN** a case has two decisions with different docket numbers
- **THEN** both docket numbers are in its search keywords
