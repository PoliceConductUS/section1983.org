# section1983.org — User Stories

_These stories start with someone who got hurt by the government and doesn't know what to do next._

## About This File

**Purpose.** Each story states one need. This file covers who the site serves and why. [`requirements.md`](requirements.md) covers the planned content in detail. It is background: read the matching part when a story is chosen. Where it disagrees with this file on status or timing, or with [`README-STYLE.md`](README-STYLE.md), it loses. Where it disagrees with a published page on the law, the statute, rule or opinion decides. Its "Fix Now" section lists errors on published pages, including pages cited by Complete stories. A story chosen for new site behavior becomes an OpenSpec change, which holds its design and acceptance criteria. A story that needs only content goes straight to a pull request.

**Primary reader.** A pro se litigant under stress. Attorneys, law students, journalists and advocates are secondary readers.

**Geographic scope.** National. Examples come from Texas and the Fifth Circuit first.

**Related site.** This site's case library holds court rulings to cite. The Institute's policeconduct.org holds documented incidents and cases about officers and departments. Data about officers and departments belongs there, and this site links to it. A Later story that needs that data covers only what this site adds.

**Status.** Each status is a snapshot from December 20, 2026. Paths name the pages that meet the need or, for a site-wide feature, the evidence. The open stories have no set order, and one article or pull request can close several.

- **Complete**: a page or site-wide feature meets the need.
- **In progress**: the site meets part of the need, and the gap is listed.
- **Not started**: nothing on the site meets the need, and the gap is listed.
- **Later**: the story needs uploads, user accounts, submissions stored by the site, an AI service or a data set. The site is static today, so each one needs a proposal first. The section heading sets this status. It applies even when a page already helps, and a "Today" line names that page or site. No "Today" line means nothing helps yet.

**Ids.** An id is permanent and is never reused. A new story takes the next free number, wherever it is placed. Next free id: US-139.

## The First Visit — "What Just Happened to Me?"

- **US-001** As someone who was just arrested/beaten/had my rights violated, I want to understand whether what happened to me was illegal, so I know if I have a case.\
  **Complete**: `articles/how-to-sue-the-police-section-1983-guide.md`.
- **US-002** As someone in crisis, I want information in plain language — not legalese — so I can understand it without a law degree.\
  **Complete**: `src/pages/terms-and-concepts/index.astro`, `articles/how-to-sue-the-police-section-1983-guide.md`.
- **US-003** As someone who speaks AAVE or English as a second language, I want English that meets me where I am linguistically, so I don't feel excluded by how the information is written.\
  **In progress**: `src/pages/terms-and-concepts/index.astro`. Gap: no glossary that pairs everyday phrases with their court-language versions, and nothing written for English learners.
- **US-004** As someone who's scared and angry, I want honest information about what I'm up against — not false hope and not despair — so I can make an informed decision.\
  **Complete**: `articles/you-will-probably-lose-you-might-sue-anyway-heres-why-that-still-matters.md`.
- **US-005** As someone who's overwhelmed by the amount of information, I want a "start here" flow that asks me 5-10 questions and points me to exactly the sections I need, so I don't have to read everything to find what's relevant.\
  **In progress**: `src/pages/index.astro`. Gap: fixed links, no questions.

## Do I Have a Case? — "Is This Worth Fighting?"

- **US-006** As someone who was arrested but charges were dropped, I want to understand what that means for a civil case, so I know my options.\
  **Complete**: `articles/false-arrest-claim-elements-and-defenses-in-a-section-1983-case.md`, `terms-and-concepts-content/favorable-termination.md`, `terms-and-concepts-content/malicious-prosecution.md`.
- **US-007** As someone who pled guilty or was convicted, I want to know which civil claims I can still bring and which are blocked by the Heck bar, so I don't file something that gets immediately dismissed.\
  **Complete**: `articles/heck-when-a-section-1983-claim-is-barred.md`, `articles/how-minor-arrests-escape-section-1983.md`.
- **US-008** As someone whose incident happened over a year ago, I want to know if I've run out of time (statute of limitations) and whether anything tolls the clock, so I can act before it's too late.\
  **Complete**: `articles/statute-of-limitations-and-tolling-in-a-section-1983-case.md`, `src/pages/statute-of-limitations/[state].astro`.
- **US-009** As someone who was hurt by police but not badly enough for a hospital visit, I want to understand what damages I can claim, so I know if the case is worth the fight.\
  **Complete**: `articles/damages-and-how-to-document-them-in-a-section-1983-case.md`.
- **US-010** As someone who experienced retaliation for filming or criticizing police, I want to know if that's a recognized constitutional violation in my circuit, so I can decide whether to proceed.\
  **In progress**: `terms-and-concepts-content/right-to-record-police.md`, `articles/retaliation-retaliatory-arrest-after-speech-or-recording.md`, `articles/retaliation-probable-cause-arguable-probable-cause-and-nieves.md`. Gap: the recording page is silent on the 2nd, 4th, 6th, 8th and D.C. Circuits, and the retaliation articles cover only the Supreme Court and the Fifth Circuit.
- **US-011** As someone who was stopped and frisked but not arrested, I want to know if I still have a case, so I understand that it's not just arrests that violate the Fourth Amendment.\
  **Complete**: `articles/terry-stop-and-stop-and-frisk-claims-in-a-section-1983-case.md`.
- **US-012** As someone whose family member was killed by police, I want to understand wrongful death § 1983 claims and who has standing to file, so I can pursue justice for someone who can't.\
  **In progress**: `cases/baker-v-putnal.md`, `cases/shaw-v-stroud.md`, `cases/graham-v-city-of-irving.md`, `src/pages/cases/topic/[topic].astro`. Gap: case pages and a police-shootings case list only; no guide to wrongful death, estates or survival claims, or to how the circuits differ.
