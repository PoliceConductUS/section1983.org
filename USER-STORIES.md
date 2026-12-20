# section1983.org — User Stories

_These stories start with someone who got hurt by the government and doesn't know what to do next._

## About This File

**Purpose.** Each story states one need. This file covers who the site serves and why. [`requirements.md`](requirements.md) covers the planned content in detail. Where the two disagree on status or timing, this file wins. A story chosen for new site behavior becomes an OpenSpec change, which holds its design and acceptance criteria.

**Primary reader.** A pro se litigant under stress. Attorneys, law students, journalists and advocates are secondary readers.

**Geographic scope.** National. Examples come from Texas and the Fifth Circuit first.

**Related site.** The Institute's policeconduct.org documents and searches § 1983 cases. Stories that need case data start there.

**Status.** Checked against the site on December 20, 2026. A pull request that changes a page also updates the status of its stories.

- **Complete**: a page or site-wide feature meets the need.
- **In progress**: the site meets part of the need, and the gap is listed.
- **Not started**: nothing on the site meets the need.
- **Later**: the story needs uploads, user accounts or submissions, an AI service or a data set. The site is static today, so each one starts with its own proposal.

## The First Visit — "What Just Happened to Me?"

- **US-001** As someone who was just arrested/beaten/had my rights violated, I want to understand whether what happened to me was illegal, so I know if I have a case.
  **Complete**: `articles/how-to-sue-the-police-section-1983-guide.md`.
- **US-002** As someone in crisis, I want information in plain language — not legalese — so I can understand it without a law degree.
  **Complete**: `src/pages/terms-and-concepts/index.astro`, `articles/how-to-sue-the-police-section-1983-guide.md`.
- **US-003** As someone who speaks AAVE or English as a second language, I want the site to meet me where I am linguistically, so I don't feel excluded by how the information is written.
  **In progress**: `src/pages/terms-and-concepts/index.astro`. Gap: plain language only; no translated or dialect-aware pages.
- **US-004** As someone who's scared and angry, I want honest information about what I'm up against — not false hope and not despair — so I can make an informed decision.
  **Complete**: `articles/you-will-probably-lose-you-might-sue-anyway-heres-why-that-still-matters.md`.
- **US-005** As someone who's overwhelmed by the amount of information, I want a "start here" flow that asks me 5-10 questions and points me to exactly the sections I need, so I don't have to read everything to find what's relevant.
  **In progress**: `src/pages/index.astro`. Gap: fixed links, no questions.

## Do I Have a Case? — "Is This Worth Fighting?"

- **US-006** As someone who was arrested but charges were dropped, I want to understand what that means for a civil case, so I know my options.
  **Complete**: `articles/false-arrest-claim-elements-and-defenses-in-a-section-1983-case.md`.
- **US-007** As someone who pled guilty or was convicted, I want to know which civil claims I can still bring and which are blocked by the Heck bar, so I don't file something that gets immediately dismissed.
  **Complete**: `articles/heck-when-a-section-1983-claim-is-barred.md`.
- **US-008** As someone whose incident happened over a year ago, I want to know if I've run out of time (statute of limitations) and whether anything tolls the clock, so I can act before it's too late.
  **Complete**: `articles/statute-of-limitations-and-tolling-in-a-section-1983-case.md`, `src/pages/statute-of-limitations/[state].astro`.
- **US-009** As someone who was hurt by police but not badly enough for a hospital visit, I want to understand what damages I can claim so I know if the case is worth the fight.
  **Complete**: `articles/damages-and-how-to-document-them-in-a-section-1983-case.md`.
- **US-010** As someone who experienced retaliation for filming police, I want to know if that's a recognized constitutional violation in my circuit, so I can decide whether to proceed.
  **In progress**: `terms-and-concepts-content/right-to-record-police.md`, `articles/retaliation-retaliatory-arrest-after-speech-or-recording.md`. Gap: the recording page is silent on the 2nd, 4th, 6th, 8th and D.C. Circuits.
- **US-011** As someone who was stopped and frisked but not arrested, I want to know if I still have a case, so I understand that it's not just arrests that violate the Fourth Amendment.
  **Complete**: `articles/terry-stop-and-stop-and-frisk-claims-in-a-section-1983-case.md`.
