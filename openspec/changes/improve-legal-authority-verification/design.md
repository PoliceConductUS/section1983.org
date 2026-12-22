# Design: Improve legal authority verification

## Context

Section1983.org has 289 case pages in `cases/*.md`. Each page has one set of decision fields in front matter: `citation`, `court`, `dateDecided`, `docketNumber`, an optional `courtlistener` URL, and one `holding` (`src/content.config.ts`). Outcomes are tags mixed in with topic and geography tags (`plaintiff-won`, `qi-granted`, `qi-defeated`, `case-dismissed`, `survived-mtd`). In this design, "case library" means the site's case pages and "library" alone means the owner's research library. The case library also holds decisions that are not Section 1983 rulings, such as criminal appeals (_Terry v. Ohio_) and a sanctions order (_Mata v. Avianca_).

An external audit of [PR #16](https://github.com/PoliceConductUS/section1983.org/pull/16) found four problems:

1. 183 case pages have no `courtlistener` URL, so the page has no link to the opinion.
2. Nothing records how much weight a decision carries. The State filter and state hubs say a case is "binding precedent" in a state, but the results include district court and unpublished decisions.
3. `plaintiff-won` (65 cases) mixes remands such as _Barnes v. Felix_ with jury verdicts, and 90 cases carry no outcome tag. `/cases/` and the article "You Will Probably Lose" invite readers to judge win rates from `plaintiff-won`.
4. A case with several rulings has one date and one holding. _Young v. City of Irving_ has a September 2024 dismissal and a March 2025 ruling that let the _Franks_ claims proceed, and carries both `qi-granted` and `qi-defeated`.

**The owner's research library.** The owner keeps a private library of authorities in a cloud-synced folder. Step 2 adds its location to the untracked `.env` as `AUTHORITIES_DIR`, the folder that contains `verified/` and `candidates/`. The library's own `AGENTS.md` is the contract for every record:

- Case folders live at `verified/cases/<folder>/` and `candidates/cases/<folder>/`. Each holds one metadata file, `SOURCE.yaml`, with `metadata` (name, title, labels such as `tier`) and `spec` (`citation`, `caseRecord.docket`, `source.storage.uri`, and others).
- A folder is verified when a third party can start from `SOURCE.yaml`, retrieve the authority, and confirm it matches `spec.citation`.
- Folder names are case-name slugs, disambiguated by court and year. Some rulings in one case have sibling folders, and some folders hold a different ruling than the site cites, so the report maps folders per decision.

As of December 2026, 260 of the 289 site cases have a folder whose name equals the site slug. 74 folders under `verified/cases` carry `tier: candidate`. 148 of the 260 record a URL to a specific opinion; the rest have none or a search page. Most records give the docket as `undetermined`. This change only reads the library; writes are the separate change `library-authority-writer`.

This change is developed on the branch `correct-legal-guidance` itself, which already removes the library location from `requirements.md` and `scripts/AUDIT-INSTRUCTIONS.md`.

Implementation detail (signatures, flags, exit codes, line formats, fixture lists, test inventories) is in `implementation-notes.md`. Where this design states a rule briefly, the fuller rule in the notes applies; where the two conflict, this design governs and the notes are corrected.

## Goals / Non-Goals

**Goals:**

- Every decision on every case page links its opinion, or its docket entry when no opinion text is public. When review finds neither, the page says "We have not found a public copy of this ruling." and asks readers to send a link.
- Every decision shows the deciding court's level and, where it applies, whether the opinion is published, kept separate from the geographic filters.
- Outcomes are recorded per decision and distinguish procedural wins from final judgments.
- One case page can list several decisions, each with its own date, court, docket, posture, outcomes, holding, and source link.
- The plaintiff rulings hub lists each case once, under its strongest ruling for the plaintiff that no later ruling recorded in the case library has undone.
- A local, read-only command reports, for every site decision, its library folder or suggested folders, its status, and any citation mismatch, as the backlog for `library-authority-writer`.

**Non-Goals:**

- No reader-facing verification claims: no "verified" badge, "last verified" date, or other promise about accuracy.
- No CI dependency on the library. The report runs only on the owner's machine; its tests run on fixtures.
- Nothing private from the library is committed. The only record values that may be committed are public citations, public docket numbers, a public `storage.uri` used as an `opinionUrl`, and folder names.
- The site does not use the library's `binding` flag.
- No general accuracy review of each page's narrative. Writing each decision's holding and correcting a wrong citation are in scope.
- No writes to the library.
- No backward compatibility. Old outcome tags and the `courtlistener` field are removed, links in the repository that use them are rewritten, and external links are not redirected.

**Anti-goals:**

- A case page that implies the site vouches for its own accuracy.
- A build that depends on whether the library is present.
- Any private data from the library, including its location, in the repository or on the site.
- Damage to library material the owner relies on.

## Overview

```text
cases/*.md decisions[] ──► src/lib/case-schema.ts (Zod) + src/lib/courts.ts ──► src/lib/case-decisions.ts   (data flow, not imports)
                                                                                 headline, in force, labels, grouping
                                                     ┌──────────────┬──────────────┼──────────────┐
                                                     ▼              ▼              ▼              ▼
                                              case page       hubs           /cases/ filter   titles, search

owner's library ──► scripts/lib/read-source.mjs (child process) ──► scripts/authorities-check.mjs ──► terminal report
                         cases/*.md + scripts/authority-map.json ──┘
                    no path from the library into the build

staged lines, commit messages ──► .githooks/* ──► scripts/privacy-check.mjs (no library access)

CourtListener API ──► step-3 and step-5 readings (two models, deciding reading) ──► cases/*.md + docs/case-review-log.md
```

## Approaches

**A. Everything in each case file's front matter (chosen).** A `decisions[]` array replaces the single-decision fields, and a local script compares site data against the library. Each case stays in one file and the build has no dependency on the library. The cost is a one-time migration of 289 files.

**B. A separate `decisions` content collection**, one YAML file per decision. Rejected because it splits a case's facts across files.

**C. Generate decision data from the library.** Rejected because the site's facts would depend on a private folder with inconsistent court labels and missing opinion URLs.

**D. One page per ruling.** Rejected because a case's history is split across pages and hubs list the same case several times.

| Decision                     | Chosen                                                                                                           | Rejected and why                                                                                                                               |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Who confirms classifications | Two independent agent readings by different models, and a deciding reading on disagreement; the result is final. | Owner review of every classification: a human check, but a review stop for each of 289 cases.                                                  |
| Library writes               | A separate change, `library-authority-writer`.                                                                   | In this change: the writer edits hand-kept, cloud-synced records and needs its own design.                                                     |
| Headline decision            | The latest decision, unless one carries `headline: true`.                                                        | Always the latest: a later ruling the page does not discuss would take over the page.                                                          |
| Supersession                 | Stable decision `id`s; a later decision lists what it replaced, whole or by outcome.                             | Array indexes: inserting a decision silently repoints them.                                                                                    |
| Precedential weight          | Derived from `court`, plus a stored `published` flag.                                                            | A stored `weight` enum: can contradict `court`.                                                                                                |
| Plaintiff rulings grouping   | By the strongest in-force plaintiff-side outcome.                                                                | Final judgments only: too short to teach from.                                                                                                 |
| Outcome states               | Each outcome is in force or undone; a later defense or unknown ruling adds a note.                               | A second "standing" state that drops cases after a defense ruling: needs a second kind of entry and its own rules.                             |
| Privacy guard                | Three git hooks check staged lines and commit messages for four plain-text forms; `--all` by hand.               | Full-tree and push-range scans inside the hooks: more forms, but the extra forms arise when an agent opens a record, which agent rules forbid. |

## Decisions

"Reviewer" means the agent session that runs a step-3 batch, step-4 reconciliation, or step-5 review.

### 1. Case front matter

Case-level fields stay: `title`, `updatedDate`, `officers`, `tags`, `cites`, `citedBy`, and the body. `citation`, `court`, `dateDecided`, `docketNumber`, `courtlistener`, and `holding` move into `decisions[]`.

`src/lib/case-schema.ts` exports `caseSchema` (steps 1 to 4) and `caseSchemaFinal` (from step 5, with the fields marked "from step 5" required). Both are strict, so old fields fail the build, and both reject the five removed outcome tags. `decisions` holds at least one decision, sorted by `dateDecided`, oldest first; on a shared date, file order decides which is later.

| Field            | Required                                                                                                                              | Meaning                                                                                                                                                                                                                                                                                                                                              |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`             | yes                                                                                                                                   | Unique kebab-case id, named `<YYYY-MM>-<posture>` (`2024-09-motion-to-dismiss`; on an unconfirmed decision, the posture its docket shows, or `ruling` when it shows none), `-2` on a collision. Migration assigns `decision-1`; the first review renames ids, and later reviews keep them.                                                           |
| `citation`       | yes                                                                                                                                   | Reporter citation, or a slip citation ("No. 4:24-cv-00123 (E.D. Tex. June 3, 2025)") until one is assigned.                                                                                                                                                                                                                                          |
| `court`          | yes                                                                                                                                   | Full court name, a key in `src/lib/courts.ts` (Decision 4).                                                                                                                                                                                                                                                                                          |
| `dateDecided`    | yes                                                                                                                                   | Date of this decision.                                                                                                                                                                                                                                                                                                                               |
| `docketNumber`   | yes                                                                                                                                   | Docket number in the deciding court.                                                                                                                                                                                                                                                                                                                 |
| `posture`        | from step 5, except unconfirmed                                                                                                       | A Decision 2 posture value.                                                                                                                                                                                                                                                                                                                          |
| `outcomes`       | from step 5, except unconfirmed                                                                                                       | One or more Decision 2 values; mixed results list several.                                                                                                                                                                                                                                                                                           |
| `published`      | from step 5 on circuit, state high, and state intermediate decisions, except unconfirmed decisions and courts with a `published` rule | `true` for a published opinion, `false` for an unpublished one. Rejected on district courts, the Supreme Court, and the Supreme Court of Texas; on Texas courts of appeals only `false` is accepted, stored only for an opinion marked "do not publish" under Decision 4's rule; unset there counts as published, except on an unconfirmed decision. |
| `holding`        | yes                                                                                                                                   | This decision's holding, written to `README-STYLE.md`.                                                                                                                                                                                                                                                                                               |
| `opinionUrl`     | from step 5, unless `sourceKind` is `unknown`                                                                                         | Public URL of the opinion, or of the docket entry page. Rejected on personal-storage hosts (`src/lib/personal-storage.ts`), on `storage.courtlistener.com`, and with userinfo.                                                                                                                                                                       |
| `sourceKind`     | from step 5, and always on an unconfirmed decision                                                                                    | `opinion`, `docket-entry` (only when no opinion text is public), or `unknown`. Once `sourceKind` is set, `opinionUrl` is required for the first two and rejected for `unknown`.                                                                                                                                                                      |
| `unconfirmed`    | no                                                                                                                                    | `true` when no public source describes the ruling's outcome, or review could not settle a consistent classification.                                                                                                                                                                                                                                 |
| `supersedes`     | no                                                                                                                                    | `{ id, outcomes? }` entries naming earlier decisions on this page that this decision undid, whole or by the listed outcomes.                                                                                                                                                                                                                         |
| `laterTreatment` | no                                                                                                                                    | Treatment by a ruling that is not an entry on this page (below).                                                                                                                                                                                                                                                                                     |
| `headline`       | no                                                                                                                                    | `true` on the decision the page is about, when a later decision is not its subject. At most one.                                                                                                                                                                                                                                                     |

**Unconfirmed decisions.**

- They require `sourceKind` and carry no `outcomes`, `posture`, or `published`, so they never count toward outcome hubs, the grouping, the Outcome filter, title labels, or search outcome keywords. Their court, citation, and docket are used as usual.
- Their `supersedes` entries may only name a decision whole, and only when the docket shows the ruling replaces the earlier one whatever it decided, such as a ruling on an amended pleading that replaced every claim. An appeal of unknown outcome never gets one, since it may have affirmed.

**Later treatment.** `laterTreatment` is a list of `{ kind, note, case?, decision?, outcomes? }`. `case` is the slug of the case page that records the later ruling, and `decision` its `id` there (the page's headline when unset). A reference to a page not yet reviewed leaves `decision` unset until that page's review names its ids. Kinds:

- `reversed`: a ruling in the same case, recorded on another case page, undid this decision whole or in part (with `outcomes`). It applies the Supersession table as if both rulings were on one page. Requires `case`.
- `later-ruling`: a ruling in the same case, recorded on another case page, went for the defense: it has an in-force defense-side outcome and no in-force plaintiff-side outcome. Requires `case`; no `outcomes`.
- `overruled`: a later decision in another case overruled or abrogated this decision, whole or by the listed outcomes. When the later court rejected a holding that no outcome captures, the kind is `limited` (as _Pearson v. Callahan_ did to _Saucier v. Katz_).
- `limited`: a later decision narrowed or questioned this decision without undoing any outcome.

`note` is one sentence that states the treatment and names the treating citation ("Abrogated by _Smith v. Jones_, 123 F.4th 456."). The cross-page checks (named page and id exist, dates run forward, a `later-ruling` still passes its test) are in `scripts/case-decisions.test.mjs`; the full list is in `implementation-notes.md`.

**Headline decision.** The decision with `headline: true`, or the last one. It supplies the page header (citation, court, docket, date, holding), the title, the date in hub lists, the circuit hub placement, and the holding used in meta descriptions, cards, search, and related-case lists.

**Later history.** Every later ruling in the same case that review finds is its own decision entry, subject to Owner hold (Decision 8), with the `supersedes` entries the table below requires, unless another case page is about it. A ruling here is one that decides a claim, a defense, or an appeal, or sets aside an earlier ruling; scheduling, discovery, fee, mandate, settlement-approval, rehearing-denial, and certiorari-denial orders are not. A later ruling that no page is about is an entry on exactly one page, the one whose decisions include the ruling it most directly follows. Other pages in the same case record it in `laterTreatment` when `reversed` or `later-ruling` applies. When the body does not cover a later entry, the ruling the body covers gets `headline: true`. Pages whose decisions are not civil rights rulings against officials record only treatment by other cases.

**Outcome states.** Each outcome is **undone** when a later decision's `supersedes` entry names its decision whole or lists the outcome, or a `reversed` or `overruled` entry in `laterTreatment` applies to it (whole, or listing it). Otherwise it is **in force**.

Two notes report later rulings that undo nothing. Neither changes a hub, the grouping, a title, or the filter:

- "A later ruling in this case went for the defense": on a decision with an in-force plaintiff-side outcome, when a later decision that is not superseded has an in-force defense-side outcome and no in-force plaintiff-side outcome, or a `later-ruling` entry applies.
- "A later ruling in this case has an unknown outcome": on a decision with an in-force plaintiff-side outcome, when a later `unconfirmed` decision exists that is not superseded.

The defense note comes first. A later defense ruling on the merits leaves the earlier holding in place: a published appellate denial of qualified immunity is still the precedent plaintiffs cite after a loss at trial on remand.

**Supersession.** A later decision lists an earlier one in `supersedes` only in these cases. For each pair, the first row that fits governs:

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

Appellate rules: (1) list the reviewed ruling whole when the appeal undid every outcome for every claim and party; (2) list, on the same terms, each ruling that the reviewed ruling had affirmed; (3) otherwise list only the outcomes the appeal undid for every claim and party. An outcome that still stands for another claim or officer is not listed, so an interlocutory reversal of a QI denial leaves an unappealed dismissal in force.

Supersession is not chained: when a ruling that superseded earlier outcomes is itself reversed, the earlier outcomes stay superseded, and the reversing decision's outcomes carry the result.

**Superseded marker.** A decision is superseded when it has outcomes and none is in force, or, with no outcomes, when a `supersedes` entry or a `reversed` or `overruled` entry names it whole. It shows "Overruled or abrogated" when a whole `overruled` entry applies, otherwise "Superseded". On a decision that is not superseded, an outcome that is not in force is struck through, with "(no longer in force)" for screen readers. Every decision shows its notes and its `laterTreatment` notes.

**Worked example (to be confirmed in step 3; fields not relevant to supersession omitted).** If leave to amend covered every claim and party, _Young_ gets:

```yaml
decisions:
  - id: 2024-09-motion-to-dismiss
    court: United States District Court for the Northern District of Texas
    dateDecided: 2024-09-12
    posture: motion-to-dismiss
    outcomes: [dismissed, qi-granted]
  - id: 2025-03-motion-to-dismiss
    court: United States District Court for the Northern District of Texas
    dateDecided: 2025-03-21
    posture: motion-to-dismiss
    outcomes: [survived-dismissal, qi-denied, dismissed, qi-granted]
    supersedes:
      - id: 2024-09-motion-to-dismiss
```

Outcome features (topic hubs, the plaintiff grouping, titles, the Outcome filter, chips, search keywords) use in-force outcomes. Hub placement by court uses the court whatever the outcomes: an overruled Supreme Court case stays on the Supreme Court hub, and its title takes no outcome label.

### 2. Outcomes and posture

Plaintiff-side outcomes, in precedence order:

1. **Final wins:** `judgment-for-plaintiff`, `damages-awarded`
2. **Appeals won:** `reversed-for-plaintiff` (an appellate court reversed, vacated, or remanded a ruling against the plaintiff), `affirmed-for-plaintiff`, `defense-appeal-dismissed`
3. **Motions won or survived:** `summary-judgment-for-plaintiff` (on liability, in whole or in part), `survived-dismissal` (including claims allowed to proceed at § 1915 screening), `survived-summary-judgment`, `qi-denied`

Defense-side outcomes: `dismissed`, `qi-granted`, `summary-judgment-for-defense`, `judgment-for-defense`, `affirmed-for-defense`, `reversed-for-defense`, `plaintiff-appeal-dismissed`.

Neutral outcomes, for decisions that are not civil rights rulings against officials: `affirmed`, `reversed`, `vacated`, `other-ruling`. They join no hub. A civil rights ruling that sets aside an earlier ruling without deciding a claim for either side (a new-trial grant) lists `other-ruling`.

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
| affirms a dismissal, summary judgment for the defense, or a defense verdict   | `dismissed`, `summary-judgment-for-defense`, or `judgment-for-defense`     |
| reverses and renders judgment for the defense                                 | `judgment-for-defense`                                                     |
| vacates or remands to apply a corrected standard                              | nothing more                                                               |
| dismisses a defense interlocutory appeal                                      | `defense-appeal-dismissed` only                                            |
| dismisses the plaintiff's appeal                                              | `plaintiff-appeal-dismissed` only                                          |
| affirms QI for some officers and reverses for others                          | both `qi-granted` and `qi-denied`, with an appellate outcome for each part |

_Hope v. Pelzer_ lists `reversed-for-plaintiff` and `qi-denied`; _Tolan v. Cotton_ and _Barnes v. Felix_, which vacated and remanded, list only `reversed-for-plaintiff`.

Labels live in `src/lib/case-decisions.ts`, in title priority order: Judgment for Plaintiff, Damages Awarded, Reversed or Vacated for Plaintiff, Affirmed for Plaintiff, Defense Appeal Dismissed, Summary Judgment for Plaintiff, Survived Dismissal, Survived Summary Judgment, QI Denied, Dismissed, QI Granted, Summary Judgment for Defense, Judgment for Defense, Affirmed for Defense, Reversed or Vacated for Defense, Plaintiff Appeal Dismissed, Affirmed, Reversed, Vacated, Other Ruling.

Postures: `screening`, `motion-to-dismiss`, `summary-judgment`, `trial`, `post-trial`, `interlocutory-appeal`, `appeal`, `certiorari`, `other`, labeled in title case.

A magistrate judge's report and recommendation is never its own entry. When the district judge's order on it is public, the order is the entry. When the order exists but is not public, the entry is an `unconfirmed` district decision dated by the order. A report the district judge has not ruled on gets no entry; the body may describe it.

The old outcome tags are removed. `qualified-immunity`, `summary-judgment`, `malicious-prosecution`, `punitive-damages`, and `attorneys-fees` stay tags and move to the Legal basis filter group.

### 3. Hubs

A case joins a topic hub when one of its tags is in the hub's `tags` or one of its in-force outcomes is in the hub's new `outcomes` list. Hubs built on removed tags keep their URLs and switch to outcomes:

| Hub                                       | Was              | Outcomes                                                                          |
| ----------------------------------------- | ---------------- | --------------------------------------------------------------------------------- |
| `/cases/topic/qualified-immunity-denied/` | `qi-defeated`    | `qi-denied`                                                                       |
| `/cases/topic/dismissed-cases/`           | `case-dismissed` | `dismissed`, `summary-judgment-for-defense`, `judgment-for-defense`, `qi-granted` |
| `/cases/topic/survived-dismissal/`        | `survived-mtd`   | `survived-dismissal`                                                              |
| `/cases/topic/plaintiff-won/`             | `plaintiff-won`  | every plaintiff-side outcome, grouped                                             |

A case page shows one chip for each outcome hub it joins, after its tag chips, linked to the hub. A case on a state hub that no stored tag reaches gets a link to that hub in its "Browse related cases" line. The plumbing (the new helpers `hubCaseFromEntry`, `hubSummaryFromEntry`, the rekeyed lookup maps) is in `implementation-notes.md`.

**Claims Dismissed or Lost.** The dismissed-cases hub now holds partial dismissals, so its label is "Claims Dismissed or Lost" and its title "Section 1983 Cases With Claims Dismissed or Lost". Intro: "Lost claims show what a court needed and did not get. Each of these had claims dismissed or lost. Rulings usually say why: a complaint that lumped defendants together, a missing element, probable cause for some offense, a right that was not clearly established, or a claim against the city (a Monell claim) with no city policy behind it." Description: "Section 1983 cases where claims were dismissed or lost, in whole or in part, at the pleading stage, on summary judgment, at trial, or on appeal, and why: defendants lumped together, missing elements, probable cause, qualified immunity, and claims against the city with no city policy behind them."

**Survived dismissal.** Title: "Section 1983 Claims That Survived Dismissal". Description: "Section 1983 rulings in the case library that let claims go forward past a motion to dismiss or the court's first review of the complaint, or held on appeal that the complaint described enough facts to go forward." Intro: "These rulings let claims go forward. Some came on a motion to dismiss, some when the court first reviewed the complaint, and some on appeal. Getting past this stage does not mean the plaintiff won. Read how each complaint pleaded specific facts for each defendant, then open the case to see the later rulings it lists."

**QI denied.** Description: "Section 1983 cases where officers lost qualified immunity: the facts that made the violation obvious or the law clearly established." Intro: "These rulings denied qualified immunity, the defense that protects an officer unless the law, usually through earlier cases, had already made clear that what the officer did was illegal. A Supreme Court decision, or a published decision from your circuit's federal appeals court, can help you show this. It must have come out before the officer acted. It helps most when its facts are close to yours. A district court denial lets that case move forward, but the officer can usually appeal it right away. A district court ruling binds no other court. Before you cite a case, check its date, its court label, and its later history."

**Rulings for the Plaintiff.** Label "Rulings for the Plaintiff", title "Section 1983 Rulings for the Plaintiff". Description: "Section 1983 rulings in the case library that went the plaintiff's way: final wins, appeals won, and motions won or survived." Intro: "Use these cases to see what it takes to get past each stage of a Section 1983 case. Each case is listed once, under its strongest ruling for the plaintiff. A ruling stops counting here once a later ruling shown on its case page undoes it. Some of these cases had later rulings for the defense. Open the case to see the later rulings it lists."

The hub shows one `h2` group per non-empty group, newest first within each, and its `ItemList` follows group order. A case appears once, in the group of its highest-precedence in-force plaintiff-side outcome. Group text:

- Final wins: "The plaintiff won a judgment or damages."
- Appeals won: "An appeals court or the U.S. Supreme Court reversed or sent back a ruling against the plaintiff, upheld a ruling for the plaintiff, or dismissed the defense's appeal."
- Motions won or survived: "The plaintiff won summary judgment on liability, or claims got past the court's first review of the complaint, a motion to dismiss, a summary judgment motion, or a qualified immunity defense."

**Circuit hubs.** Each federal appeals circuit description ends "District court rulings listed here bind no other court." The Fifth Circuit description's "decides most of the cases in this library" becomes "decides more of the cases in the case library than any other court". The circuit note reads "Published circuit opinions and Supreme Court decisions can make the law clear enough to defeat qualified immunity in the {label}. District court decisions from the circuit are listed here for how they apply that law." (the Fifth Circuit's first sentence reads "Published circuit opinions, unpublished Fifth Circuit opinions issued before 1996, and Supreme Court decisions can make the law clear enough to defeat qualified immunity in the {label}."). Meta descriptions read "Federal court decisions from courts in the {label} that matter to Section 1983 cases." and, for the Supreme Court, "U.S. Supreme Court decisions in the case library that matter to Section 1983 cases." The Supreme Court description begins "On questions of federal law, Supreme Court decisions bind every federal and state court." Hub count lines and the statute-of-limitations pages say "in the case library", and the limitations page's count reads "The case library lists N cases under {State}."

**Win-rate invitations removed.** On `/cases/`, the paragraph linking `?tags=plaintiff-won%2Cpro-se` becomes "To see rulings that went the plaintiff's way, open [Rulings for the Plaintiff](/cases/topic/plaintiff-won/)." In the article, the paragraph beginning "Want to know how hard it is to win a § 1983 case pro se?" becomes "Want to see what it takes to get past each stage? Read [Rulings for the Plaintiff](/cases/topic/plaintiff-won/). It lists each case once, under its strongest ruling for the plaintiff that no later ruling shown on its case page has undone."

### 4. Courts, levels, and publication

`src/lib/courts.ts` maps each full court name to `{ level, shortName, circuit?, published? }`. The build fails on an unknown court. The table holds every court in `cases/` today; a court added during review (steps 3 and 5) gets a row. `circuitForCourt` reads the table, and its name-parsing regexes are deleted.

| Court                                                                                            | Level                | Short name                                 | Circuit              |
| ------------------------------------------------------------------------------------------------ | -------------------- | ------------------------------------------ | -------------------- |
| U.S. Supreme Court                                                                               | `supreme-court`      | U.S.                                       | `supreme-court`      |
| United States Court of Appeals for the First through Eleventh Circuit                            | `circuit`            | 1st Cir. … 11th Cir.                       | `first` … `eleventh` |
| United States District Court for the Northern, Western, Southern, and Eastern Districts of Texas | `district`           | N.D. Tex., W.D. Tex., S.D. Tex., E.D. Tex. | `fifth`              |
| United States District Court for the Southern District of New York                               | `district`           | S.D.N.Y.                                   | `second`             |
| United States District Court for the Eastern District of Louisiana                               | `district`           | E.D. La.                                   | `fifth`              |
| United States District Court for the District of South Carolina, and of Maryland                 | `district`           | D.S.C., D. Md.                             | `fourth`             |
| Texas Court of Criminal Appeals                                                                  | `state-high`         | Tex. Crim. App.                            | none                 |
| Supreme Court of Texas                                                                           | `state-high`         | Tex.                                       | none                 |
| Texas Court of Appeals (bare, and the First, Thirteenth, and Fourteenth Districts)               | `state-intermediate` | Tex. App. (with the district)              | none                 |

The Supreme Court of Texas carries `published: "always"`, and the Texas courts of appeals `published: "unless-marked"`: under Tex. R. App. P. 47.7, `published: false` is stored only for criminal opinions marked "do not publish" and civil opinions so marked before 2003, and every other opinion counts as published. Step 3 corrects the bare "Texas Court of Appeals" to the deciding district when the opinion names one.

A circuit decision is **precedential** when (A) `published` is `true`, or it is an unpublished Fifth Circuit opinion dated before January 1, 1996 (5th Cir. R. 47.5.3), and (B) it is not superseded. A circuit decision with `published` unset is "publication not confirmed" and outside the precedential split. Any other circuit decision is not precedential. A partly overruled decision keeps its level.

| Filter level              | Filter button                                    | Label on the decision                                                                                                                                                                                                                                          |
| ------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `supreme-court`           | U.S. Supreme Court                               | U.S. Supreme Court                                                                                                                                                                                                                                             |
| `circuit-precedential`    | Federal appeals court, precedential              | Federal appeals court, published opinion, 5th Cir. (pre-1996: "…, unpublished opinion, 5th Cir. (precedential: issued before 1996)")                                                                                                                           |
| `circuit-nonprecedential` | Federal appeals court, not precedential          | Federal appeals court, unpublished opinion, 5th Cir.; for a superseded decision, its published or unpublished label with no precedential note                                                                                                                  |
| `circuit-unconfirmed`     | Federal appeals court, publication not confirmed | Federal appeals court opinion (publication not confirmed), 5th Cir.                                                                                                                                                                                            |
| `district`                | District court                                   | Federal district court opinion, N.D. Tex.                                                                                                                                                                                                                      |
| `state-high`              | State high court                                 | State high court opinion, Tex. Crim. App.; "Unpublished state high court opinion, …" when `false`; "(publication not confirmed)" when unset on a court with no `published` rule, or on an unconfirmed decision of a court without a `published: "always"` rule |
| `state-intermediate`      | State appeals court                              | State appeals court opinion, Tex. App. (Houston [1st Dist.]); "Unpublished …" when `false`; "(publication not confirmed)" when unset on a court with no `published` rule or on an unconfirmed decision                                                         |

Each label links to "How this site labels courts" (`#how-this-site-labels-courts`) in `terms-and-concepts-content/binding-precedent.md`, a new section:

> Each decision on a case page shows the level of the court that decided it:
>
> - **U.S. Supreme Court:** binds every court on questions of federal law.
> - **Federal appeals court, published opinion:** binds the district courts in that circuit and later panels of that court (the groups of judges, usually three, that hear each appeal).
> - **Federal appeals court, unpublished opinion:** not precedent. No court has to follow it in another case, including the court that issued it. It still controls the case it decided. The Fifth Circuit treats its unpublished opinions issued before January 1, 1996 as precedent, and the label says so.
> - **Publication not confirmed:** the site has no record of whether the court published this opinion. Open the opinion, when one is linked, to check. Federal appeals courts usually mark an unpublished opinion near the top of the first page, with a notice such as "unpublished." Texas appeals courts put the notice at the end (see below).
> - **Federal district court opinion:** binds no other court.
> - **State high court opinion:** a published ruling binds that state's lower courts on the questions within its jurisdiction. On federal law, it does not bind federal courts. In Texas, unpublished opinions of the Court of Criminal Appeals are not precedent.
> - **State appeals court opinion:** a published opinion binds some or all of that state's trial courts. In some states it binds every trial court, and in others mainly the trial courts in that appeals district. In Texas, criminal opinions marked "do not publish," and civil opinions marked "do not publish" before 2003, are not precedent; the notice appears at the end of the opinion. A Texas civil memorandum opinion issued since 2003 is precedent.
> - **Superseded**, or **Overruled or abrogated:** a later ruling replaced or undid the decision, so it no longer carries the weight its court level would give it. A court abrogates a decision when a later ruling undoes its rule without formally overruling it.
>
> The short name after each label ("5th Cir.", "N.D. Tex.") is the court's standard abbreviation.
>
> If your case is in federal court and your claim depends on state law, look for authority in this order:
>
> 1. A decision of the state's highest court on that question. The federal court follows it.
> 2. If there is none, your circuit's earlier reading of that state law. A federal district court follows it unless a later state decision or a change in the statute changes the answer.
> 3. If there is neither, the state's appeals court decisions. The federal court uses them to predict how the state's highest court would rule, and usually follows them.

**State hubs.** A case is on a state hub when it carries that state's tag, or when its headline decision is a circuit decision and the state is in that circuit; a Supreme Court headline adds `national` to the State filter list (it has no hub). The State buttons and counts on `/cases/` use the same list. Review (steps 3 and 5) sets each reviewed case's stored state tag to the one state where the case arose and removes `national`; `caseSchemaFinal` rejects more than one state tag (a case that arose in no state has none) and a stored `national`.

- Intro: "These are the cases in the case library that arose in {state}, plus cases whose main ruling came from the {circuit}, the federal appeals court that covers {state}. A published {circuit} decision binds the federal district courts in {state} and later {circuit} panels (the groups of judges that hear each appeal). Each decision's court label shows which court decided it and, for an appeals court, whether the opinion was published. On questions of federal law, U.S. Supreme Court decisions apply in every state."
- A link after the intro: "See the U.S. Supreme Court decisions in the case library".
- Note: "A case is listed under a state when it arose there. A case whose main ruling came from a federal appeals court is also listed under every state that court covers." The limitations-period text after it stays.

### 5. Case page layout

The header shows the headline decision's citation, court, docket, date, holding, and a "Read the opinion ↗" link to its `opinionUrl` ("Read the docket entry" for a docket entry), opening in a new tab with screen-reader text. With neither `opinionUrl` nor `sourceKind` set (before step 5), no source line is shown. With `sourceKind: unknown`, it shows "We have not found a public copy of this ruling." and a link to the contact form at `https://policeconduct.org/about/contact/`: "Know where to find the opinion in {case title} ({citation})? Send us a link".

Below the header and before the chips and body, a "Decision" or "Decisions" `h2` block lists every decision, oldest first. Each entry shows its date, court-level label, superseded marker, posture, outcome labels (struck through when undone, on a decision that is not superseded), the unconfirmed note, the Outcome-states notes, and the `laterTreatment` notes (linked to the later case when `case` is set). With several decisions, entries form an ordered list, each with an `h3` of its date and court label, and each shows its own citation, docket number, holding, and source link (for `sourceKind: unknown`, the not-found sentence and contact link).

### 6. `/cases/` filter

| Before                 | After                                                                                                        |
| ---------------------- | ------------------------------------------------------------------------------------------------------------ |
| State                  | State, from the hub list (Decision 4); `national` shown as "Nationwide"                                      |
| What the police did    | unchanged                                                                                                    |
| What happened in court | Outcome: in-force outcomes                                                                                   |
| (none)                 | Court: the seven filter levels, from every decision (🏛️)                                                     |
| What kind of case      | unchanged                                                                                                    |
| Legal basis            | plus `qualified-immunity`, `summary-judgment`, `malicious-prosecution`, `punitive-damages`, `attorneys-fees` |

The URL carries `outcome=` and `level=` beside `tags=`. Within the Outcome group and within the Court group a case matches any selected value; across groups it must match all. Filters match cases, not single rulings, and the help text says so. Buttons show counts and hide at zero. Pill text, focus behavior, and help text are in `implementation-notes.md`.

### 7. Library report (local only, read only)

`npm run authorities:check` runs `scripts/authorities-check.mjs`. It reads case front matter, `scripts/authority-map.json`, and the library at `AUTHORITIES_DIR`. It never writes inside the library.

**Reads.** Each `SOURCE.yaml` is read by `scripts/lib/read-source.mjs` in a child process with a timeout. It catches every error, prints only `{ tier, citation, docketNumber, uri }` as JSON or nothing, and its stderr is discarded. A read that times out is reported as Unreadable SOURCE.yaml. After a fixed number of timeouts the run stops with exit 2 and "library not available", printing no report. `README.md` tells the owner to make the library folder available offline before running it.

**Folders.** `scripts/authority-map.json` (committed, public data only) maps a slug and decision id to a `folder` and to `sameDecision`, a list of library citations confirmed from the public opinion as parallel citations. Without a mapped `folder`, the headline decision uses the folder named like the slug, unless the map gives that folder to another decision of the case; other decisions have none. The script looks in `verified/cases/` first, then `candidates/cases/`.

**Fields mode.** `--fields <slug>` prints, for each folder the report names for that case, only the folder name, `spec.citation`, the docket number, and `spec.source.storage.uri`. A URI that is not `http(s)`, is on a personal-storage host, or carries userinfo or a query string prints as `non-web`, `personal-storage`, or `credentialed`. Agents get library fields only this way and never open a record.

**Suggested folders.** For a decision with no folder, or one that does not Match, the report lists folders whose name starts with the slug's first word and a hyphen and whose record gives Match or Same docket. Folders starting with another word (`estate-of-`, `in-re-`) are not suggested.

**Status.** Verified when the folder is in `verified/cases` and its tier label is `verified`; otherwise Candidate. A decision that resolves to no existing folder is No folder. A non-headline decision with no mapped `folder` has no status and is listed with its suggested folders.

**Comparison.** Rows are checked in order; the first that applies decides:

| Site decision     | Library record                                                                          | Result                        |
| ----------------- | --------------------------------------------------------------------------------------- | ----------------------------- |
| any               | citation equal to a `sameDecision` entry                                                | Match                         |
| reporter citation | same reporter citation                                                                  | Match                         |
| any               | both dockets known and equal, and the library citation's full date equals `dateDecided` | Match                         |
| any               | both dockets known and equal, date absent or different                                  | Same docket, date not matched |
| any               | both dockets known and different                                                        | Citation mismatch             |
| reporter citation | different reporter citation                                                             | Citation mismatch             |
| any               | anything else                                                                           | Cannot compare                |

The library docket is the record's docket number, or else the docket after "No." or "Nos." in its citation. It is unknown when the record's docket is absent or `undetermined` and its citation gives none; then the docket rows do not apply.

Findings: Citation mismatch; Same docket, date not matched; Folder holds another decision (the headline decision resolves to the slug-named folder, which Matches another decision of the case); Cannot compare; Incomplete library citation (absent, "TBD", or no digits); Old front matter; Slip citation (a Supreme Court or circuit citation still in slip form); Unused map entry; Missing SOURCE.yaml; Unreadable SOURCE.yaml.

Library hygiene (tier labels that do not match their directory, candidate copies of verified folders, extra metadata files, URIs that are not a specific opinion) is left to `library-authority-writer`.

**Output.** Plain text to the terminal, cases sorted by slug, one line per decision with its id, folder, status, citation, and findings, then counts per status and finding. It holds only public names: slugs, ids, folder names, statuses, findings, and site citations. It never prints library paths or notes. `--out <path>` also writes the report to a file, and is refused inside `AUTHORITIES_DIR`. A complete run exits 0 whatever the findings; the timeout stop exits 2. A configuration error (library missing or without `verified/cases`, a bad map, an unparsable case file) exits 2 with one line on stderr that names no library path (a case file is named by its repository path).

### 8. Migration script and review rules

`scripts/migrate-case-decisions.mjs` converts each case's single-decision fields into `decisions[0]` (`id: decision-1`), removes the outcome tags, and fills drafts: `qi-defeated` becomes `qi-denied`, `qi-granted` stays, `case-dismissed` becomes `dismissed`, `survived-mtd` becomes `survived-dismissal`; `plaintiff-won` is dropped; `published` comes from the citation on circuit decisions (F., F.2d, F.3d, F.4th give `true`; F. App'x gives `false`; else unset); `opinionUrl` comes from `courtlistener` with `sourceKind: opinion`; `posture` is unset. It runs again on every sync until step 5 deletes it.