- **US-013** As someone who was hurt in jail before any conviction, I want to understand what rights I had there and what I have to prove, so I know if I have a case.\
  **Complete**: `articles/jail-due-process-after-arrest.md`.
- **US-014** As someone who was hurt by police during an arrest or stop, I want to know what makes force excessive, so I know if I have a case.\
  **Complete**: `articles/excessive-force-claim-elements-and-graham-factors-in-a-section-1983-case.md`.
- **US-015** As someone whose home, car or belongings were searched, I want to know when a search is illegal, so I know if I have a case.\
  **Complete**: `terms-and-concepts-content/warrant-requirement.md`, `terms-and-concepts-content/search-and-seizure.md`, `terms-and-concepts-content/consent-search.md`, `terms-and-concepts-content/exigent-circumstances.md`, `terms-and-concepts-content/search-incident-to-arrest.md`.
- **US-016** As someone who was charged because of a false police report or warrant affidavit, I want to know what I have to prove, so I can decide whether to sue.\
  **Complete**: `articles/how-to-plead-a-false-police-report-or-warrant-affidavit.md`.
- **US-017** As someone who was questioned by police or jail staff, I want to understand Miranda and my right to stay silent, so I know what they could and could not do.\
  **Complete**: `articles/miranda-when-police-actually-have-to-warn-you.md`, `articles/fifth-amendment-questioning-after-you-invoke.md`, `articles/silence-when-it-can-still-be-used-against-you.md`, `articles/fifth-amendment-what-counts-as-a-clear-invocation.md`, `articles/fifth-amendment-booking-questions-and-other-exceptions.md`, `articles/fifth-amendment-can-police-or-jail-staff-punish-you-for-staying-silent.md`.
- **US-018** As someone hurt while serving a sentence, I want to understand my rights and the extra rules for prisoner lawsuits, so my case isn't thrown out on a technicality.\
  **In progress**: `terms-and-concepts-content/plra.md`, `terms-and-concepts-content/eighth-amendment.md`, `terms-and-concepts-content/exhaustion-of-remedies.md`, `articles/in-forma-pauperis-the-ifp-trap-in-a-section-1983-case.md`, `src/pages/cases/topic/[topic].astro`. Gap: no step-by-step path for a prisoner to follow.
- **US-019** As someone hurt by police, prosecutors, judges or federal agents, I want to know who cannot be sued under § 1983, so I don't waste time on a claim that can't win.\
  **Complete**: `articles/who-you-cannot-sue-under-section-1983.md`, `terms-and-concepts-content/bivens-action.md`.
- **US-020** As someone deciding whether to sue, I want to know what else I can do, so the lawsuit isn't my only path.\
  **Complete**: `articles/wolves-v-sheep-why-section-1983-cannot-be-your-only-strategy.md`, `articles/you-will-probably-lose-you-might-sue-anyway-heres-why-that-still-matters.md`.
- **US-021** As someone who wants to know why these cases are so hard to win, I want the history in plain language, so I understand the rules I'm up against.\
  **Complete**: `articles/how-courts-cut-back-section-1983-with-court-made-rules.md`, `articles/section-1983-is-getting-harder-to-win.md`, `articles/how-minor-arrests-escape-section-1983.md`, `articles/why-hasnt-qualified-immunity-been-overturned.md`, `src/pages/about/section-1983.astro`.
- **US-022** As someone who was hurt while other officers stood by, I want to know if I can sue them too, so I don't leave out someone responsible.\
  **Complete**: `terms-and-concepts-content/failure-to-intervene.md`.
- **US-131** As someone who was prosecuted while evidence that helped me was hidden, I want to know whether I can sue and who, so I know if I have a case.\
  **Complete**: `terms-and-concepts-content/brady-violation.md`, `terms-and-concepts-content/favorable-termination.md`.
- **US-136** As someone who was targeted because of my race or another protected trait, I want to know what I have to prove, so I can decide whether to sue.\
  **In progress**: `terms-and-concepts-content/fourteenth-amendment.md`, `terms-and-concepts-content/state-of-mind.md`, `terms-and-concepts-content/section-1985.md`, `process/foia-and-records-requests.md`. Gap: short definitions, and a list of proof on the § 1985 conspiracy page only; no guide to proving unequal treatment under § 1983.

## Can I Afford This? — "I Don't Have Money for a Lawyer"

- **US-023** As someone who can't afford a lawyer, I want to know exactly what it costs to file pro se and how to get fees waived (IFP), so money isn't the reason I don't try.\
  **Complete**: `process/filing.md`, `terms-and-concepts-content/in-forma-pauperis.md`.
- **US-024** As someone who can't afford PACER, I want to know about CourtListener, RECAP, and other free alternatives, so I can research my case without going broke.\
  **Complete**: `terms-and-concepts-content/pacer.md`.
- **US-025** As someone looking for an attorney, I want to understand why most lawyers won't take my case and what would make it more attractive to them, so I stop wasting time on rejections I don't understand.\
  **Complete**: `articles/why-no-lawyer-will-take-your-section-1983-case.md`.
- **US-026** As someone who started pro se but survived the MTD, I want to know how to find an attorney now that my case has proven value, so I can get help for the harder stages.\
  **In progress**: `articles/why-no-lawyer-will-take-your-section-1983-case.md`. Gap: no guide to approaching lawyers again after surviving a motion to dismiss.
- **US-027** As someone who can't afford a process server, I want to know that the U.S. Marshal can serve my defendants for free if I'm IFP and that the 90-day deadline stays mine to track, so service doesn't become a barrier.\
  **Complete**: `process/service.md`, `terms-and-concepts-content/in-forma-pauperis.md`.
