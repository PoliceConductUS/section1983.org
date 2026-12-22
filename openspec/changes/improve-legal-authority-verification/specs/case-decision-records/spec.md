## ADDED Requirements

### Requirement: Decisions list in case front matter

Each case page SHALL record its rulings in a `decisions[]` front-matter list of at least one decision, sorted by `dateDecided`, oldest first. Each decision MUST carry `id`, `citation`, `court`, `dateDecided`, `docketNumber`, and `holding`. The case-level fields `title`, `updatedDate`, `officers`, `tags`, `cites`, `citedBy`, and the body SHALL stay outside the list. Decision ids MUST be unique kebab-case values within the page.

#### Scenario: Single-decision case

- **WHEN** a case file has one decision with every required field
- **THEN** the build accepts it

#### Scenario: Old single-decision fields rejected

- **WHEN** a case file carries a top-level `citation`, `court`, `dateDecided`, `docketNumber`, `courtlistener`, or `holding`
- **THEN** the build fails naming that field

#### Scenario: Unsorted decisions rejected

- **WHEN** a later decision is listed before an earlier one
- **THEN** the build fails

#### Scenario: Duplicate ids rejected

- **WHEN** two decisions on one page share an `id`
- **THEN** the build fails

### Requirement: Two schemas with a final switch

`src/lib/case-schema.ts` SHALL export `caseSchema`, used from the cutover until the final step, and `caseSchemaFinal`, used after it. Both MUST be strict and MUST reject the tags `plaintiff-won`, `qi-granted`, `qi-defeated`, `case-dismissed`, and `survived-mtd`.

#### Scenario: Removed outcome tag rejected

- **WHEN** a case carries the tag `qi-defeated`
- **THEN** both schemas reject it

### Requirement: Final schema requirements

`caseSchemaFinal` MUST require `posture`, `outcomes`, `sourceKind`, `opinionUrl` (unless `sourceKind` is `unknown`), and `published` where Decision 1 of the design requires them, and MUST reject more than one state tag and a stored `national` tag.

#### Scenario: Two state tags rejected

- **WHEN** a case carries both the `texas` and `louisiana` tags under `caseSchemaFinal`
- **THEN** the build fails

#### Scenario: Final schema requires classification

- **WHEN** a confirmed decision has no `posture` under `caseSchemaFinal`
- **THEN** the build fails

### Requirement: Outcome values and plaintiff-side outcomes

Outcomes SHALL be a plaintiff-side, defense-side, or neutral value, and any other value MUST be rejected. The plaintiff-side values SHALL be `judgment-for-plaintiff`, `damages-awarded`, `reversed-for-plaintiff`, `affirmed-for-plaintiff`, `defense-appeal-dismissed`, `summary-judgment-for-plaintiff`, `survived-dismissal`, `survived-summary-judgment`, `qi-denied`.

#### Scenario: Unknown outcome value rejected

- **WHEN** a decision lists `plaintiff-won` as an outcome
- **THEN** the build fails

### Requirement: Defense-side outcomes

The defense-side values SHALL be `dismissed`, `qi-granted`, `summary-judgment-for-defense`, `judgment-for-defense`, `affirmed-for-defense`, `reversed-for-defense`, `plaintiff-appeal-dismissed`.

#### Scenario: Defense verdict

- **WHEN** a jury returns a verdict for the officers
- **THEN** the decision lists `judgment-for-defense`

### Requirement: Neutral outcomes

The neutral values SHALL be `affirmed`, `reversed`, `vacated`, `other-ruling`, for decisions that are not civil rights rulings against officials and for a civil rights ruling that sets aside an earlier ruling without deciding a claim. Neutral outcomes SHALL join no hub.

#### Scenario: Criminal appeal

- **WHEN** _Terry v. Ohio_'s decision lists `affirmed`
- **THEN** the case joins no outcome hub

### Requirement: Posture values

Postures SHALL be one of `screening`, `motion-to-dismiss`, `summary-judgment`, `trial`, `post-trial`, `interlocutory-appeal`, `appeal`, `certiorari`, `other`.

#### Scenario: Unknown posture rejected

- **WHEN** a decision's posture is `hearing`
- **THEN** the build fails

### Requirement: Trial-level qualified immunity outcomes

A trial court ruling on qualified immunity MUST list both its procedural outcome and `qi-granted` or `qi-denied`.

#### Scenario: Trial-level QI dismissal

- **WHEN** a district court dismisses on qualified immunity
- **THEN** the decision lists `dismissed` and `qi-granted`

### Requirement: Source fields