- **US-012** As someone whose family member was killed by police, I want to understand wrongful death § 1983 claims and who has standing to file, so I can pursue justice for someone who can't.
  **In progress**: `cases/baker-v-putnal.md`. Gap: one Texas case says who may sue; no guide to wrongful death, estates or survival claims.
- **US-013** As someone who was hurt in jail before any conviction, I want to understand what rights I had there and what I have to prove, so I know if I have a case.
  **Complete**: `articles/jail-due-process-after-arrest.md`.
- **US-014** As someone who was hurt by police during an arrest or stop, I want to know what makes force excessive, so I know if I have a case.
  **Complete**: `articles/excessive-force-claim-elements-and-graham-factors-in-a-section-1983-case.md`.
- **US-015** As someone whose home, car or belongings were searched, I want to know when a search is illegal, so I know if I have a case.
  **Complete**: `terms-and-concepts-content/search-and-seizure.md`, `src/pages/cases/topic/[topic].astro`.
- **US-016** As someone who was charged because of a false police report or warrant affidavit, I want to know what I have to prove, so I can decide whether to sue.
  **Complete**: `articles/how-to-plead-a-false-police-report-or-warrant-affidavit.md`.
- **US-017** As someone who was questioned by police or jail staff, I want to understand Miranda and my right to stay silent, so I know what they could and could not do.
  **Complete**: `articles/miranda-when-police-actually-have-to-warn-you.md`, `articles/fifth-amendment-questioning-after-you-invoke.md`, `articles/silence-when-it-can-still-be-used-against-you.md`.
- **US-018** As someone hurt while serving a sentence, I want to understand my rights and the extra rules for prisoner lawsuits, so my case isn't thrown out on a technicality.
  **In progress**: `terms-and-concepts-content/plra.md`, `terms-and-concepts-content/eighth-amendment.md`. Gap: short definitions; no guide for convicted prisoners.
- **US-019** As someone hurt by police, prosecutors, judges or federal agents, I want to know who cannot be sued under § 1983, so I don't waste time on a claim that can't win.
  **Complete**: `articles/who-you-cannot-sue-under-section-1983.md`, `terms-and-concepts-content/bivens-action.md`.
- **US-020** As someone deciding whether to sue, I want to know what else I can do, so the lawsuit isn't my only path.
  **Complete**: `articles/wolves-v-sheep-why-section-1983-cannot-be-your-only-strategy.md`, `articles/you-will-probably-lose-you-might-sue-anyway-heres-why-that-still-matters.md`.

## Can I Afford This? — "I Don't Have Money for a Lawyer"

- **US-021** As someone who can't afford a lawyer, I want to know exactly what it costs to file pro se and how to get fees waived (IFP), so money isn't the reason I don't try.
  **Complete**: `process/filing.md`, `terms-and-concepts-content/in-forma-pauperis.md`.
- **US-022** As someone who can't afford PACER, I want to know about CourtListener, RECAP, and other free alternatives, so I can research my case without going broke.
  **Complete**: `terms-and-concepts-content/pacer.md`.
- **US-023** As someone looking for an attorney, I want to understand why most lawyers won't take my case and what would make it more attractive to them, so I stop wasting time on rejections I don't understand.
  **Complete**: `articles/why-no-lawyer-will-take-your-section-1983-case.md`.
- **US-024** As someone who started pro se but survived the MTD, I want to know how to find an attorney now that my case has proven value, so I can get help for the harder stages.
  **In progress**: `articles/why-no-lawyer-will-take-your-section-1983-case.md`. Gap: no guide to approaching lawyers again after surviving a motion to dismiss.
- **US-025** As someone who can't afford a process server, I want to know that the U.S. Marshal can serve my defendants for free if I'm IFP and that the 90-day deadline stays mine to track, so service doesn't become a barrier.
  **Complete**: `process/service.md`, `terms-and-concepts-content/in-forma-pauperis.md`.

## Before I File — "How Do I Prepare?"

- **US-026** As someone about to file a lawsuit, I want a checklist of everything I should do BEFORE filing — FOIA requests, evidence preservation, body cam requests — so I don't lose access to critical evidence.
  **Complete**: `process/preparing-your-case.md`.