- **US-119** As someone who found a helpful PACER document but can't afford it, I want to post a request ("prayer for a document") and have someone with RECAP pull it so it's freed to CourtListener, so cost doesn't block my research.\
  **In progress**: `terms-and-concepts-content/pacer.md`. Gap: does not mention Pray and Pay, the CourtListener feature that does this.

## Before I File — "How Do I Prepare?"

- **US-028** As someone about to file a lawsuit, I want a checklist of everything I should do BEFORE filing — FOIA requests, evidence preservation, body cam requests — so I don't lose access to critical evidence.\
  **Complete**: `process/preparing-your-case.md`, `articles/how-to-get-police-records-before-filing-a-section-1983-case.md`.
- **US-029** As someone who doesn't know what FOIA is, I want a plain-language guide to requesting public records from the police department, so I can get the data I need.\
  **Complete**: `process/foia-and-records-requests.md`, `articles/how-to-get-police-records-before-filing-a-section-1983-case.md`.
- **US-030** As someone building a Monell claim, I want to know how to search PACER for prior lawsuits against the same department, so I can show a pattern.\
  **Complete**: `articles/monell-finding-evidence-before-discovery.md`, `terms-and-concepts-content/pacer.md`.
- **US-031** As someone who wants to organize my case, I want a suggested folder structure and document naming system, so I don't lose track of my own evidence.\
  **Complete**: `process/organizing-your-war-room.md`.
- **US-032** As someone who has body camera footage, arrest reports, and witness statements, I want to know how to preserve and organize this evidence, so it's ready when I need it.\
  **Complete**: `process/organizing-your-war-room.md`, `process/preparing-your-case.md`.
- **US-033** As someone with a parallel criminal case, I want to understand the Heck bar, Fifth Amendment risks, and timing strategy, so I don't accidentally torpedo my civil case.\
  **In progress**: `articles/heck-when-a-section-1983-claim-is-barred.md`, `terms-and-concepts-content/younger-abstention.md`, `articles/silence-when-it-can-still-be-used-against-you.md`, `articles/statute-of-limitations-and-tolling-in-a-section-1983-case.md`, `articles/how-to-sue-the-police-section-1983-guide.md`. Gap: no guidance on testifying or answering discovery while charges are pending.
- **US-034** As someone who wants to understand my damages, I want a guide to calculating and documenting what I've lost — medical, wages, emotional, property — so I can make a credible demand.\
  **Complete**: `articles/damages-and-how-to-document-them-in-a-section-1983-case.md`, `terms-and-concepts-content/demand-letter.md`, `terms-and-concepts-content/proving-damages.md`.
- **US-035** As someone researching the officers who arrested me, I want to know how to look up their state licensing records (TCOLE in Texas, POST elsewhere), complaint history, and involvement in prior lawsuits, so I can build my case around their track record.\
  **In progress**: `process/foia-and-records-requests.md`, `articles/monell-finding-evidence-before-discovery.md`, `articles/how-to-get-police-records-before-filing-a-section-1983-case.md`. Gap: no officer license lookup.
- **US-036** As someone researching my judge, I want to find and read their § 1983 rulings, so I can write for the judge who will decide my case.\
  **Complete**: `articles/how-to-research-your-federal-judge.md`.
- **US-037** As someone using AI on my case, I want to know what it does well and where it fails, so I don't file fake citations or expose confidential information.\
  **Complete**: `articles/how-to-use-ai-in-your-section-1983-case.md`.
- **US-130** As someone who won a suppression hearing or other ruling in my criminal case, I want to know whether it helps my civil case, so I don't have to prove the same thing twice.\
  **In progress**: `terms-and-concepts-content/collateral-estoppel.md`. Gap: says a suppression ruling can stop the city from arguing probable cause; does not say that some courts refuse to bind officers or cities that were not parties to the criminal case.
- **US-134** As someone who is suing or about to sue, I want to know what to keep off social media, so the defense can't use my posts against me.\
  **Not started**. Gap: the site terms warn about comments posted on this site; nothing covers a plaintiff's own social media.
- **US-135** As someone facing years of litigation, I want to know how to keep going without burning out, so I can see my case through.\
  **Not started**. Gap: pages say how long and draining a case is, but not how to cope with it.

## Writing My Complaint — "How Do I Say This?"

- **US-038** As someone who knows what happened but doesn't know how to write it legally, I want help translating my experience into numbered factual paragraphs that a court can work with, so my complaint survives a motion to dismiss.\
  **Complete**: `articles/how-to-write-a-section-1983-complaint.md`, `articles/sample-section-1983-complaint-for-a-false-arrest-case.md`.
- **US-039** As someone who's angry, I want the site to help me channel that anger into precise factual allegations instead of emotional narrative, so the court takes me seriously.\
  **Complete**: `articles/how-to-write-a-court-filing-that-judges-trust.md`.
- **US-040** As someone who writes "the cop grabbed me up for no reason," I want to see how to say the same thing in court language — "Officer Doe grabbed Plaintiff's arm and handcuffed him. Plaintiff was standing on the sidewalk. He was not blocking or touching anyone." — and why the second version works better, so I can write the rest of my complaint that way.\
  **Complete**: `articles/how-to-write-a-section-1983-complaint.md`, `articles/sample-section-1983-complaint-for-a-false-arrest-case.md`.
- **US-041** As someone drafting a complaint, I want to stress-test it against the most common MTD arguments (12(b)(6), QI, Monell failure) BEFORE filing, so I can fix weaknesses before the defense exploits them.\
  **Complete**: `articles/how-to-stress-test-your-case-before-filing.md`.
- **US-042** As someone who doesn't know what Iqbal/Twombly means, I want a plain-language explanation of why "the officer violated my rights" gets thrown out but "the officer grabbed my throat and slammed my head on the hood" doesn't, so I understand the standard I'm writing to.\
  **Complete**: `process/filing.md`, `process/preparing-your-case.md`, `terms-and-concepts-content/plausibility-pleading.md`.
