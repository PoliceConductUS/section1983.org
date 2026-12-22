# Case audit instructions

The rules for adding or editing a case page in `cases/`, and the prompts used to classify its decisions.

## Decisions and later history

Case-level fields are `title`, `updatedDate`, `officers`, `tags`, `cites`, `citedBy`, and the body. Everything about a ruling goes in `decisions[]`, sorted by `dateDecided`, oldest first; on a shared date, file order decides which is later. `src/lib/case-schema.ts` enforces the fields. The posture, outcome, `published`, and source requirements marked "yes" below are the review standard; the build enforces them once the site uses `caseSchemaFinal`.

| Field            | Required                              | Meaning                                                                                                                                                                                                                                  |
| ---------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`             | yes                                   | Unique kebab-case id on the page, `<YYYY-MM>-<posture>` (`2024-09-motion-to-dismiss`), with `-2` on a collision. An unconfirmed decision uses the posture its docket shows, or `ruling`. Keep existing ids, even when a posture changes. |
| `citation`       | yes                                   | Reporter citation, or a slip citation ("No. 4:24-cv-00123 (E.D. Tex. June 3, 2025)", or one holding "U.S. ___") until one is assigned. No caption.                                                                                       |
| `court`          | yes                                   | Full court name, a key in `src/lib/courts.ts`. A new court gets a row there.                                                                                                                                                             |
| `dateDecided`    | yes                                   | Date of this decision.                                                                                                                                                                                                                   |
| `docketNumber`   | yes                                   | Docket number in the deciding court.                                                                                                                                                                                                     |
| `posture`        | yes, except unconfirmed               | A posture value, listed under Outcomes and posture.                                                                                                                                                                                      |
| `outcomes`       | yes, except unconfirmed               | One or more outcome values; mixed results list several.                                                                                                                                                                                  |
| `published`      | see Courts and publication            | Whether the opinion is published.                                                                                                                                                                                                        |
| `holding`        | yes                                   | This decision's holding, written to `README-STYLE.md`.                                                                                                                                                                                   |
| `opinionUrl`     | yes, unless `sourceKind` is `unknown` | Public URL of the opinion or docket entry page. Rejected on personal-storage hosts (`src/lib/personal-storage.ts`), on `storage.courtlistener.com`, and with userinfo.                                                                   |
| `sourceKind`     | yes                                   | `opinion`, `docket-entry` (only when no opinion text is public), or `unknown` (neither found).                                                                                                                                           |
| `unconfirmed`    | no                                    | `true` when no public source describes the ruling, or review could not settle a consistent classification.                                                                                                                               |
| `supersedes`     | no                                    | `{ id, outcomes? }` entries naming earlier decisions on this page that this decision undid, whole or by the listed outcomes.                                                                                                             |
| `laterTreatment` | no                                    | Treatment by a ruling that is not an entry on this page.                                                                                                                                                                                 |
| `headline`       | no                                    | `true` on the decision the page is about, when a later decision is not its subject. At most one.                                                                                                                                         |

**Unconfirmed decisions.** They require `sourceKind` and carry no `outcomes`, `posture`, or `published`. Their `supersedes` entries may name only a whole decision, and only when the docket shows the later ruling replaces it whatever it decided, such as a ruling on an amended pleading that replaced every claim. An appeal of unknown outcome never gets one.

**Later treatment.** `laterTreatment` entries are `{ kind, note, case?, decision?, outcomes? }`:

- `reversed`: a ruling in the same case, recorded on another case page, undid this decision, whole or by the listed outcomes. It applies the Supersession table as if both rulings were on one page. Requires `case`.
- `overruled`: a later decision in another case overruled or abrogated this decision, whole or by the listed outcomes.
- `limited`: a later decision narrowed or questioned this decision without undoing any outcome. Use it when the later court rejected a holding that no outcome captures (as _Pearson v. Callahan_ did to _Saucier v. Katz_).

`note` is one sentence that says what the later ruling did, in the later court's own word, and names its citation ("Abrogated by _Smith v. Jones_, 123 F.4th 456."). `case` is the slug of the case page about the later ruling; `decision` is its `id` there, set whenever that page has more than one decision.

**Headline decision.** The decision with `headline: true`, or else the last one. It supplies the page header, title, hub date, circuit placement, and the holding used in descriptions, cards, and search.

**Later history.** A later ruling is one that decides a claim, a defense, or an appeal, or sets aside an earlier ruling. Scheduling, discovery, fee, costs, mandate, settlement-approval, and rehearing-denial orders, certiorari denials, and dismissals of certiorari as improvidently granted are not. Every later ruling in the same case gets its own decision entry, unless another case page is about it. A later ruling that no page is about goes on exactly one page: the one whose decisions include the ruling it most directly follows. Other pages in the case record it in `laterTreatment` when `reversed` applies. A ruling that is an entry on another page is never an entry here. A case with three or more pages is merged into one page. When the body does not cover a later entry, the ruling the body covers gets `headline: true`. A page whose decisions are not civil rights rulings against officials records only treatment by other cases.

**In force.** An outcome is undone when a later decision's `supersedes` entry names its decision whole or lists the outcome, or a `reversed` or `overruled` entry applies to it. Otherwise it is in force. Hubs, the plaintiff grouping, titles, the Outcome filter, chips, and search use only in-force outcomes.

### Supersession

A later decision lists an earlier one in `supersedes` only in these cases. For each pair, the first row that fits governs.

| Sequence                                                                                                                                        | What the later decision lists                                                                                                                             |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| An appellate court withdraws its opinion and replaces it, or grants rehearing en banc                                                           | The withdrawn or vacated opinion, whole.                                                                                                                  |
| An appellate court reverses or vacates a ruling                                                                                                 | The appellate rules below, for the ruling it reviewed and any ruling that ruling affirmed.                                                                |
| An appellate court affirms                                                                                                                      | Nothing for the ruling it reviewed.                                                                                                                       |
| A trial court vacates or reconsiders its own ruling (including judgment as a matter of law (JMOL), a new-trial grant, or a Rule 59 or 60 order) | The earlier ruling, whole, or the outcomes it changed.                                                                                                    |
| The same trial court rules on an amended complaint                                                                                              | The ruling on the earlier complaint, whole, when leave to amend covered every claim and party; otherwise only the outcomes the amended pleading replaced. |
| A later ruling on the same claims goes for the defense                                                                                          | Nothing; the earlier decision shows the defense note.                                                                                                     |
| A later ruling on the same claims goes for the plaintiff                                                                                        | Nothing; the later ruling's outcomes rank higher.                                                                                                         |

A trial court's ruling never lists an appellate decision, so a district ruling on remand leaves the circuit opinion in force.

Appellate rules: (1) list the reviewed ruling whole when the appeal undid every outcome for every claim and party; (2) list, on the same terms, each ruling that the reviewed ruling had affirmed; (3) otherwise list only the outcomes the appeal undid for every claim and party. An outcome that still stands for another claim or officer is not listed.

Supersession is not chained: when a ruling that superseded earlier outcomes is itself reversed, the earlier outcomes stay superseded.

## Outcomes and posture

Plaintiff-side outcomes, in precedence order:

1. Final wins: `judgment-for-plaintiff`, `damages-awarded`
2. Appeals won: `reversed-for-plaintiff` (an appellate court reversed, vacated, or remanded a ruling against the plaintiff), `affirmed-for-plaintiff`, `defense-appeal-dismissed`
3. Motions won or survived: `summary-judgment-for-plaintiff` (on liability, in whole or in part), `survived-dismissal` (including claims allowed to proceed at § 1915 or § 1915A screening), `survived-summary-judgment`, `qi-denied`

Defense-side outcomes: `dismissed`, `qi-granted`, `summary-judgment-for-defense`, `judgment-for-defense`, `affirmed-for-defense`, `reversed-for-defense`, `plaintiff-appeal-dismissed`.

Neutral outcomes, for decisions that are not civil rights rulings against officials: `affirmed`, `reversed`, `vacated`, `other-ruling`. A civil rights ruling that sets aside an earlier ruling without deciding a claim for either side (a new-trial grant) lists `other-ruling`.

A trial court's ruling on qualified immunity lists both outcomes:

| The trial court                               | Lists                                        |
| --------------------------------------------- | -------------------------------------------- |
| dismisses on qualified immunity               | `dismissed`, `qi-granted`                    |
| denies dismissal on qualified immunity        | `survived-dismissal`, `qi-denied`            |
| grants summary judgment on qualified immunity | `summary-judgment-for-defense`, `qi-granted` |
| denies summary judgment on qualified immunity | `survived-summary-judgment`, `qi-denied`     |
| rules on other grounds                        | the procedural outcome only                  |

An appellate decision lists its appellate outcome, plus a trial-level outcome only when the opinion decides that question:

| The appellate court                                                           | Also lists                                                                 |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| holds the officer is not entitled to qualified immunity                       | `qi-denied`                                                                |
| holds the complaint states a claim                                            | `survived-dismissal`                                                       |
| holds a genuine dispute of fact precludes summary judgment                    | `survived-summary-judgment`                                                |
| affirms a judgment for the plaintiff                                          | `judgment-for-plaintiff`, and `damages-awarded` when awarded               |
| reverses a ruling that set aside a judgment for the plaintiff, reinstating it | `judgment-for-plaintiff`, and `damages-awarded` when awarded               |
| holds the officer is entitled to qualified immunity                           | `qi-granted`                                                               |
| holds the complaint fails to state a claim                                    | `dismissed`                                                                |
| holds the defendants are entitled to summary judgment                         | `summary-judgment-for-defense`                                             |
| affirms a dismissal, summary judgment for the defense, or a defense verdict   | `dismissed`, `summary-judgment-for-defense`, or `judgment-for-defense`     |
| reverses and renders judgment for the defense                                 | `judgment-for-defense`                                                     |
| vacates or remands to apply a corrected standard                              | nothing more                                                               |
| dismisses a defense interlocutory appeal                                      | `defense-appeal-dismissed` only                                            |
| dismisses the plaintiff's appeal                                              | `plaintiff-appeal-dismissed` only                                          |
| affirms QI for some officers and reverses for others                          | both `qi-granted` and `qi-denied`, with an appellate outcome for each part |

_Hope v. Pelzer_ lists `reversed-for-plaintiff` and `qi-denied`; _Tolan v. Cotton_ and _Barnes v. Felix_, which vacated and remanded, list only `reversed-for-plaintiff`.

Postures: `screening`, `motion-to-dismiss`, `summary-judgment`, `trial`, `post-trial`, `interlocutory-appeal`, `appeal`, `certiorari`, `other`.

A magistrate judge's report and recommendation is never its own entry. When the district judge's order on it is public, the order is the entry. When the order exists but is not public, the entry is an `unconfirmed` district decision dated by the order. A report not yet ruled on gets no entry; the body may describe it.

## Courts and publication

`src/lib/courts.ts` maps each court to its level, short name, circuit, and publication rule. Name the deciding district of the Texas Court of Appeals when the opinion names one.

`published` is `true` for a published opinion and `false` for an unpublished one. It is required on federal appeals court, state high court, and state appeals court decisions, except unconfirmed decisions and courts with a publication rule. It is rejected on district courts, the Supreme Court, and the Supreme Court of Texas. For the Texas Court of Criminal Appeals, `false` means the opinion is marked "do not publish".

The Supreme Court of Texas is `published: "always"`, and the Texas courts of appeals are `published: "unless-marked"`: under Tex. R. App. P. 47.7, `published: false` is stored only for criminal opinions marked "do not publish" and civil opinions so marked before 2003, and every other opinion counts as published. A Texas court of appeals accepts only `false`.

A circuit decision is precedential when it is published, or is an unpublished Fifth Circuit opinion dated before January 1, 1996 (5th Cir. R. 47.5.3), and is not superseded.

## Review rules

Apply these to every new case and every edit that adds or changes a decision. Run `npm run validate` and `npm run build` when done.

### Order

1. For each decision: find its source, run the identity check, and choose the classification text.
2. Run the history check and treatment search, split the case into decision entries, and do item 1 for each added entry.
3. Set `posture` on each entry and give each new entry its final id.
4. Run the two readings, in date order across every page in the case.
5. Run the cross-page pass for `reversed` entries.
6. Resolve broken cross-field rules.
7. Run the holding check.
8. Set `headline` and the state tag.
9. Write `opinionUrl` and `sourceKind`, run `npm run links:validate` and `npm run links:courtlistener`, and update `lychee.toml` (hosts that refuse lychee locally) and `lychee.ci.toml` (hosts that refuse only GitHub's runners).
10. Write the review log.

Pages are in one case when they share a docket, when one's ruling is in another's history, or when one's docket is the lower-court docket of another (_Bryan County v. Brown_ and _Brown v. Bryan County_). Review them together, and do items 1 to 3 for all of them before item 4. When a new decision or a renamed id changes what an existing reference names, update `laterTreatment.decision`, `SEPARATE_RULINGS`, and the review log in the same commit.

### Library material

The only access to the authority library is `npm run authorities:check -- --fields <slug>`. Make the library folder available offline first. Never open a `SOURCE.yaml` or any other library file. A value from `--fields` goes into the repository only as an `opinionUrl` or citation confirmed from the public opinion; otherwise it stays out of case pages, commits, logs, and pull request text.

### Sources

Read classifications from the decision's own public opinion or order. When that holds no order text, use a public opinion in the same or a later case that describes the ruling. Never use library files. Body text states only what the public opinions support.

`opinionUrl` comes, in this order, from: the existing link, once it passes the identity check; the `--fields` `uri`, when it is a public, specific opinion for this decision that opens without a login; or research on CourtListener, the deciding court's site, govinfo, or the Library of Congress.

**Identity check.** Before writing any `opinionUrl`, confirm that caption, court, date, and docket number match the decision entry, and log `identity=confirmed`. A link a reader sends gets the same check. The site's citation is the authority for the site; correct a wrong one.

**CourtListener.** Read it through the v4 API only, never the page, with `COURTLISTENER_API_TOKEN`, at no more than one request per second. Use the cluster (`case_name`, `date_filed`, its docket's `court` and `docket_number`) for identity, its opinions' `plain_text` or `html_with_citations` for text, and `docket-entries` and `recap-documents` for a docket entry. Link a docket entry as `/docket/<id>/<entry number>/<slug>/`, never the whole docket. Use `sourceKind: opinion` when the entry page links the order's text and `docket-entry` when it shows only the clerk's entry. A text-only entry with no document page, or one whose identity cannot be checked, gets `sourceKind: unknown`. Resolve a `/c/<reporter>/<volume>/<page>/` link with `citation-lookup` and rewrite it to `/opinion/<cluster id>/<slug>/`; several matches or none fail the identity check.

**No source.** Set `unconfirmed: true` and remove `outcomes`, `posture`, and `published`. The holding says what the motion or ruling addressed without stating what it decided. No page is removed for lack of a source.

### History check

For every decision, check later history on CourtListener (the `dockets` and `clusters` endpoints, and `search` with `type=o` and `type=r`). Add each later ruling under Later history. Log `history=checked`; `history=partial-docket` when CourtListener holds no docket entries after a district or state decision, or the docket endpoints are refused; `history=unavailable` when history cannot be fetched (infer no `laterTreatment`); or `history=not-applicable` for a page that records only treatment by other cases.

**Owner hold.** When a page's history check finds more than five later rulings, hold that case and every page in it: discard their front-matter edits, and name them in the commit message as "Held for owner: <slug>". The owner approves adding them all, or limits entries to rulings that change an outcome's state or add a note. Record "Owner approved: <slug>" or "Owner limited: <slug>" in the commit message, and log `history=approved` or `history=limited`. Under a limit, review every ruling found, then remove each added entry that undoes nothing and adds no note, with its log line, and rerun items 5 to 8.

### Treatment search

For a decision with a CourtListener cluster, `search` with `type=o`, `order_by=score desc`, and `q=cites:(<id> OR <id> …) AND (overrul* OR abrogat* OR "no longer good law" OR disapprov* OR "called into question" OR "limited to its facts" OR "declined to extend")`, using the cluster's `sub_opinions` opinion ids. Take at most the first 20 hits. For each, give the readings every paragraph of its `html_with_citations` that links to one of those opinion ids or names the decision's short caption, plus the search snippet. Read a hit in full only when an excerpt shows it overruling or abrogating the decision. When the inputs do not fit a reading, pass fewer hits, in the same order. First confirm the query works: a search for _Saucier v. Katz_ returns _Pearson v. Callahan_. When it does not, log `treatment-search=unavailable`. Name each capped search in the commit message. The search is not a citator.

### Readings

`outcomes`, `published`, `supersedes`, and `overruled` and `limited` entries are read twice, independently: first by `claude-opus-5-5`, second by `claude-fable-5-2`, with the prompts under Reading prompts. Each reading, and the holding check, runs as a separate subagent that holds only its prompt inputs. No prompt holds the site's holding, body, or summary. Both get the same fetched text. A decision is read only after every earlier decision in the case is settled. `published` is not read for district courts, the Supreme Court, or `always` courts. If either model becomes unavailable, pause until the owner names a replacement, and log it in `models`.

Readings agree when every field is equal: lists as sets, `supersedes` entries matched by `id`, and `laterTreatment` entries matched by `kind` and the treating citation. `note` is not compared; write it afterward, and set `case` and `decision` from the citation. On disagreement, `claude-opus-5-5` runs the Deciding reading on each disputed field, seeing the two values unlabeled and in random order. Its value is final, even when it matches neither. The owner does not review classifications.

**Cross-page pass.** For each decision and each later ruling in the case that is an entry on another page, read `reversed` the same way, with the cross-page prompts. Supersession is not chained, so read it whether or not the later ruling is still in force. When either ruling is unconfirmed, do not read; add only the whole-decision entry the docket supports.

**Broken rules.** When settled values break a schema rule or a check in `scripts/case-decisions.test.mjs`, first remove every `reversed` entry with `outcomes`, and every whole-decision one the docket does not support, that names a touched decision. Then set each touched decision `unconfirmed: true` with no outcomes, keep only the whole-decision `supersedes` and `reversed` entries the docket supports, remove other `supersedes` entries that referred to its outcomes, and write its holding as under No source.

**Holding check.** Draft each new or rewritten holding, then have `claude-fable-5-2`, given the opinion text and settled fields, confirm it or rewrite one that states a result the fields contradict. Log `holding=confirmed` or `holding=rewritten`; `holding=unchecked` with no readable source.

**Single readings.** Set `posture` before the readings. Set `headline` and the state tag after them. The state tag is the one state where the case arose; remove other state tags and `national`.

### Duplicates

When two pages hold distinct rulings that share a docket, confirm from the opinions that they differ, and add `["<slugA>#<idA>", "<slugB>#<idB>"]` to `SEPARATE_RULINGS` in `scripts/case-duplicates.test.mjs`.

## Review log

Log every classification in `docs/case-review-log.md`, one line per decision, sorted by slug and then decision order; a re-review replaces the earlier line. The log holds slugs, field names, values, and public citations and URLs only.

The file opens with a `# Case review log` heading, and each line is a Markdown list item (`- `):