- **US-027** As someone who doesn't know what FOIA is, I want a plain-language guide to requesting public records from the police department, so I can get the data I need.
  **Complete**: `process/foia-and-records-requests.md`.
- **US-028** As someone building a Monell claim, I want to know how to search PACER for prior lawsuits against the same department, so I can show a pattern.
  **Complete**: `articles/monell-finding-evidence-before-discovery.md`, `terms-and-concepts-content/pacer.md`.
- **US-029** As someone who wants to organize my case, I want a suggested folder structure and document naming system, so I don't lose track of my own evidence.
  **Complete**: `process/organizing-your-war-room.md`.
- **US-030** As someone who has body camera footage, arrest reports, and witness statements, I want to know how to preserve and organize this evidence, so it's ready when I need it.
  **Complete**: `process/organizing-your-war-room.md`, `process/preparing-your-case.md`.
- **US-031** As someone with a parallel criminal case, I want to understand the Heck bar, Fifth Amendment risks, and timing strategy, so I don't accidentally torpedo my civil case.
  **In progress**: `articles/heck-when-a-section-1983-claim-is-barred.md`, `terms-and-concepts-content/younger-abstention.md`, `articles/silence-when-it-can-still-be-used-against-you.md`. Gap: no guidance on testifying or answering discovery while charges are pending.
- **US-032** As someone who wants to understand my damages, I want a guide to calculating and documenting what I've lost — medical, wages, emotional, property — so I can make a credible demand.
  **Complete**: `articles/damages-and-how-to-document-them-in-a-section-1983-case.md`, `terms-and-concepts-content/demand-letter.md`.
- **US-033** As someone researching the officers who arrested me, I want to know how to look up their state licensing records (TCOLE in Texas, POST elsewhere), complaint history, and involvement in prior lawsuits, so I can build my case around their track record.
  **In progress**: `process/foia-and-records-requests.md`, `articles/monell-finding-evidence-before-discovery.md`. Gap: no officer license lookup.
- **US-034** As someone researching my judge, I want to find and read their § 1983 rulings, so I can write for the judge who will decide my case.
  **Complete**: `articles/how-to-research-your-federal-judge.md`.
- **US-035** As someone using AI on my case, I want to know what it does well and where it fails, so I don't file fake citations or expose confidential information.
  **Complete**: `articles/how-to-use-ai-in-your-section-1983-case.md`.

## Writing My Complaint — "How Do I Say This?"

- **US-036** As someone who knows what happened but doesn't know how to write it legally, I want help translating my experience into numbered factual paragraphs that a court can work with, so my complaint survives a motion to dismiss.
  **Complete**: `articles/how-to-write-a-section-1983-complaint.md`.
- **US-037** As someone who's angry, I want the site to help me channel that anger into precise factual allegations instead of emotional narrative, so the court takes me seriously.
  **Complete**: `articles/how-to-write-a-court-filing-that-judges-trust.md`.
- **US-038** As someone who writes "the cop grabbed me up for no reason," I want to see how to say the same thing in court language — "Officer Doe grabbed Plaintiff's arm and handcuffed him. Plaintiff was standing on the sidewalk and had broken no law." — while understanding WHY the second version works better.
  **Complete**: `articles/how-to-write-a-section-1983-complaint.md`.
- **US-039** As someone drafting a complaint, I want to stress-test it against the most common MTD arguments (12(b)(6), QI, Monell failure) BEFORE filing, so I can fix weaknesses before the defense exploits them.
  **Complete**: `articles/how-to-stress-test-your-case-before-filing.md`.
- **US-040** As someone who doesn't know what Iqbal/Twombly means, I want a plain-language explanation of why "the officer violated my rights" gets thrown out but "the officer grabbed my throat and slammed my head on the hood" doesn't, so I understand the standard I'm writing to.
  **Complete**: `process/filing.md`, `process/preparing-your-case.md`, `terms-and-concepts-content/plausibility-pleading.md`.
- **US-041** As someone who has more evidence than I know what to put in the complaint, I want guidance on what to include and what to hold back for later, so I don't show my whole hand on day one.
  **In progress**: `articles/video-evidence-and-your-section-1983-complaint.md`, `articles/how-to-stress-test-your-case-before-filing.md`. Gap: the advice is scattered; no single guide to what to plead now and what to save.