- **US-043** As someone who has more evidence than I know what to put in the complaint, I want guidance on what to include and what to hold back for later, so I don't show my whole hand on day one.\
  **In progress**: `articles/video-evidence-and-your-section-1983-complaint.md`, `articles/how-to-stress-test-your-case-before-filing.md`. Gap: the advice is scattered; no single guide to what to plead now and what to save. The guide must say that every fact a claim needs, including Monell facts, goes in the complaint.
- **US-044** As someone filing in the Fifth Circuit, I want circuit-specific guidance on how to draft my QI and Monell allegations, so my complaint is tailored to the toughest standards.\
  **In progress**: `articles/how-to-plead-clearly-established-law-in-a-section-1983-complaint.md`, `articles/monell-claims-the-complete-guide-to-suing-a-city.md`. Gap: little Monell guidance specific to the Fifth Circuit.
- **US-045** As someone who needs to name defendants, I want to understand when to sue the officer individually, the city, the chief, or all of them — and what I need to allege against each, so I don't sue the wrong person or miss the right one.\
  **Complete**: `articles/how-to-name-defendants-in-a-section-1983-lawsuit.md`, `articles/how-to-sue-the-police-section-1983-guide.md`, `articles/who-you-cannot-sue-under-section-1983.md`, `terms-and-concepts-content/supervisory-liability.md`, `articles/how-to-write-a-section-1983-complaint.md`.
- **US-137** As someone who doesn't know the name of the officer who hurt me, I want to know how to find it and what happens if I file without it, so I don't lose my claim to the deadline.\
  **Complete**: `articles/how-to-name-defendants-in-a-section-1983-lawsuit.md`, `articles/how-to-amend-a-section-1983-complaint.md`, `cases/graham-v-city-of-irving.md`.
- **US-046** As someone who doesn't know what "relief" means, I want help understanding what I can ask the court for — money, policy changes, an apology, an admission — so I know what winning looks like.\
  **In progress**: `articles/how-to-write-a-section-1983-complaint.md`, `terms-and-concepts-content/injunctive-relief.md`, `terms-and-concepts-content/declaratory-judgment.md`, `process/organizing-your-war-room.md`. Gap: lists apologies and admissions only as settlement terms; does not say whether a court can order them.
- **US-047** As someone about to file, I want a way to review my own draft, so I catch mistakes before the court or the defense does.\
  **Complete**: `articles/how-to-review-your-own-section-1983-filing-before-you-file.md`.
- **US-048** As someone putting medical records and police reports in a public filing, I want to know what to black out, so I don't expose my private information or break the rules.\
  **Complete**: `terms-and-concepts-content/rule-5-2-redaction.md`.
- **US-125** As someone hurt because of how a department operates, I want to know the ways a city can be held responsible and what each one requires, so I plead the right theory.\
  **Complete**: `articles/monell-claims-the-complete-guide-to-suing-a-city.md`, `articles/monell-what-a-monell-claim-is-and-how-to-plead-it.md`, `articles/monell-custom-or-practice-claims.md`, `articles/monell-failure-to-train-claims.md`, `articles/monell-who-is-the-final-policymaker.md`, `articles/monell-pleading-multiple-theories.md`, `articles/monell-why-claims-get-dismissed-at-rule-12.md`.
- **US-126** As someone whose officers covered for each other, I want to know what a conspiracy claim requires, so I can decide whether to plead one.\
  **Complete**: `terms-and-concepts-content/section-1983-conspiracy.md`, `terms-and-concepts-content/section-1985.md`, `terms-and-concepts-content/intracorporate-conspiracy-doctrine.md`.
- **US-127** As someone who also has claims under state law, I want to know whether I can bring them in the same case, so I don't lose them.\
  **In progress**: `terms-and-concepts-content/supplemental-jurisdiction.md`, `src/pages/statute-of-limitations/[state].astro`. Gap: says that many states require written notice within months and explains the Texas rule on whom to sue; does not give the Texas notice statute, deadline or recipient, or show how to find another state's rule.

## Filing — "How Does This Actually Work?"

- **US-049** As someone who's never been in a federal courthouse, I want a step-by-step guide to filing a complaint — from the civil cover sheet to ECF to service of process, so I don't get tripped up by paperwork.\
  **In progress**: `process/filing.md`, `process/service.md`. Gap: no link to the official civil cover sheet, and no walkthrough of it or of e-filing.
- **US-050** As someone filing IFP, I want to know exactly what information the court needs about my finances and what the application looks like, so I'm not embarrassed or surprised.\
  **In progress**: `terms-and-concepts-content/in-forma-pauperis.md`. Gap: no link to the official application, and no help filling it in.
- **US-051** As someone who doesn't know what ECF/CM is, I want a walkthrough of the electronic filing system, so I can file my documents without calling the clerk in a panic.\
  **In progress**: `terms-and-concepts-content/pacer.md`, `articles/local-rules-and-standing-orders-in-a-section-1983-case.md`. Gap: a definition, not a walkthrough.
- **US-052** As someone filing in a specific district, I want the local rules for that district — page limits, font, margins, filing deadlines — so I don't get my filing struck for the wrong font size.\
  **In progress**: `articles/local-rules-and-standing-orders-in-a-section-1983-case.md`, `terms-and-concepts-content/venue.md`. Gap: gives a worksheet and one N.D. Tex. example; no links to each district's rules page.
- **US-053** As someone who needs to serve the City of Irving (or any city), I want to know exactly who to serve and how, so I don't waste my 90-day service window on the wrong person.\
  **In progress**: `process/service.md`, `terms-and-concepts-content/service-of-process.md`. Gap: names who usually accepts service for a city, but gives no way to find the rule in the reader's state and no way to confirm the right person.