`sourceKind` SHALL be `opinion`, `docket-entry`, or `unknown`. Once `sourceKind` is set, `opinionUrl` MUST be present for `opinion` and `docket-entry` and absent for `unknown`. `opinionUrl` MUST be rejected on personal-storage hosts listed in `src/lib/personal-storage.ts`, on `storage.courtlistener.com`, and when it carries userinfo.

#### Scenario: Personal-storage URL rejected

- **WHEN** an `opinionUrl` points to a personal-storage host
- **THEN** the build fails

#### Scenario: Unknown source with a URL rejected

- **WHEN** a decision has `sourceKind: unknown` and an `opinionUrl`
- **THEN** the build fails

### Requirement: Unconfirmed decisions

A decision with `unconfirmed: true` MUST carry `sourceKind` and MUST NOT carry `outcomes`, `posture`, or `published`. Its `supersedes` entries MAY only name a decision whole. It SHALL count toward no outcome hub, grouping, Outcome filter value, title label, or search outcome keyword.

#### Scenario: Outcomes on an unconfirmed decision rejected

- **WHEN** an unconfirmed decision lists outcomes
- **THEN** the build fails

#### Scenario: Unconfirmed decision on no outcome hub

- **WHEN** a case's only decision is unconfirmed
- **THEN** the case joins no outcome hub

### Requirement: Supersession

A later decision on the same page SHALL list in `supersedes` the earlier decisions it undid, whole or by outcome, following the design's Supersession table and appellate rules. A trial court ruling MUST NOT list an appellate decision.

#### Scenario: Interlocutory reversal keeps an unappealed dismissal

- **WHEN** an appeals court reverses a QI denial and a Monell dismissal was not appealed
- **THEN** the Monell dismissal stays in force

### Requirement: Outcome states

An outcome SHALL be undone when a `supersedes` entry names its decision whole or lists it, or a `reversed` or `overruled` later-treatment entry applies to it; otherwise it SHALL be in force. Supersession MUST NOT chain: when a superseding ruling is itself reversed, the outcomes it superseded stay undone.

#### Scenario: Amended complaint replaces an earlier dismissal

- **WHEN** _Young v. City of Irving_'s March 2025 ruling supersedes its September 2024 dismissal whole
- **THEN** only the 2025 outcomes are in force

#### Scenario: Supersession not chained

- **WHEN** a ruling that superseded earlier outcomes is itself reversed
- **THEN** the earlier outcomes stay undone and the reversing decision's outcomes carry the result

#### Scenario: Remand ruling cannot supersede the appeal

- **WHEN** a district ruling on remand lists the circuit decision in `supersedes`
- **THEN** the build fails

### Requirement: Later treatment

`laterTreatment` SHALL be a list of `{ kind, note, case?, decision?, outcomes? }` with `kind` one of `reversed`, `overruled`, or `limited`. `reversed` MUST name `case`. `limited` SHALL undo nothing. Every entry that names a page MUST name an existing page and, when set, an existing decision id there, dated on or after the decision it treats.

#### Scenario: Limited treatment undoes nothing

- **WHEN** a decision carries a `limited` entry
- **THEN** all its outcomes stay in force

#### Scenario: Missing referenced page fails

- **WHEN** a `reversed` entry names a slug with no case page
- **THEN** the content test fails

### Requirement: Headline decision

The headline decision SHALL be the decision with `headline: true`, or the last decision when none carries it. At most one decision MAY carry `headline: true`. The headline SHALL supply the page header, the title, the hub list date, circuit hub placement, and the holding used in meta descriptions, cards, search, and related-case lists.

#### Scenario: Two headline flags rejected

- **WHEN** two decisions carry `headline: true`
- **THEN** the build fails

#### Scenario: Earlier decision as headline

- **WHEN** the first of two decisions carries `headline: true`
- **THEN** the page header, title, and search description use the first decision

### Requirement: Later-ruling notes

A decision with an in-force plaintiff-side outcome SHALL show "A later ruling in this case went for the defense" when a later decision on the same page that is not superseded has an in-force defense-side outcome and no in-force plaintiff-side outcome. It SHALL show "A later ruling in this case has an unknown outcome" when a later unconfirmed decision that is not superseded exists. Neither note SHALL change a hub, the grouping, a title, or the filter.

#### Scenario: Defense verdict after a QI denial

- **WHEN** a QI denial is followed by a defense verdict on remand
- **THEN** the denial stays in force and on its hubs, and shows the defense note

#### Scenario: Mixed later ruling adds no note

- **WHEN** a later ruling has both plaintiff-side and defense-side in-force outcomes
- **THEN** the earlier decision shows no defense note

#### Scenario: Defense ruling on another page adds no note

- **WHEN** the only later defense ruling is recorded on another case page
- **THEN** the earlier decision shows no defense note