**Review rules (steps 3 to 5).** The full order of passes and the per-pass inputs are in `implementation-notes.md`.

- **Pages in one case.** Every page in the same case is reviewed in the same batch. Pages are in one case when they share a docket, when one's ruling is in another's history, or when one's docket is the lower-court docket of another (_Bryan County v. Brown_ and _Brown v. Bryan County_).
- **Sources.** Classifications are read from the decision's own public opinion or order, or, when that holds no text, from a public opinion in the same or a later case that describes the ruling. Never from library files.
- **Opinion URL.** In order: the existing link once it passes the identity check; the folder's `storage.uri` when the decision Matches and the URL is a public, specific opinion; or research on CourtListener, the court's site, govinfo, or the Library of Congress. Before writing any `opinionUrl`, the reviewer confirms that caption, court, date, and docket match, and logs `identity=confirmed`. A CourtListener docket entry is linked as its entry page, never the whole docket. CourtListener is read through its v4 API, rate-limited (the rate is in `implementation-notes.md`). `npm run links:courtlistener` confirms only that a docket exists; the identity check confirms the entry.
- **No source.** When no source describes the ruling, the decision is `unconfirmed`. Its holding says what the motion or ruling addressed without stating what it decided. Its block shows "Outcome unknown" (`unknown` or `docket-entry`) or "Read the opinion for this ruling's outcome" (`opinion`). No page is removed for lack of a source; a link a reader sends gets the same identity check.
- **Two readings.** Outcomes, `published`, `supersedes`, and `overruled` and `limited` entries are read twice, independently, by Claude Opus 5.5 and Claude Fable 5.2, with the "First reading" and "Second reading" prompts in `scripts/AUDIT-INSTRUCTIONS.md`. Each gets the opinion text, the page's decisions without their holdings and without the drafted values of the decision being read, the case's other pages for context, the history check's results, and the Decision 1, 2, and 4 rules, but never the site's holding or body. Decisions in one case are read in date order, each after every earlier one is settled. When the readings disagree on a field, a deciding reading (Claude Opus 5.5, "Deciding reading" prompt) settles it, and its value is final.
- **Single readings.** The reviewer sets `posture` before the readings and `headline` and the state tag after them, each logged.
- **Cross-page and mirror passes.** After the readings, `reversed` entries between pages are read by the same two-reading process. Each `reversed` entry is then copied onto every decision the reversed ruling affirmed, with that decision's own undone outcomes. Then `later-ruling` entries are added by the defense test, and stale ones removed.
- **Broken rules.** When settled values break a cross-field rule, every decision it touches is set `unconfirmed`, keeping only whole-decision entries the docket supports, and its holding follows the No source rule.
- **Holding check.** A separate reading by the second model confirms or rewrites each new or rewritten holding, logged `holding=confirmed` or `holding=rewritten`.
- **History check.** The reviewer checks each decision's later history through the CourtListener v4 API with the owner's `COURTLISTENER_API_TOKEN`, and adds each later ruling under Decision 1, Later history. It logs `history=checked`, `history=partial-docket` (CourtListener holds no docket entries after a district or state decision), or `history=unavailable`.
- **Treatment search.** A CourtListener search for opinions that cite the decision with overruling or narrowing terms, with a hit cap; readings get the citing paragraphs. It is not a citator. The query and the start-up check are in `implementation-notes.md`.
- **Owner hold.** A page whose history check finds more than five later rulings is held, with every page in its case, and named in the batch commit message. The owner approves adding them all or limits entries to rulings that change an outcome's state or add a note.
- **Review log.** Every classification goes into `docs/case-review-log.md`, one line per decision with each field's value, the source, identity, history, treatment search, holding check, and models, and, on disagreement, each reading and the deciding one. It holds slugs, values, and public citations and URLs only. The line format is in `implementation-notes.md`.
- **Private library material.** The reviewer sees library fields only through `--fields`, and only for folders the report names. No agent opens a `SOURCE.yaml` or any other library file, and nothing from a record but the citation, docket number, and `storage.uri` goes into the repository (folder names are not record contents).
- **Separate rulings.** When two pages hold distinct rulings that share a docket, the reviewer adds the decision pair to `SEPARATE_RULINGS` in `scripts/case-duplicates.test.mjs` (Decision 9).
- **Links.** Each batch runs `npm run links:validate` and `npm run links:courtlistener` and updates `lychee.toml` and `lychee.ci.toml`.