- **US-054** As someone who filed a complaint, I want to understand what happens next — screening, scheduling order, initial disclosures, the defendant's response deadline — so I'm not blindsided.\
  **Complete**: `articles/what-do-i-file-and-when-section-1983-deadline-map.md`, `articles/in-forma-pauperis-the-ifp-trap-in-a-section-1983-case.md`, `process/answer.md`, `process/discovery.md`, `terms-and-concepts-content/scheduling-order.md`, `terms-and-concepts-content/rule-26-conference.md`.
- **US-055** As someone who doesn't know what circuit I'm in, I want to find my state and see its circuit and that circuit's rules, so I don't have to figure out the federal court system map.\
  **In progress**: `src/pages/statute-of-limitations/[state].astro`, `terms-and-concepts-content/federal-circuit-courts.md`, `src/pages/cases/circuit/[circuit].astro`. Gap: the Fifth Circuit page describes how that circuit rules, and one general paragraph covers the 4th, 5th, 9th and 11th Circuits; nothing general on the rest; the recording page compares several circuits on that one right.
- **US-056** As someone with a case underway, I want one list of what gets filed and when, so I don't miss a deadline.\
  **Complete**: `articles/what-do-i-file-and-when-section-1983-deadline-map.md`.
- **US-057** As someone who needs more time, I want to know how to ask the court for an extension, so I don't lose by missing a deadline.\
  **Complete**: `articles/how-to-ask-for-more-time-in-a-section-1983-case.md`, `articles/sample-motion-for-extension-of-time.md`.
- **US-058** As someone whose complaint has gaps, I want to know when and how I can amend it, so I can fix it.\
  **Complete**: `articles/how-to-amend-a-section-1983-complaint.md`, `articles/sample-motion-for-leave-to-amend.md`.
- **US-059** As someone choosing where to file, I want to understand state court, federal court and what happens if the defendants move my case, so I pick the right court.\
  **Complete**: `terms-and-concepts-content/federal-jurisdiction.md`, `terms-and-concepts-content/venue.md`, `terms-and-concepts-content/removal.md`, `terms-and-concepts-content/remand.md`.
- **US-060** As someone the police are still harming, I want to know how to ask a court to stop it now, so I'm not waiting years for a ruling.\
  **Complete**: `terms-and-concepts-content/tro.md`, `terms-and-concepts-content/preliminary-injunction.md`, `terms-and-concepts-content/injunctive-relief.md`.

## Facing the MTD — "They're Trying to Kill My Case"

- **US-061** As someone who just got served with a motion to dismiss, I want to understand what it is and what it means without panicking, so I can respond effectively.\
  **Complete**: `process/rule-12-motions.md`.
- **US-062** As someone who needs to respond to an MTD, I want a framework for structuring my response, so the judge can read my answer to each defense argument side by side.\
  **Complete**: `articles/sample-response-to-a-motion-to-dismiss-in-a-section-1983-case.md`, `articles/how-to-review-your-own-section-1983-filing-before-you-file.md`, `process/rule-12-motions.md`.
- **US-063** As someone facing a qualified immunity argument, I want to find cases with facts similar to mine where QI was denied, so I can cite them in my response.\
  **Complete**: `src/pages/cases/topic/[topic].astro`, `articles/how-to-research-clearly-established-law-in-a-section-1983-case.md`, `src/pages/cases/index.astro`.
- **US-064** As someone facing a Monell challenge, I want to point to the prior lawsuits, complaint records, and policy failures I gathered in pre-filing investigation, so I can show the pattern is real.\
  **Complete**: `articles/sample-response-to-a-motion-to-dismiss-in-a-section-1983-case.md`, `articles/monell-finding-evidence-before-discovery.md`.
- **US-065** As someone whose MTD response is due soon under my court's rules, I want a template and checklist — not a law review article — so I can produce something the court can work with under deadline pressure.\
  **Complete**: `articles/sample-response-to-a-motion-to-dismiss-in-a-section-1983-case.md`, `articles/how-to-review-your-own-section-1983-filing-before-you-file.md`.
- **US-066** As someone who suspects the city filed a template MTD (the same brief they use in every case), I want to spot the reuse, show the judge where the motion ignores my facts, and use the earlier lawsuits as leads, so I answer the motion they filed and find prior incidents the city knew about.\
  **Not started**. Gap: nothing on spotting a reused defense brief.
- **US-067** As someone who received a magistrate judge's report and recommendation (R&R) for dismissal, I want to understand that I have 14 days to file specific objections and that failing to object means the recommendation becomes the ruling, so I don't lose by default.\
  **Complete**: `process/report-and-recommendation.md`.
- **US-068** As someone who lost on the MTD, I want to understand the difference between "with prejudice" and "without prejudice" and what my options are — amend, object to the R&R, appeal — so I know it's not necessarily over.\
  **Complete**: `terms-and-concepts-content/motion-to-dismiss.md`, `process/report-and-recommendation.md`, `articles/how-to-amend-a-section-1983-complaint.md`, `process/post-trial-and-appeal.md`.
- **US-069** As someone whose MTD was converted to summary judgment because the defense attached outside materials, I want to understand what happened and how to invoke Rule 56(d) to get time for discovery, so I'm not ambushed.\
  **Complete**: `terms-and-concepts-content/rule-12d-conversion.md`, `terms-and-concepts-content/rule-56d-declaration.md`.
- **US-070** As someone whose case was dismissed, I want to know when to ask the judge to reconsider under Rule 59(e), so I use every option before I appeal.\
  **Complete**: `articles/rule-59e-motion-after-dismissal-in-a-section-1983-case.md`.

## The Answer and Discovery — "Now I Get to Find Out What They're Hiding"

- **US-071** As someone who received the defendants' answer, I want to understand their denials and affirmative defenses, so I know what I have to prove and rebut.\
  **Complete**: `process/answer.md`.