```text
- <slug> | <decision id> | source=<url read for classification, or none> | identity=<confirmed or none> | treatment-source=<url>,<url> or none | posture=<value> | state=<tag or none> | <field>=<value>; … | headline=true | holding=<confirmed, rewritten, or unchecked> | history=<checked, unavailable, partial-docket, approved, limited, or not-applicable> | treatment-search=<hits>/<read>, no-cluster, or unavailable | models=<model id>,<model id> | cross-page=<slug>#<id>,… | cross-page-reading=<slug>#<id>:<agreed or disagreed:…>,… | <agreed, disagreed:…, or unread> | resolved=<unconfirmed, no-source, or unreadable>
```

Fields always appear in the order shown; an optional field that does not apply (`state`, `headline`, `cross-page`, `cross-page-reading`, `resolved`) is left out, not written as `none`. `state=` appears only on the headline decision's line and records the stored state tag after review. `headline=true` appears only on the decision that carries `headline: true`. `resolved=unconfirmed` appears when the Broken rules set the decision `unconfirmed`; `resolved=no-source` and `resolved=unreadable` are under Decisions with no readings. The `<field>=<value>` group is in this order: `outcomes`, `published`, `supersedes`, `laterTreatment`. `treatment-source` lists the treating opinions the readings used for `laterTreatment`. `models` lists model ids (`models=claude-opus-5-5,claude-fable-5-2`), first and second reading; the second reading's model also ran the holding check.

