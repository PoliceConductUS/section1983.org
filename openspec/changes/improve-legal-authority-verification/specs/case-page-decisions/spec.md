## ADDED Requirements

### Requirement: Case page header from the headline decision

The case page header SHALL show the headline decision's citation, court, docket number, date, and holding. When the headline has an `opinionUrl`, the header SHALL link it as "Read the opinion ↗", or "Read the docket entry ↗" for a docket entry, opening in a new tab with screen-reader text saying so. With neither `opinionUrl` nor `sourceKind` set, the header SHALL show no source line.

#### Scenario: Opinion link in the header

- **WHEN** the headline decision has `sourceKind: opinion` and an `opinionUrl`
- **THEN** the header links "Read the opinion ↗" to that URL in a new tab

### Requirement: Not-found contact prompt

A decision with `sourceKind: unknown` SHALL show "We have not found a public copy of this ruling." and a link to `https://policeconduct.org/about/contact/` with the text "Know where to find the opinion in {case title} ({citation})? Send us a link".

#### Scenario: Unknown source on the headline

- **WHEN** the headline decision has `sourceKind: unknown`
- **THEN** the header shows the not-found sentence and the contact link with the case title and citation

### Requirement: Decision block

Below the header and before the chips and body, the page SHALL show a "Decision" `h2` for one decision or a "Decisions" `h2` for several, listing every decision oldest first. Each entry SHALL show its date, court-level label, superseded marker, posture, outcome labels, the unconfirmed note, the later-ruling notes, and its `laterTreatment` notes, linked to the later case when `case` is set.

#### Scenario: Later treatment linked

- **WHEN** a decision has a `reversed` entry naming another case page
- **THEN** its note links to that page

### Requirement: Multi-decision list

With several decisions, entries SHALL form an ordered list, each with an `h3` of its date and court label and its own citation, docket number, holding, and source link.

#### Scenario: Two-decision case

- **WHEN** _Young v. City of Irving_ has two decisions
- **THEN** the page shows a "Decisions" heading and an ordered list of two entries, each with its own holding and source link

### Requirement: Superseded and undone outcomes shown

A superseded decision SHALL show "Overruled or abrogated" when a whole `overruled` entry applies and "Superseded" otherwise. On a decision that is not superseded, an outcome that is not in force SHALL be struck through with "(no longer in force)" as screen-reader text.

#### Scenario: Partly undone decision

- **WHEN** a later decision supersedes one of two outcomes of an earlier decision
- **THEN** the earlier entry strikes through that outcome and announces "(no longer in force)"

### Requirement: Unconfirmed decision display

An unconfirmed decision SHALL show no outcome labels. It SHALL show "Outcome unknown" when its `sourceKind` is `unknown` or `docket-entry`, and "Read the opinion for this ruling's outcome" when its `sourceKind` is `opinion`.

#### Scenario: Unconfirmed decision with an opinion

- **WHEN** an unconfirmed decision has `sourceKind: opinion`
- **THEN** its entry shows "Read the opinion for this ruling's outcome" and no outcome labels

### Requirement: No reader-facing verification claims

Case pages MUST NOT show a "verified" badge, a "last verified" date, or any statement that the site has checked a page's accuracy.

#### Scenario: No verification badge

- **WHEN** any case page is built
- **THEN** it contains no "verified" badge or "last verified" date