- **US-072** As someone who survived the MTD, I want to know what discovery tools are available — interrogatories, RFPs, RFAs, depositions — and which to use first, so I can build my evidentiary record.\
  **Complete**: `process/discovery.md`.
- **US-073** As someone writing interrogatories, I want sample questions specific to § 1983 police misconduct cases, so I'm asking the right things.\
  **Complete**: `process/discovery.md`.
- **US-074** As someone whose discovery requests are being stonewalled with boilerplate objections, I want to know how to file a Motion to Compel, so the court forces them to respond.\
  **Complete**: `terms-and-concepts-content/motion-to-compel.md`, `articles/how-to-audit-discovery-responses-in-a-section-1983-case.md`, `articles/sample-meet-and-confer-letter-discovery.md`.
- **US-075** As someone preparing for a deposition, I want to know how to question an officer about inconsistencies between their report and the body camera footage, so I can lock them into testimony I can impeach later.\
  **Complete**: `articles/how-to-build-a-deposition-outline-in-a-section-1983-case.md`.
- **US-076** As someone who discovered the defense destroyed evidence (deleted body cam, lost records), I want to know about spoliation sanctions and adverse inference instructions, so the destruction works against them, not me.\
  **Complete**: `terms-and-concepts-content/spoliation.md`.
- **US-077** As someone receiving thousands of pages of document production, I want strategies for organizing and finding the relevant evidence buried in the dump, so I'm not overwhelmed.\
  **In progress**: `articles/how-to-use-ai-in-your-section-1983-case.md`, `articles/how-to-audit-discovery-responses-in-a-section-1983-case.md`, `process/organizing-your-war-room.md`. Gap: no method for working through a large production.
- **US-078** As someone who received discovery responses, I want to check what was withheld and why, so I can challenge it.\
  **Complete**: `articles/how-to-audit-discovery-responses-in-a-section-1983-case.md`, `articles/privilege-logs-in-a-section-1983-case.md`.
- **US-132** As someone who received the defense's discovery requests, I want to know how to answer, what I can object to and when it is due, so I don't admit something by staying silent.\
  **In progress**: `articles/what-do-i-file-and-when-section-1983-deadline-map.md`, `terms-and-concepts-content/requests-for-admission.md`, `articles/how-to-audit-discovery-responses-in-a-section-1983-case.md`. Gap: gives the deadline and the cost of missing it; explains answers and objections only from the side that receives them.
- **US-133** As someone who has to sit for a deposition, I want to know what to expect and how to prepare, so my own words don't get used against me.\
  **Not started**. Gap: the site covers only depositions the reader takes.

## Summary Judgment and Trial — "Now I Have to Prove It"

- **US-079** As someone facing a motion for summary judgment, I want to know how to answer it with evidence and declarations, so a jury gets to hear my case.\
  **Complete**: `process/summary-judgment.md`, `articles/how-to-write-a-declaration-in-a-section-1983-case.md`, `articles/sample-declaration-for-a-section-1983-case.md`.
- **US-080** As someone whose defendants appealed a qualified immunity ruling before trial, I want to understand what that does to my case, so the delay doesn't catch me off guard.\
  **Complete**: `process/interlocutory-appeal.md`.
- **US-081** As someone with a trial date, I want to know what the court expects before trial, so my evidence and witnesses are allowed in.\
  **Complete**: `process/pretrial.md`.
- **US-082** As someone trying my own case, I want to know how a trial runs from jury selection to verdict, so I can present my case.\
  **Complete**: `process/trial.md`.
- **US-128** As someone who needs a doctor or a police-practices expert, I want to know what an expert witness does and what the court requires, so my expert's testimony gets in.\
  **In progress**: `terms-and-concepts-content/expert-witness.md`, `terms-and-concepts-content/scheduling-order.md`, `terms-and-concepts-content/proving-damages.md`. Gap: names the disclosure rule and says the scheduling order sets the deadline, but not what to disclose or the default dates.

## Dealing with the Other Side — "Their Lawyer Is Playing Games"

- **US-083** As someone whose opposing counsel keeps requesting extensions, I want to know when to agree and how to create a record showing the pattern of delay, so I maintain the moral high ground while protecting my interests.\
  **In progress**: `articles/pro-se-how-to-avoid-looking-like-the-problem.md`, `articles/sample-meet-and-confer-letter-discovery.md`. Gap: no guide to recording a pattern of extension requests; the only sample log is for discovery disputes.
- **US-084** As someone who received a Rule 11 threat letter, I want to understand that it's often a scare tactic, what the 21-day safe harbor means, and how to respond professionally, so I don't panic or cave.\
  **In progress**: `terms-and-concepts-content/rule-11.md`. Gap: no guide to answering a threat letter.
- **US-085** As someone being painted as "unreasonable" in filings, I want to understand that the narrative game is part of the defense strategy and that staying professional is the best counter, so I don't take the bait.\
  **Complete**: `articles/how-the-defense-will-try-to-shrink-reframe-or-kill-your-section-1983-case.md`, `articles/pro-se-how-to-avoid-looking-like-the-problem.md`.
- **US-086** As someone who needs to communicate with opposing counsel, I want guidelines for professional correspondence — tone, format, always in writing, always follow up — so every interaction is documented and reflects well on me.\
  **In progress**: `articles/pro-se-how-to-avoid-looking-like-the-problem.md`, `articles/sample-meet-and-confer-letter-discovery.md`. Gap: no general correspondence guide.
- **US-087** As someone who was contacted by opposing counsel offering to "talk informally," I want to know how to handle it, so I'm not manipulated.\
  **Not started**. Gap: nothing on informal contact from opposing counsel.

## In Court — "I've Never Done This Before"