### 9. Titles, duplicates, and search

`caseTitle` in `src/lib/seo.ts` takes the headline decision's citation, court, and in-force outcomes. The topic label comes from tags, as today. The second label is "QI Split" for `qi-denied` plus `qi-granted` when no final-win or appeals-won outcome is in force, otherwise the highest-priority outcome label, otherwise "Qualified Immunity" from the tag (a tag label, not an outcome label).

`findDuplicateCases` compares two cases: the same case name, or, for any decision pair, the same reported citation or the same docket under today's `sameDocket()` rule. `SEPARATE_RULINGS` pairs exempt a decision pair from the docket comparison and the two pages from the case-name comparison.

Search keywords hold every decision's citation and docket and the case's in-force outcome labels. The search description is the headline holding.

### 10. Privacy check

`scripts/privacy-check.mjs` uses Node built-ins only. It opens no library record and does not load the map or case front matter as data; it scans their text like any other file.

- **What it scans.** By default, the lines the staged change adds against `HEAD`; a merge is checked against `HEAD` only, so a flagged line the parent brings in is refused at the merge. `--message <file>` scans a commit message, skipping `#` lines and anything after the scissors line. `--all` scans every regular tracked file in the working tree, skipping symlinks and missing files. Binary files and diff header lines are skipped.
- **What it flags,** case-insensitively: the home folder (`HOME`); the `AUTHORITIES_DIR` value and its distinctive segments (those with a digit, `@`, or a space, when next to a `/`); the macOS cloud-sync folder prefix, built in code from parts so neither this design nor the code contains it; and the `COURTLISTENER_API_TOKEN` value. With `AUTHORITIES_DIR` unset it warns and runs the other checks.
- **Exit codes.** 0 clean; 1 on a hit, printing the file and line number, never the matched text; 2 when `git` fails.
- **Hooks.** `.githooks/pre-commit`, `.githooks/pre-merge-commit`, and `.githooks/commit-msg`, enabled once with `git config core.hooksPath .githooks`, fail closed. `AGENTS.md` forbids `--no-verify` on commits and merges.
- **By hand.** `npm run privacy:check -- --all` in step 2 and step 5; it is not part of `npm run validate`. Pull request titles and bodies are checked by hand before every push.