**Value encoding.** A list field is its values sorted and joined by `,`. An empty or absent field is `none`. `supersedes` is its entries sorted by `id` and joined by `,`, each `<id>` or `<id>[<outcome>+<outcome>]`. `laterTreatment` is its entries joined by `&`, sorted by kind in the order `reversed`, `overruled`, `limited` and then by `case` slug, or by the treating decision's citation when there is no `case`, each `<kind>@<case>` (with `#<decision>` appended when `decision` is set) or, without `case`, `<kind>@` followed by the treating decision's citation in a code span, plus an optional `[<outcome>+<outcome>]`. `note` is not logged. `cross-page` lists, sorted and joined by `,`, each later ruling (`<slug>#<id>`) whose entry the Cross-page pass changed on the line. `cross-page-reading` lists, sorted by `<slug>#<id>` and joined by `,`, one item per later ruling read against the decision: `<slug>#<id>:agreed`, or `<slug>#<id>:disagreed:` and `<reading 1>/<reading 2>/<deciding reading>` in the `laterTreatment` encoding; a pair whose result is `none` is logged too. `models` lists the deciding model third whenever any per-decision field or cross-page pair was decided. The line's `agreed` or `disagreed:` covers only the per-decision readings. In `published`, an omitted line and `none` are equal.