- **US-088** As someone attending my first hearing, I want to know what to wear, how to address the judge, when to stand, when to speak, and what to bring, so I don't undermine my case with bad courtroom etiquette.\
  **Not started**. Gap: nothing on conduct at a hearing.
- **US-089** As someone arguing a motion before the judge, I want to know how oral argument works — how long I have, how to structure my points, how to respond to questions — so I'm prepared.\
  **In progress**: `terms-and-concepts-content/federal-circuit-courts.md`. Gap: gives only the usual length of an appeal argument; nothing on arguing a motion, structuring points or answering questions.
- **US-090** As someone facing cross-examination, I want tips on staying calm, answering only the question asked, and not volunteering information, so the defense can't rattle me.\
  **In progress**: `process/trial.md`. Gap: covers cross-examining others; tells you to prepare for your own cross-examination but not how.
- **US-091** As someone whose judge seems hostile to my case, I want to understand that some judges have patterns and that preserving objections for appeal is critical, so I protect my rights even when the courtroom doesn't feel fair.\
  **In progress**: `process/trial.md`, `process/post-trial-and-appeal.md`, `articles/how-to-research-your-federal-judge.md`, `articles/you-will-probably-lose-you-might-sue-anyway-heres-why-that-still-matters.md`. Gap: no guide to handling a hostile judge.
- **US-092** As a pro se litigant in a room with experienced defense attorneys, I want to know what to expect, so I feel like I belong there — because I do, and the Constitution says so.\
  **In progress**: `process/trial.md`, `articles/wolves-v-sheep-why-section-1983-cannot-be-your-only-strategy.md`. Gap: no guide to a courtroom or hearing before trial.

## Settlement — "They Want to Make This Go Away"

- **US-093** As someone who received a settlement offer, I want to understand what it means, what the terms actually say, and what I'm giving up by accepting, so I make an informed decision.\
  **In progress**: `terms-and-concepts-content/settlement.md`, `process/organizing-your-war-room.md`. Gap: does not explain the release of claims or non-disparagement clauses.
- **US-094** As someone who cares more about change than money, I want to know I can demand policy changes, an admission of wrongdoing, or a public apology as conditions of settlement, so the next person doesn't go through what I did.\
  **In progress**: `terms-and-concepts-content/settlement.md`, `process/pretrial.md`, `process/organizing-your-war-room.md`, `terms-and-concepts-content/demand-letter.md`. Gap: no guide to asking for non-money terms, and mixed advice on whether an admission is realistic.
- **US-095** As someone under financial pressure, I want an honest assessment of whether the offer is fair relative to my damages and the cost of continuing, so I'm not exploited but also not leaving money on the table.\
  **In progress**: `process/pretrial.md`, `process/organizing-your-war-room.md`, `articles/damages-and-how-to-document-them-in-a-section-1983-case.md`, `terms-and-concepts-content/settlement.md`. Gap: the pieces are scattered; no step-by-step way to compare an offer with damages, odds and the cost of continuing.
- **US-096** As someone who was offered money with a confidentiality clause, I want to understand what the clause hides, that I can reject it and still negotiate the dollar amount, and which terms to strike, so silence isn't the price of resolution.\
  **In progress**: `terms-and-concepts-content/settlement.md`, `process/organizing-your-war-room.md`. Gap: says confidentiality can be negotiated but not how, or which terms to strike.

## After It's Over — "Now What?"

- **US-097** As someone who won my case, I want to understand attorney's fees, cost recovery, and how to file a fee petition, so I recoup what I can.\
  **In progress**: `process/post-trial-and-appeal.md`, `terms-and-concepts-content/attorneys-fees.md`. Gap: gives the deadlines, who can recover and which costs count; no steps for filing a fee petition or claiming costs.
- **US-098** As someone who lost, I want to understand my appeal options, deadlines (30 days!), and what "preserving issues" means, so I don't lose my right to challenge the ruling.\
  **Complete**: `process/post-trial-and-appeal.md`.
- **US-099** As someone whose case revealed a pattern of misconduct, I want to know how to share my evidence with the DOJ, advocacy organizations, and journalists, so my case contributes to broader reform.\
  **In progress**: `terms-and-concepts-content/consent-decree.md`, `articles/you-will-probably-lose-you-might-sue-anyway-heres-why-that-still-matters.md`, `terms-and-concepts-content/protective-order.md`. Gap: names the DOJ and advocacy groups and points to policeconduct.org; gives no steps for sending evidence to the DOJ, advocacy groups or journalists.
- **US-138** As someone angry about qualified immunity, I want to know who is working to change it and what I can do, so the next person has a better chance.\
  **Complete**: `terms-and-concepts-content/qualified-immunity-reform.md`, `articles/why-hasnt-qualified-immunity-been-overturned.md`.

## Using the Site

- **US-100** As someone who wants to find cases similar to mine, I want to search by claim type (4A arrest, 1A retaliation, excessive force), circuit, and outcome (survived MTD, won at trial), so I find the precedent I need.\
  **In progress**: `src/pages/cases/index.astro`. Gap: circuit is a separate page, not a filter, and no filter covers winning at trial; "plaintiff won" also covers appeals and reversals.
- **US-101** As someone who needs a template, I want downloadable, fillable templates for complaints, IFP applications, civil cover sheets, MTD responses, and discovery requests, so I have a starting point that's correctly formatted.\
  **In progress**: `src/pages/downloads/index.astro`, `process/discovery.md`. Gap: names the official complaint forms without linking to them; no links to the official IFP application and civil cover sheet; discovery requests can be copied but not downloaded.
- **US-102** As someone who hit a legal word I don't know, I want to look it up in plain language, so I can keep reading.\
  **Complete**: `src/pages/terms-and-concepts/index.astro`.