## File Changes

| Path                                                                                                                                                              | Action              | Step    | Change                                                                                                                                                                                                                                                                                                                                                             |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/lib/case-schema.ts`                                                                                                                                          | Create              | 1       | `caseSchema` and `caseSchemaFinal` (Decision 1).                                                                                                                                                                                                                                                                                                                   |
| `src/lib/courts.ts`                                                                                                                                               | Create              | 1, 3, 5 | Court table (Decision 4).                                                                                                                                                                                                                                                                                                                                          |
| `src/lib/case-decisions.ts`                                                                                                                                       | Create              | 1       | Headline, in-force, superseded, notes, grouping, levels, labels, block model.                                                                                                                                                                                                                                                                                      |
| `src/lib/personal-storage.ts`                                                                                                                                     | Create              | 1       | Personal-storage host list for the schema and `--fields`.                                                                                                                                                                                                                                                                                                          |
| `src/content.config.ts`                                                                                                                                           | Modify              | 1, 5    | `caseSchema`, then `caseSchemaFinal`.                                                                                                                                                                                                                                                                                                                              |
| `src/lib/case-hub-index.ts`, `src/lib/case-hubs.ts`                                                                                                               | Modify              | 1       | Outcome hubs, grouping, derived states, hub copy (Decisions 3, 4).                                                                                                                                                                                                                                                                                                 |
| `src/lib/seo.ts`                                                                                                                                                  | Modify              | 1       | `caseTitle` (Decision 9).                                                                                                                                                                                                                                                                                                                                          |
| `src/layouts/Case.astro`, `src/layouts/CaseHub.astro`                                                                                                             | Modify              | 1       | Decision block, header, chips, grouped hub.                                                                                                                                                                                                                                                                                                                        |
| `src/pages/cases/**`, `src/pages/index.astro`, `src/pages/statute-of-limitations/[state].astro`, `src/pages/articles/[...slug].astro`, `src/pages/search.json.ts` | Modify              | 1       | Read decisions; filter and hub copy (Decisions 3 to 6, 9).                                                                                                                                                                                                                                                                                                         |
| `src/styles/global.css`                                                                                                                                           | Modify              | 1       | `tag-chip--court` and outcome-chip hover.                                                                                                                                                                                                                                                                                                                          |
| `scripts/lib/case-duplicates.mjs`, `scripts/case-duplicates.test.mjs`                                                                                             | Modify              | 1, 3, 5 | Per-decision comparison (Decision 9).                                                                                                                                                                                                                                                                                                                              |
| `scripts/seo.test.mjs`, `scripts/case-decisions.test.mjs`                                                                                                         | Modify, Create      | 1       | Unit and content tests.                                                                                                                                                                                                                                                                                                                                            |
| `scripts/migrate-case-decisions.mjs` and its test                                                                                                                 | Create, then Delete | 1, 5    | Migration (Decision 8).                                                                                                                                                                                                                                                                                                                                            |
| `scripts/remap-tags.mjs`                                                                                                                                          | Delete              | 1       | Unused one-off that names the removed tags.                                                                                                                                                                                                                                                                                                                        |
| `tests/a11y/case-filters.spec.ts`                                                                                                                                 | Modify              | 1, 3    | Filter, grouped hub, chips; Young's block in step 3.                                                                                                                                                                                                                                                                                                               |
| `terms-and-concepts-content/binding-precedent.md`, `articles/you-will-probably-lose-you-might-sue-anyway-heres-why-that-still-matters.md`                         | Modify              | 1       | Glossary section (Decision 4), and "published" added to the existing sentences that say a circuit decision binds ("A decision by your circuit court binds…", the next sentence on Fifth Circuit decisions binding in Louisiana and Mississippi, and the "**Binding precedent** (from your circuit or the Supreme Court)" bullet); win-rate paragraph (Decision 3). |
| `USER-STORIES.md`, `requirements.md`                                                                                                                              | Modify              | 1       | US-100: outcome split done; circuit filter still open.                                                                                                                                                                                                                                                                                                             |
| `cases/*.md`                                                                                                                                                      | Modify              | 1, 3, 5 | Migrated, then reviewed.                                                                                                                                                                                                                                                                                                                                           |
| `package.json`, `package-lock.json`                                                                                                                               | Modify              | 1, 2, 5 | `yaml` devDependency; new scripts and tests (`implementation-notes.md`).                                                                                                                                                                                                                                                                                           |
| `scripts/privacy-check.mjs` and its test, `.githooks/*`                                                                                                           | Create              | 2       | Decision 10.                                                                                                                                                                                                                                                                                                                                                       |
| `scripts/lib/read-source.mjs`, `scripts/authorities-check.mjs` and its test, `scripts/fixtures/authorities/`, `scripts/authority-map.json`                        | Create              | 2, 4    | Decision 7; fixtures are synthetic, written from the contract.                                                                                                                                                                                                                                                                                                     |
| `.prettierignore`                                                                                                                                                 | Modify              | 2       | Ignore the library fixtures.                                                                                                                                                                                                                                                                                                                                       |
| `docs/content-plan-from-skills-2026-09-05.md`                                                                                                                     | Modify              | 2       | Remove the home-folder path on line 4.                                                                                                                                                                                                                                                                                                                             |
| `README.md`                                                                                                                                                       | Modify              | 1, 2    | Token note; hooks; offline library.                                                                                                                                                                                                                                                                                                                                |
| `AGENTS.md`                                                                                                                                                       | Modify              | 2       | Case editing rule; no `--no-verify`.                                                                                                                                                                                                                                                                                                                               |
| `scripts/AUDIT-INSTRUCTIONS.md`                                                                                                                                   | Modify              | 2       | The lasting rules for adding or editing a case (Decisions 1, 2, 4, 8) and the three reading prompts; old library steps removed.                                                                                                                                                                                                                                    |
| `docs/case-review-log.md`, `lychee.toml`, `lychee.ci.toml`                                                                                                        | Create, Modify      | 3       | Review log; link-check hosts.                                                                                                                                                                                                                                                                                                                                      |

## Test Plan

- **Schema:** both schemas accept single- and multi-decision cases and reject each rule in Decision 1: old fields, removed tags, unsorted decisions, duplicate ids, bad `supersedes` references, `published` where it is rejected, unknown courts, the `sourceKind` and `opinionUrl` pairing, personal-storage, CourtListener storage, and userinfo URLs, two `headline` decisions, outcomes or posture on an unconfirmed decision, and `laterTreatment` kinds outside the four. `caseSchemaFinal` requires the step-5 fields and at most one state tag. The full list is in `implementation-notes.md`.
- **Content:** every `laterTreatment` reference names an existing page and id, dated on or after its decision; every `later-ruling` still passes its test; every court is in `courts.ts`.
- **Outcome states:** each Supersession row gives its stated in-force outcomes; _Young_ leaves the 2025 outcomes in force; a partial `supersedes` or `overruled` undoes only the named outcomes; `limited` undoes nothing; supersession is not chained.
- **Notes:** a QI denial followed by a defense verdict stays in force, stays on its hubs, and shows the defense note; a later unconfirmed ruling adds the unknown-outcome note and leaves the denial on its hubs; a later ruling with mixed outcomes adds no defense note; a `later-ruling` entry adds the defense note.
- **Cross-page:** a vacatur on another page undoes both the summary judgment and its affirmance through `reversed` and its mirror copy; an amended-complaint ruling on another page undoes the dismissal through a `reversed` entry.
- **Specific sequences:** interlocutory reversal of a QI denial keeps the Monell dismissal in force; a partial affirmance that leaves each reviewed outcome standing for some claim or party lists no `supersedes`; a reinstated verdict is a final win; JMOL after a plaintiff's verdict undoes the verdict and keeps the earlier survivals; a new-trial grant undoes the verdict; a district ruling on remand cannot supersede the circuit decision.
- **Grouping:** each case lands in one group by its strongest in-force plaintiff-side outcome; neutral outcomes join none.
- **Labels:** each row of the court-level table, including pre-1996 Fifth Circuit, publication not confirmed, superseded published decisions, and the Texas rules.
- **Case page:** the decision block shows each entry's fields and notes; unknown sources show the contact text; unconfirmed decisions show their note and no outcome labels; `headline: true` drives the header, title, hubs, and search.
- **Hubs:** in-force outcomes place cases on outcome hubs; derived states add Louisiana and Mississippi for a Fifth Circuit headline; an overruled Supreme Court case stays on its hub.
- **Titles:** _Barnes_'s headline decision yields the outcome label "Reversed or Vacated for Plaintiff"; "QI Split"; the tag fallback; `maxLength`.
- **Duplicates:** shared citations on any decision are duplicates; `SEPARATE_RULINGS` exempts a pair's docket comparison and the two pages' case-name comparison.
- **Migration:** the tag mapping, each `published` rule, and an unchanged second run.
- **Filters (a11y):** Outcome and Court filtering, counts that match cards, the derived-state links, and Young's two-entry block from its batch.
- **Report:** each status, comparison row, finding, exit code, `--fields` masking, the timeout stop, stderr isolation, the `--out` refusal, and an unchanged fixture library after a run.
- **Privacy check:** each flagged form in staged lines, messages, and `--all`; the skips; case-insensitive matching; and the three hooks refusing commits and merges in a temporary repository that holds the hooks and a copy of `scripts/privacy-check.mjs`.
- **Build independence:** `astro build` passes with no library and no `.env`.

## Risks / Trade-offs

- **Review cost** → About 300 decisions at two or three readings each, plus holding checks, history checks, and treatment excerpts. Mitigation: the migration drafts values, batches stop and resume, and the first batch records its cost per case; the owner decides whether to continue.
- **Unreviewed classifications** → No human checks the readings. Mitigation: two models with different prompts, a deciding reading, readings that never see the site's holding or body, and a committed log. Residual: `posture`, `headline`, `unconfirmed`, `sourceKind` and `opinionUrl`, ids, the state tag, `laterTreatment` note text, `later-ruling` entries, and mirror copies are single readings, logged.
- **Stale history** → CourtListener holds only the docket entries that RECAP users (people who upload federal filings bought from PACER, the federal courts' paid records system) uploaded, so a later defense ruling may be missed. The log marks these decisions `history=partial-docket`, and no page claims a case went no further.
- **Treatment by other cases** → The treatment search can miss an overruling. No page claims a decision is still good law; the precedential Court level reflects publication and the later history the case library records.
- **Missing opinions** → 29 site cases have no slug-named folder and some rulings have no public opinion. Each is researched; with no source, the page asks readers for one.
- **Drift between site and library** → The report lists every mismatch, and step 5 re-runs it.
- **Damage to the library** → The report opens files for reading only, and a test checks the fixture library is unchanged.
- **Cloud sync** → A read of an online-only file can block. Each read runs in a child process with a timeout, the run stops after repeated timeouts, and the README asks for the folder to be offline. Directory listings have no timeout; accepted.
- **Privacy leak** → The hooks catch four plain-text forms in staged lines and commit messages. They do not catch pasted record contents, encoded or library-relative paths, commits made without hooks (cherry-pick, revert, rebase, `git am`, the GitHub web interface, fast-forward merges), tag messages, git notes, PR text, file names, or binary files. Those rest on the agent rules: only `read-source.mjs` parses a record, agents use `--fields`, and the report prints only public names.
- **Leaks already in history** → `main`'s history holds the library location. This branch removes it from `requirements.md` and `scripts/AUDIT-INSTRUCTIONS.md` and step 2 removes the home path from the docs file. Rewriting history is the owner's call.
- **Long-running branch** → Cases added on `main` during the work would not match the schema. Each sync migrates them, and step 5 reviews them.
- **Old filter links** → Bookmarks with `?tags=qi-defeated` show an empty result with a pill to remove. Accepted: no backward compatibility (Non-Goals), and `plaintiff-won` has no faithful mapping.
- **State hubs can drop** → Cutting stored state tags may drop a state below the hub minimum (`STATE_HUB_MIN`, 10 cases, in `src/lib/case-hub-index.ts`). Each batch names any hub that drops in its commit message.

## Migration Plan

Every commit leaves a passing build and `npm run validate`. The branch squash-merges into `main`; PR previews may show intermediate content. From step 2.3 on, the hooks run before every commit; earlier commits are checked by hand for the four forms.

1. **Cutover**, one commit: every step-1 row. Run the migration over all 289 files; `src/content.config.ts` uses `caseSchema`.
2. **Report:**
   1. Add `AUTHORITIES_DIR` and `COURTLISTENER_API_TOKEN` to the untracked `.env`.
   2. Commit the privacy check, its test, and the hooks, after running the check by hand on the staged change.
   3. Run `git config core.hooksPath .githooks` and confirm a throwaway line holding the home folder is refused.
   4. Confirm that `requirements.md` and `scripts/AUDIT-INSTRUCTIONS.md` hold no library location.
   5. Remove the home-folder path from the docs file and commit the other step-2 rows.
   6. Run `npm run privacy:check -- --all` and confirm it exits 0 with no warnings.
   7. Run the report for the starting list.
3. **Case review** in batches, each one commit followed by the sync procedure, each confirming `core.hooksPath` first, each adding review-log lines for its cases. Young's batch adds the Young a11y assertion.
4. **Report reconciliation:** for each decision that does not Match, pick from its suggested folders, confirm from the public opinion, and set `folder` or `sameDecision`. A matched folder's public opinion URL may replace a `docket-entry` or `unknown` source after the identity check; that decision's review-log `source` and `identity` values are updated, and an `unconfirmed` decision stays unconfirmed until a later review reads it. What remains is the backlog for `library-authority-writer`.
5. **Finish:** sync; review every case with a decision that has no log line, including held cases; re-run and reconcile the report; switch to `caseSchemaFinal`; delete the migration script and its test; confirm `scripts/AUDIT-INSTRUCTIONS.md` matches Decisions 1, 2, 4, and 8; run `npm run privacy:check -- --all` before marking the pull request ready.

### Syncing the parent branch

On this branch the `AGENTS.md` rule "after every commit, run `git town sync`" is carried out by this procedure. The parent is the branch above this one in `git town branch`.

1. Run `git fetch`.
2. If the local parent ref is ahead of `origin/<parent>` (another agent working the parent has not pushed), wait and go back to 1.
3. If `origin/<parent>` has nothing new, run `git town sync`, which only pushes, and stop.
4. Otherwise run `git merge --no-commit origin/<parent>`.
5. Move any conflicting case edits into the decision they describe. Convert old-shape cases with the migration script until it is deleted, or by hand after that. Until then, remove the review-log lines of every case whose front matter the parent changed, so it is reviewed again; after that, review those cases inside the merge.
6. Commit the merge (the hooks run).
7. Run `git fetch`. If `origin/<parent>` moved, go back to 4; otherwise run `git town sync`.

A case is unreviewed while any of its decisions has no line in `docs/case-review-log.md`.

Rollback is closing the pull request; nothing reaches `main` before the squash merge, and the library is never changed.

## Open Questions

None.