- **US-042** As someone filing in the Fifth Circuit, I want circuit-specific guidance on how to draft my QI and Monell allegations, so my complaint is tailored to the toughest standards.
  **In progress**: `articles/how-to-plead-clearly-established-law-in-a-section-1983-complaint.md`, `articles/monell-claims-the-complete-guide-to-suing-a-city.md`. Gap: little Monell guidance specific to the Fifth Circuit.
- **US-043** As someone who needs to name defendants, I want to understand when to sue the officer individually, the city, the chief, or all of them — and what I need to allege against each, so I don't sue the wrong person or miss the right one.
  **Complete**: `articles/how-to-name-defendants-in-a-section-1983-lawsuit.md`, `articles/how-to-sue-the-police-section-1983-guide.md`, `articles/who-you-cannot-sue-under-section-1983.md`.
- **US-044** As someone who doesn't know what "relief" means, I want help understanding what I can ask the court for — money, policy changes, an apology, an admission — so I know what winning looks like.
  **In progress**: `articles/how-to-write-a-section-1983-complaint.md`, `terms-and-concepts-content/settlement.md`. Gap: names apologies and admissions only as settlement terms; does not say whether a court can order them.
- **US-045** As someone about to file, I want a way to review my own draft, so I catch mistakes before the court or the defense does.
  **Complete**: `articles/how-to-review-your-own-section-1983-filing-before-you-file.md`.

## Filing — "How Does This Actually Work?"

- **US-046** As someone who's never been in a federal courthouse, I want a step-by-step guide to filing a complaint — from the civil cover sheet to ECF to service of process, so I don't get tripped up by paperwork.
  **In progress**: `process/filing.md`, `process/service.md`. Gap: no civil cover sheet or e-filing walkthrough.
- **US-047** As someone filing IFP, I want to know exactly what information the court needs about my finances and what the application looks like, so I'm not embarrassed or surprised.
  **In progress**: `terms-and-concepts-content/in-forma-pauperis.md`. Gap: no example application.
- **US-048** As someone who doesn't know what ECF/CM is, I want a walkthrough of the electronic filing system, so I can file my documents without calling the clerk in a panic.
  **In progress**: `terms-and-concepts-content/pacer.md`, `articles/local-rules-and-standing-orders-in-a-section-1983-case.md`. Gap: a definition, not a walkthrough.
- **US-049** As someone filing in a specific district, I want the local rules for that district — page limits, font, margins, filing deadlines — so I don't get my filing struck for the wrong font size.
  **In progress**: `articles/local-rules-and-standing-orders-in-a-section-1983-case.md`. Gap: a worksheet and one N.D. Tex. example.
- **US-050** As someone who needs to serve the City of Irving (or any city), I want to know exactly who to serve and how, so I don't waste my 90-day service window on the wrong person.
  **In progress**: `process/service.md`. Gap: general steps only.
- **US-051** As someone who filed a complaint, I want to understand what happens next — screening, scheduling order, initial disclosures, the defendant's response deadline — so I'm not blindsided.
  **Complete**: `articles/what-do-i-file-and-when-section-1983-deadline-map.md`, `articles/in-forma-pauperis-the-ifp-trap-in-a-section-1983-case.md`, `process/answer.md`, `process/discovery.md`.
- **US-052** As someone who doesn't know what circuit I'm in, I want to find my state and see its circuit and that circuit's rules, so I don't have to figure out the federal court system map.
  **In progress**: `src/pages/statute-of-limitations/[state].astro`, `terms-and-concepts-content/federal-circuit-courts.md`, `src/pages/cases/circuit/[circuit].astro`. Gap: only the Fifth Circuit page describes how that circuit rules.
- **US-053** As someone with a case underway, I want one list of what gets filed and when, so I don't miss a deadline.
  **Complete**: `articles/what-do-i-file-and-when-section-1983-deadline-map.md`.
- **US-054** As someone who needs more time, I want to know how to ask the court for an extension, so I don't lose by missing a deadline.
  **Complete**: `articles/how-to-ask-for-more-time-in-a-section-1983-case.md`.
- **US-055** As someone whose complaint has gaps, I want to know when and how I can amend it, so I can fix it.
  **Complete**: `articles/how-to-amend-a-section-1983-complaint.md`.