- **US-129** As someone who knows what I'm looking for, I want to search every article, case, term and guide at once, so I can find it fast.\
  **In progress**: `src/pages/search.astro`. Gap: searches titles, summaries, tags, citations and docket numbers, not the full text of pages; state deadline pages, downloads and other standalone pages are left out.

## Accessibility and Inclusion

- **US-103** As a person with a visual disability, I want the site to be screen-reader accessible, so I can navigate it independently.\
  **Complete**: `src/pages/accessibility.astro`, `docs/accessibility-testing.md`.
- **US-104** As someone with limited internet access (library, phone data), I want the site to load fast and work on slow connections, so I can use it even without great infrastructure.\
  **Complete**: `docs/speed-test-2026-12-20.md`.
- **US-105** As someone in jail or prison (pre-trial or post-conviction), I want printable versions of the guides, so I can access them even without internet.\
  **Not started**. Gap: no print layout; only sample filings download.
- **US-106** As someone who learns better by listening than reading, I want audio versions of key sections, so I can absorb the material in the way that works for me.\
  **Not started**. Gap: no audio versions.
- **US-107** As someone whose first language isn't English, I want the critical guides (deciding whether I have a case, writing a complaint, responding to an MTD) available in Spanish, so I can access justice too.\
  **Not started**. Gap: the site is English only.
- **US-108** As someone on my phone at 2 AM after getting out of jail, I want the site to work on mobile, so I can access it when I need it most.\
  **Complete**: `src/layouts/Base.astro`, `docs/accessibility-testing.md`.

## Community

- **US-109** As a pro se litigant who went through this, I want to share my experience and what I learned, so the next person builds on my work.\
  **Complete**: `src/pages/get-involved.astro`, `src/layouts/Article.astro` (comments).
- **US-110** As a law student, I want to use this site to learn practical civil rights litigation, so I'm prepared to help people when I graduate.\
  **Complete**: `src/pages/process/index.astro`, `articles/how-to-sue-the-police-section-1983-guide.md`.
- **US-111** As someone with PACER access, I want to know that installing RECAP means every document I view gets freed for others, so I can help while doing my own research.\
  **Complete**: `terms-and-concepts-content/pacer.md`.

## Later — Tools That Need Their Own Proposal

Every proposal for a tool in this section must say what happens to the case facts, documents and posts people submit, including how long they are kept. It must also name the existing services that already do this and say what they do not cover.

The AI stories (US-112 to US-117) describe one possible AI tool, called "the bot" below. They can share one proposal, which starts with the smallest useful story.

A tool that generates answers must also tell the user when it does not know something. It helps the user find and apply the law to their facts. It does not generate legal conclusions.

- **US-112** As someone who was arrested, I want to describe what happened in my own words and get feedback on which § 1983 claims fit, so I don't waste years on something that can't work.\
  Today: `articles/how-to-use-ai-in-your-section-1983-case.md` shows how to do this with a general AI tool.
- **US-113** As someone who drafted a complaint, I want the bot to attack it the way a defense attorney would — flag conclusory statements, QI vulnerabilities, Monell gaps — so I can strengthen it before filing.\
  Today: `articles/how-to-stress-test-your-case-before-filing.md` shows how to do this by hand, and `articles/how-to-use-ai-in-your-section-1983-case.md` shows how to do it with a general AI tool.
- **US-114** As someone who received an MTD, I want to paste it and have the bot help me understand each argument and suggest responses grounded in real case law, so I'm not guessing at the law.\
  Today: `articles/how-to-use-ai-in-your-section-1983-case.md` shows how to do this with a general AI tool.
- **US-115** As someone who speaks Spanish/Mandarin/Arabic, I want the bot to communicate in my language while producing output in court-ready English, so language isn't a barrier to justice.
- **US-116** As someone who just wants to vent, I want the bot to listen, acknowledge what I'm going through, and gently redirect to actionable steps, so I feel heard without wasting time.
- **US-117** As someone who's been told by ChatGPT that I have a great case (when I might not), I want this bot to be honest with me about weaknesses, not just tell me what I want to hear, so I make real decisions based on real analysis.\
  Today: `articles/how-to-use-ai-in-your-section-1983-case.md` shows how to do this with a general AI tool.
- **US-118** As someone drafting a filing, with or without AI, I want to upload it and have every citation checked against CourtListener, so I don't file a brief citing a case that doesn't exist.\
  Today: `articles/how-to-use-ai-in-your-section-1983-case.md` shows how to check citations by hand. It also promises this tool once funding allows, built on eyecite.
- **US-120** As someone suing a department that has been sued before, I want to find those cases, their filings and their outcomes, so I'm building on what came before instead of starting from scratch.\
  Today: `articles/monell-finding-evidence-before-discovery.md` shows how to search for earlier lawsuits, and policeconduct.org documents and searches § 1983 cases.
- **US-121** As an attorney who does pro bono § 1983 work, I want to find litigants whose cases have merit but need help, so I can contribute where it matters most.\
  Today: `src/pages/terms.astro` links to the National Police Accountability Project, which keeps a lawyer referral list. It helps litigants find lawyers, not the reverse.
- **US-122** As a journalist covering police misconduct, I want pattern evidence across cases and departments, so I can tell stories that drive accountability.\
  Today: the public case library (`src/pages/cases/index.astro`) and policeconduct.org.
- **US-123** As an advocacy organization, I want aggregate data on § 1983 outcomes by department, circuit, and claim type, so I can target reform efforts where they're needed most.\
  Today: `src/pages/cases/circuit/[circuit].astro` and `src/pages/cases/topic/[topic].astro` group selected cases, and policeconduct.org documents cases by department.
- **US-124** As a pro se litigant who survived an MTD, I want to submit my filings as a model for others, so my hard work helps the next person.\
  Today: `src/pages/get-involved.astro` invites articles by email, and policeconduct.org documents cases.