**Decisions with no readings.** A decision set `unconfirmed` with no readable source logs `models=none`, `holding=unchecked`, `unread` in place of `agreed`, and `resolved=no-source` (no source describes it) or `resolved=unreadable` (its text could not be fetched), with each classified field `none` except a docket-based whole-decision `supersedes=<id>`, which the reviewer sets alone.

For a disagreement, `agreed` is replaced by `disagreed:` and one `<field>=<reading 1>/<reading 2>/<deciding reading>` item per disagreeing field, separated by "; ". A decision with no source has `source=none` and `identity=none`. `source` is the text the readings used, which may be a fallback opinion; `identity=confirmed` records the caption, court, date, and docket check on the `opinionUrl`. `history=limited` records an owner-limited later history. Citations are written in code spans, so Prettier leaves "U.S. ___" unchanged.

## Reading prompts

Replace each `{…}` with the input it names. In a cross-page prompt, also give the `<case>` slug and `<decision>` id of the later ruling.

### First reading

**Decision prompt**

````text
Classify one court decision from its opinion text, using only the inputs below.

### Opinion text
{opinion text}

### This decision
{caption, court, date, docket number}

### Other decisions on this page (`supersedes` may name these)
{id, court, date, docket number, posture, and the settled outcomes of earlier ones}