## Facing the MTD — "They're Trying to Kill My Case"

- **US-056** As someone who just got served with a motion to dismiss, I want to understand what it is and what it means without panicking, so I can respond effectively.
  **Complete**: `process/rule-12-motions.md`.
- **US-057** As someone who needs to respond to an MTD, I want a framework for structuring my response, so the judge can read my answer to each defense argument side by side.
  **Complete**: `articles/sample-response-to-a-motion-to-dismiss-in-a-section-1983-case.md`.
- **US-058** As someone facing a qualified immunity argument, I want to find cases with facts similar to mine where QI was denied, so I can cite them in my response.
  **Complete**: `src/pages/cases/topic/[topic].astro`, `articles/how-to-research-clearly-established-law-in-a-section-1983-case.md`.
- **US-059** As someone facing a Monell challenge, I want to point to the prior lawsuits, complaint records, and policy failures I gathered in pre-filing investigation, so I can show the pattern is real.
  **Complete**: `articles/sample-response-to-a-motion-to-dismiss-in-a-section-1983-case.md`.
- **US-060** As someone whose MTD response is due soon under my court's rules, I want a template and checklist — not a law review article — so I can produce something the court can work with under deadline pressure.
  **Complete**: `articles/sample-response-to-a-motion-to-dismiss-in-a-section-1983-case.md`, `articles/how-to-review-your-own-section-1983-filing-before-you-file.md`.
- **US-061** As someone who suspects the city filed a template MTD (the same brief they use in every case), I want to know how to identify template reuse and use it against them, so their laziness becomes evidence of a pattern.
  **Not started**. Gap: nothing on spotting a reused defense brief.
- **US-062** As someone who received a magistrate judge's report and recommendation (R&R) for dismissal, I want to understand that I have 14 days to file specific objections and that failing to object means the recommendation becomes the ruling, so I don't lose by default.
  **Complete**: `process/report-and-recommendation.md`.
- **US-063** As someone who lost on the MTD, I want to understand the difference between "with prejudice" and "without prejudice" and what my options are — amend, object to the R&R, appeal — so I know it's not necessarily over.
  **Complete**: `terms-and-concepts-content/motion-to-dismiss.md`, `process/report-and-recommendation.md`, `articles/how-to-amend-a-section-1983-complaint.md`.
- **US-064** As someone whose MTD was converted to summary judgment because the defense attached outside materials, I want to understand what happened and how to invoke Rule 56(d) to get time for discovery, so I'm not ambushed.
  **Complete**: `terms-and-concepts-content/rule-12d-conversion.md`, `terms-and-concepts-content/rule-56d-declaration.md`.
- **US-065** As someone whose case was dismissed, I want to know when to ask the judge to reconsider under Rule 59(e), so I use every option before I appeal.
  **Complete**: `articles/rule-59e-motion-after-dismissal-in-a-section-1983-case.md`.

## Discovery — "Now I Get to Find Out What They're Hiding"

- **US-066** As someone who received the defendants' answer, I want to understand their denials and affirmative defenses, so I know what I have to prove and rebut.
  **Complete**: `process/answer.md`.
- **US-067** As someone who survived the MTD, I want to know what discovery tools are available — interrogatories, RFPs, RFAs, depositions — and which to use first, so I can build my evidentiary record.
  **Complete**: `process/discovery.md`.
- **US-068** As someone writing interrogatories, I want sample questions specific to § 1983 police misconduct cases, so I'm asking the right things.
  **Complete**: `process/discovery.md`.
- **US-069** As someone whose discovery requests are being stonewalled with boilerplate objections, I want to know how to file a Motion to Compel, so the court forces them to respond.
  **Complete**: `terms-and-concepts-content/motion-to-compel.md`, `articles/how-to-audit-discovery-responses-in-a-section-1983-case.md`.
- **US-070** As someone preparing for a deposition, I want to know how to question an officer about inconsistencies between their report and the body camera footage, so I can lock them into testimony I can impeach later.
  **Complete**: `articles/how-to-build-a-deposition-outline-in-a-section-1983-case.md`.
- **US-071** As someone who discovered the defense destroyed evidence (deleted body cam, lost records), I want to know about spoliation sanctions and adverse inference instructions, so the destruction works against them, not me.
  **Complete**: `terms-and-concepts-content/spoliation.md`.
- **US-072** As someone receiving thousands of pages of document production, I want strategies for organizing and finding the relevant evidence buried in the dump, so I'm not overwhelmed.
  **In progress**: `articles/how-to-use-ai-in-your-section-1983-case.md`. Gap: no method for working through a large production.
- **US-073** As someone who received discovery responses, I want to check what was withheld and why, so I can challenge it.
  **Complete**: `articles/how-to-audit-discovery-responses-in-a-section-1983-case.md`, `articles/privilege-logs-in-a-section-1983-case.md`.

## Summary Judgment and Trial — "Now I Have to Prove It"

- **US-074** As someone facing a motion for summary judgment, I want to know how to answer it with evidence and declarations, so a jury gets to hear my case.
  **Complete**: `process/summary-judgment.md`, `articles/how-to-write-a-declaration-in-a-section-1983-case.md`.
- **US-075** As someone whose defendants appealed a qualified immunity ruling before trial, I want to understand what that does to my case, so the delay doesn't catch me off guard.
  **Complete**: `process/interlocutory-appeal.md`.
- **US-076** As someone with a trial date, I want to know what the court expects before trial, so my evidence and witnesses are allowed in.
  **Complete**: `process/pretrial.md`.
- **US-077** As someone trying my own case, I want to know how a trial runs from jury selection to verdict, so I can present my case.
  **Complete**: `process/trial.md`.

## Dealing with the Other Side — "Their Lawyer Is Playing Games"

- **US-078** As someone whose opposing counsel keeps requesting extensions, I want to know when to agree and how to create a record showing the pattern of delay, so I maintain the moral high ground while protecting my interests.
  **In progress**: `articles/pro-se-how-to-avoid-looking-like-the-problem.md`. Gap: nothing on recording a pattern of delay.
- **US-079** As someone who received a Rule 11 threat letter, I want to understand that it's often a scare tactic, what the 21-day safe harbor means, and how to respond professionally, so I don't panic or cave.
  **In progress**: `terms-and-concepts-content/rule-11.md`. Gap: no guide to answering a threat letter.
- **US-080** As someone being painted as "unreasonable" in filings, I want to understand that the narrative game is part of the defense strategy and that staying professional is the best counter, so I don't take the bait.
  **Complete**: `articles/how-the-defense-will-try-to-shrink-reframe-or-kill-your-section-1983-case.md`, `articles/pro-se-how-to-avoid-looking-like-the-problem.md`.
- **US-081** As someone who needs to communicate with opposing counsel, I want guidelines for professional correspondence — tone, format, always in writing, always follow up — so every interaction is documented and reflects well on me.
  **In progress**: `articles/pro-se-how-to-avoid-looking-like-the-problem.md`, `articles/sample-meet-and-confer-letter-discovery.md`. Gap: no general correspondence guide.
- **US-082** As someone who was contacted by opposing counsel offering to "talk informally," I want to know how to handle it, so I'm not manipulated.
  **Not started**. Gap: nothing on informal contact from opposing counsel.

## In Court — "I've Never Done This Before"

- **US-083** As someone attending my first hearing, I want to know what to wear, how to address the judge, when to stand, when to speak, and what to bring, so I don't undermine my case with bad courtroom etiquette.
  **Not started**. Gap: nothing on conduct at a hearing.
- **US-084** As someone arguing a motion before the judge, I want to know how oral argument works — how long I have, how to structure my points, how to respond to questions — so I'm prepared.
  **In progress**: `terms-and-concepts-content/federal-circuit-courts.md`. Gap: gives only the usual length of an appeal argument; nothing on arguing a motion, structuring points or answering questions.
- **US-085** As someone facing cross-examination, I want tips on staying calm, answering only the question asked, and not volunteering information, so the defense can't rattle me.
  **In progress**: `process/trial.md`. Gap: covers cross-examining others, not being cross-examined.
- **US-086** As someone whose judge seems hostile to my case, I want to understand that some judges have patterns and that preserving objections for appeal is critical, so I protect my rights even when the courtroom doesn't feel fair.
  **In progress**: `process/trial.md`, `process/post-trial-and-appeal.md`, `articles/how-to-research-your-federal-judge.md`. Gap: no guide to handling a hostile judge.