### Decisions on other pages in this case (context only)
{<slug>#<id>, court, date, posture}

### Later rulings and treating opinions
{caption, court, date, citation, case page slug, and excerpts}

### Rules
{Paste these sections of this file: Decisions and later history (with Supersession), Outcomes and posture, and Courts and publication.}

### Fields
Return `published` as `true` or `false` for federal appeals courts, the Texas Court of Criminal Appeals, and other state appellate courts with no publication rule; as `false` or `none` for courts whose `published` rule in `src/lib/courts.ts` is `unless-marked`; and omit the line for district courts, the Supreme Court, and courts whose `published` rule there is `always`. `laterTreatment` holds only `overruled` and `limited` entries.

Reply with one line per field, in this form, and nothing else:

- A list is its values sorted and joined by `,`. An empty field is `none`.
- `supersedes` is its entries sorted by `id` and joined by `,`, each `<id>` or `<id>[<outcome>+<outcome>]`. It names only this page's decisions.
- `laterTreatment` is its entries joined by `&`, `overruled` before `limited`, each `<kind>@` followed by the treating decision's citation in a code span, plus an optional `[<outcome>+<outcome>]`.

```text
outcomes=<value>
published=<true, false, or none>
supersedes=<value>
laterTreatment=<value>
```
````

**Cross-page prompt**

```text
Did the later ruling undo the earlier decision? Apply the row of the Supersession table that fits the pair, using only the inputs below.

### Earlier decision: settled outcomes
{outcomes}

### Later ruling: settled outcomes
{outcomes}

### Passages of the later opinion that address the earlier decision
{passages}

### Rules
{Paste the Supersession section (table, appellate rules, and the trial-court paragraph) and the outcome definitions under Outcomes and posture.}

Reply with one line and nothing else: `laterTreatment=reversed@<case>#<decision>` when it undid the whole decision, `laterTreatment=reversed@<case>#<decision>[<outcome>+<outcome>]` when it undid only those outcomes, or `laterTreatment=none`.
```

### Second reading

**Decision prompt**

````text
Start from what this court actually did: who asked for what, what the court granted, denied, affirmed, or reversed, and for which claims and parties. Then record that in the fields at the end. Use only the material below.

### Opinion text
{opinion text}

### This decision
{caption, court, date, docket number}

### Other decisions on this page (`supersedes` may name these)
{id, court, date, docket number, posture, and the settled outcomes of earlier ones}

### Decisions on other pages in this case (context only)
{<slug>#<id>, court, date, posture}

### Later rulings and treating opinions
{caption, court, date, citation, case page slug, and excerpts}

### Rules
{Paste these sections of this file: Decisions and later history (with Supersession), Outcomes and posture, and Courts and publication.}

### What to record
- Did a later court in another case overrule, abrogate, or narrow this ruling? (`laterTreatment`, kinds `overruled` and `limited` only)
- Did this ruling undo any earlier ruling listed for this page? (`supersedes`)
- Which outcome values describe what the court did? (`outcomes`)
- Is the opinion published? (`published`) Return `published` as `true` or `false` for federal appeals courts, the Texas Court of Criminal Appeals, and other state appellate courts with no publication rule; as `false` or `none` for courts whose `published` rule in `src/lib/courts.ts` is `unless-marked`; and omit the line for district courts, the Supreme Court, and courts whose `published` rule there is `always`.

Reply with one line per field, in this form, and nothing else:

- A list is its values sorted and joined by `,`. An empty field is `none`.
- `supersedes` is its entries sorted by `id` and joined by `,`, each `<id>` or `<id>[<outcome>+<outcome>]`. It names only this page's decisions.
- `laterTreatment` is its entries joined by `&`, `overruled` before `limited`, each `<kind>@` followed by the treating decision's citation in a code span, plus an optional `[<outcome>+<outcome>]`.

```text
outcomes=<value>
published=<true, false, or none>
supersedes=<value>
laterTreatment=<value>
```
````

**Cross-page prompt**

```text
Start from what the later court did to the earlier ruling: affirmed, reversed, vacated, withdrew, reconsidered, replaced, or left it alone, and for which claims and parties. Then find the Supersession table row that matches that sequence and record the result. Use only the material below.

### Earlier decision: settled outcomes
{outcomes}

### Later ruling: settled outcomes
{outcomes}

### Passages of the later opinion that address the earlier decision
{passages}

### Rules
{Paste the Supersession section (table, appellate rules, and the trial-court paragraph) and the outcome definitions under Outcomes and posture.}

Reply with one line and nothing else: `laterTreatment=none` when every earlier outcome survives; otherwise `laterTreatment=reversed@<case>#<decision>`, followed by `[<outcome>+<outcome>]` when only some outcomes were undone.
```

### Deciding reading

**Decision prompt**

```text
Two readers classified one court decision and disagree on some fields. Decide each disputed field from the opinion text, using only the inputs below. You may reject both values.

### Opinion text
{opinion text}

### This decision
{caption, court, date, docket number}

### Other decisions on this page (`supersedes` may name these)
{id, court, date, docket number, posture, and the settled outcomes of earlier ones}

### Decisions on other pages in this case (context only)
{<slug>#<id>, court, date, posture}

### Later rulings and treating opinions
{caption, court, date, citation, case page slug, and excerpts}

### Rules
{Paste these sections of this file: Decisions and later history (with Supersession), Outcomes and posture, and Courts and publication.}

### Disputed fields
{field: value A / value B, unlabeled and in random order}

Reply with one line per field, in this form, and nothing else:

- A list is its values sorted and joined by `,`. An empty field is `none`.
- `supersedes` is its entries sorted by `id` and joined by `,`, each `<id>` or `<id>[<outcome>+<outcome>]`. It names only this page's decisions.
- `laterTreatment` is its entries joined by `&`, `overruled` before `limited`, each `<kind>@` followed by the treating decision's citation in a code span, plus an optional `[<outcome>+<outcome>]`.

Return one `<field>=<value>` line for each disputed field.
```

**Cross-page prompt**

```text
Two readers disagree on whether, or how far, a later ruling undid an earlier decision. Decide using only the inputs below. You may reject both values.

### Earlier decision: settled outcomes
{outcomes}

### Later ruling: settled outcomes
{outcomes}

### Passages of the later opinion that address the earlier decision
{passages}

### Rules
{Paste the Supersession section (table, appellate rules, and the trial-court paragraph) and the outcome definitions under Outcomes and posture.}

### Values in dispute
{value A / value B, unlabeled and in random order}

Reply with one `laterTreatment=` line and nothing else.
```