- **US-087** As a pro se litigant in a room with experienced defense attorneys, I want to know what to expect, so I feel like I belong there — because I do, and the Constitution says so.
  **In progress**: `process/trial.md`, `articles/wolves-v-sheep-why-section-1983-cannot-be-your-only-strategy.md`. Gap: no guide to a courtroom or hearing before trial.

## Settlement — "They Want to Make This Go Away"

- **US-088** As someone who received a settlement offer, I want to understand what it means, what the terms actually say, and what I'm giving up by accepting, so I make an informed decision.
  **In progress**: `terms-and-concepts-content/settlement.md`. Gap: nothing on the release of claims or non-disparagement clauses.
- **US-089** As someone who cares more about change than money, I want to know I can demand policy changes, an admission of wrongdoing, or a public apology as conditions of settlement, so the next person doesn't go through what I did.
  **In progress**: `terms-and-concepts-content/settlement.md`, `process/pretrial.md`, `process/organizing-your-war-room.md`. Gap: no guide to asking for non-money terms, and mixed advice on whether an admission is realistic.
- **US-090** As someone under financial pressure, I want an honest assessment of whether the offer is fair relative to my damages and the cost of continuing, so I'm not exploited but also not leaving money on the table.
  **In progress**: `process/pretrial.md`, `process/organizing-your-war-room.md`. Gap: no method for weighing an offer.
- **US-091** As someone who was offered money with a confidentiality clause, I want to understand what the clause hides, that I can reject it and still negotiate the dollar amount, and which terms to strike, so silence isn't the price of resolution.
  **In progress**: `terms-and-concepts-content/settlement.md`. Gap: explains the clause but not how to negotiate it out.

## After It's Over — "Now What?"

- **US-092** As someone who won my case, I want to understand attorney's fees, cost recovery, and how to file a fee petition, so I recoup what I can.
  **Complete**: `process/post-trial-and-appeal.md`.
- **US-093** As someone who lost, I want to understand my appeal options, deadlines (30 days!), and what "preserving issues" means, so I don't lose my right to challenge the ruling.
  **Complete**: `process/post-trial-and-appeal.md`.
- **US-094** As someone whose case revealed a pattern of misconduct, I want to know how to share my evidence with the DOJ, advocacy organizations, and journalists, so my case contributes to broader reform.
  **In progress**: `terms-and-concepts-content/consent-decree.md`, `articles/you-will-probably-lose-you-might-sue-anyway-heres-why-that-still-matters.md`. Gap: says who to contact but not how to share evidence with them.

## Using the Site

- **US-095** As someone who wants to find cases similar to mine, I want to search by claim type (4A arrest, 1A retaliation, excessive force), circuit, and outcome (survived MTD, won at trial), so I find the precedent I need.
  **In progress**: `src/pages/cases/index.astro`. Gap: circuit is a separate page, not a filter, and the closest outcome, "plaintiff won", also covers appeals and reversals.
- **US-096** As someone who needs a template, I want downloadable, fillable templates for complaints, IFP applications, civil cover sheets, MTD responses, and discovery requests, so I have a starting point that's correctly formatted.
  **In progress**: `src/pages/downloads/index.astro`, `process/discovery.md`. Gap: no IFP application or civil cover sheet; discovery requests can be copied but not downloaded.
- **US-097** As someone who hit a legal word I don't know, I want to look it up in plain language, so I can keep reading.
  **Complete**: `src/pages/terms-and-concepts/index.astro`.
- **US-098** As someone who wants to know why these cases are so hard to win, I want the history in plain language, so I understand the rules I'm up against.
  **Complete**: `articles/how-courts-cut-back-section-1983-with-court-made-rules.md`, `articles/section-1983-is-getting-harder-to-win.md`, `articles/why-hasnt-qualified-immunity-been-overturned.md`.

## Accessibility and Inclusion

- **US-099** As a person with a visual disability, I want the site to be screen-reader accessible, so I can navigate it independently.
  **Complete**: `src/pages/accessibility.astro`.
- **US-100** As someone with limited internet access (library, phone data), I want the site to load fast and work on slow connections, so I can use it even without great infrastructure.
  **Complete**: `src/pages/accessibility.astro`.
- **US-101** As someone in jail or prison (pre-trial or post-conviction), I want printable versions of the guides, so I can access them even without internet.
  **Not started**. Gap: no print layout; only sample filings download.
- **US-102** As someone who learns better by listening than reading, I want audio versions of key sections, so I can absorb the material in the way that works for me.
  **Not started**. Gap: no audio versions.
- **US-103** As someone whose first language isn't English, I want the critical guides (deciding whether I have a case, writing a complaint, responding to an MTD) available in Spanish, so I can access justice too.
  **Not started**. Gap: the site is English only.
- **US-104** As someone on my phone at 2 AM after getting out of jail, I want the site to work on mobile, so I can access it when I need it most.
  **Complete**: `src/layouts/Base.astro`.

## Community

- **US-105** As a pro se litigant who went through this, I want to share my experience, my filings and what I learned, so the next person builds on my work.
  **In progress**: `src/pages/get-involved.astro`. Gap: no form for submitting a filing; policeconduct.org documents cases.
- **US-106** As a law student, I want to use this site to learn practical civil rights litigation, so I'm prepared to help people when I graduate.
  **Complete**: `src/pages/process/index.astro`, `articles/how-to-sue-the-police-section-1983-guide.md`.
- **US-107** As someone with PACER access, I want to know that installing RECAP means every document I view gets freed for others, so I can help while doing my own research.
  **Complete**: `terms-and-concepts-content/pacer.md`.

## Later — Tools That Need Their Own Proposal

Every proposal for a tool in this section must say what happens to the case facts, documents and posts people submit, including how long they are kept.

A tool that generates answers must also tell the user when it does not know something. It helps the user find and apply the law to their facts. It does not generate legal conclusions.

- **US-108** As someone who was arrested, I want to describe what happened in my own words and get feedback on which § 1983 claims fit, so I don't waste years on something that can't work.
- **US-109** As someone who drafted a complaint, I want the bot to attack it the way a defense attorney would — flag conclusory statements, QI vulnerabilities, Monell gaps — so I can strengthen it before filing.
  Today: `articles/how-to-use-ai-in-your-section-1983-case.md` shows how to do this by hand.
- **US-110** As someone who received an MTD, I want to paste it and have the bot help me understand each argument and suggest responses grounded in real case law, so I'm not guessing at the law.
  Today: `articles/how-to-use-ai-in-your-section-1983-case.md` shows how to do this by hand.
- **US-111** As someone who speaks Spanish/Mandarin/Arabic, I want the bot to communicate in my language while producing output in court-ready English, so language isn't a barrier to justice.
- **US-112** As someone who just wants to vent, I want the bot to listen, acknowledge what I'm going through, and gently redirect to actionable steps, so I feel heard without wasting time.
- **US-113** As someone who's been told by ChatGPT that I have a great case (when I might not), I want this bot to be honest with me about weaknesses, not just tell me what I want to hear, so I make real decisions based on real analysis.
- **US-114** As someone drafting a filing, with or without AI, I want to upload it and have every citation checked against CourtListener, so I don't file a brief citing a case that doesn't exist.
  Today: `articles/how-to-use-ai-in-your-section-1983-case.md` shows how to check citations by hand and announces this tool.
- **US-115** As someone who found a helpful PACER document but can't afford it, I want to post a request ("prayer for a document") and have someone with RECAP pull it so it's freed to CourtListener, so cost doesn't block my research.
- **US-116** As someone suing a department that has been sued before, I want to find those cases, their filings and their outcomes, so I'm building on what came before instead of starting from scratch.
  Today: policeconduct.org documents and searches § 1983 cases. The proposal must say what it does not cover.
- **US-117** As an attorney who does pro bono § 1983 work, I want to find litigants whose cases have merit but need help, so I can contribute where it matters most.
- **US-118** As a journalist covering police misconduct, I want pattern evidence across cases and departments, so I can tell stories that drive accountability.
  Today: the public case library (`src/pages/cases/index.astro`) and policeconduct.org. The proposal must say what they do not cover.
- **US-119** As an advocacy organization, I want aggregate data on § 1983 outcomes by department, circuit, and claim type, so I can target reform efforts where they're needed most.
  Today: policeconduct.org documents cases by department. The proposal must say what it does not cover.
