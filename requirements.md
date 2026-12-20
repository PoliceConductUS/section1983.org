# section1983.org — Requirements

> This file is background for writers. [`USER-STORIES.md`](USER-STORIES.md) holds the current status and timing of each need. Where this file disagrees with it on status or timing, or with [`README-STYLE.md`](README-STYLE.md), this file loses. Where this file and a published page disagree on the law, the statute, rule or opinion decides, and the writer corrects whichever is wrong.

## About This File

Each note below says what a page must cover to close an open story. Find the story's id in `USER-STORIES.md`, then read the note with the same id here. Check "Fix Now" for the pages you touch. `USER-STORIES.md` decides when a story is complete: the published pages meet the need and fill the gap. The note lists what the writer needs to get it right. Link what is already published and write only what is missing.

- **Finished work is not described here.** Delete a note in the pull request that makes its story Complete, or its last story when the note covers several. First point anything that cites the note to the published page. The published pages and the code are the record. `src/content.config.ts` defines the fields for articles, cases, terms and process pages.
- **Check every rule at its source.** Read the rule, statute or opinion before it goes on a page. A case named in an article needs a page in the case library.
- **Designs live elsewhere.** A story that adds a new kind of page, a data field, a player or a page control gets an OpenSpec change, which holds its alternatives, risks and acceptance criteria. A new article, term or process page goes straight to a pull request. Test every story against that rule. Examples are US-005, US-055, US-100, US-105, US-106, US-107 and US-129.
- **Circuit rules start with the Fifth.** Cover other circuits only where the story's gap names them, and otherwise show readers how to check their own. The topic page holds the rule and its check date, and the circuit page links to it.
- **State rules start with Texas.** Say what the rule is in Texas, name its source and check date, and show readers how to check their own state. That is enough for an ordinary article.

## Purpose

A free, static website that helps pro se litigants navigate 42 U.S.C. § 1983 civil rights lawsuits against government actors. Not legal advice — a survival guide built by someone who lived it.

## The Reality Check

The system is rigged. You are suing the government. The government writes the rules, the laws, and funds the judges. The deck is stacked against you from day one. Know this going in.

- If you lose, the court can order you to pay the defendants' court costs, even when your case was reasonable and your filing fee was waived. If the court finds your case **frivolous, unreasonable or without foundation**, the defendants may also seek attorney's fees. Having little money makes a judgment harder to collect, but it can last for years.
- You have a constitutional right to access the courts.
- § 1983 exists because the government violates people's rights. You're not the anomaly.
- If your facts are real, your complaint is thorough, and you prepare for what's coming, you can survive.

## Principles

- **Write for people in crisis.** They're scared, angry, overwhelmed. Short sentences. Clear structure. No legalese without explanation.
- **Be honest about the odds.** Don't sell false hope. Do give real tools.
- **Say what the site is.** No practicing attorney or person with legal training has reviewed this content. Check every rule at its source anyway, link the source, and tell readers to read it themselves. Never call a page verified.
- **Earned trust.** Cite everything. Link to sources. Show your work.
- **No unexplained legal terms.** On first use, link a term to `/terms-and-concepts/{slug}/` and a case to `/cases/{slug}/`. Explain a term in the sentence when no page exists yet.
- **Free and open.** No paywalls and no sign-ups for core content. The code and content can be forked.
- **Works on a phone.** People in crisis aren't always at a desk.

## Fix Now

These published pages need a correction that does not wait for a story. Check each one at its source. Before closing an entry, search all pages and downloads for the same statement. Start with "Deadlines and service." Ship each fix when it is ready and delete its entry in the same pull request.

**Deadlines and service**

- **`process/post-trial-and-appeal.md`:** a Rule 60(b) motion delays the appeal deadline only when it is filed within 28 days after judgment. Correct the cost list too. The US-097 note has the cost rule.
- **`process/service.md`:** the Rule 4(d) duty to waive service does not cover a city. State law decides whether the city attorney or secretary can accept for the city. Waiver requests go to the individual officer, not through the city attorney.
- **`terms-and-concepts-content/service-of-process.md`:** Rule 4(j)(2) names the chief executive officer or the state-law method. A clerk counts only where state law says so. The federal rule for service at a home has no mailing step, though some state methods do.
- **The false arrest deadline:** the clock usually starts when the person is released or is first held under legal process, such as a first court appearance, whichever comes first. `terms-and-concepts-content/false-arrest.md` has the rule. On every page, tell readers to file within the time counted from the arrest, because that is the earliest date the defense can argue.
  - These pages leave out release, so a person let go before a court date would count from too late a day: `src/pages/statute-of-limitations/[state].astro` (the rule, the example and the steps), `src/pages/statute-of-limitations/index.astro`, `cases/wallace-v-kato.md`, `cases/heck-v-humphrey.md`, `cases/mcdonough-v-smith.md`, `articles/how-to-sue-the-police-section-1983-guide.md`, `articles/how-to-write-a-section-1983-complaint.md`, `articles/how-to-plead-a-false-police-report-or-warrant-affidavit.md` and `articles/false-arrest-claim-elements-and-defenses-in-a-section-1983-case.md`.
  - These pages start the clock at the arrest or the incident: `articles/statute-of-limitations-and-tolling-in-a-section-1983-case.md`, `terms-and-concepts-content/accrual.md`, `terms-and-concepts-content/statute-of-limitations.md`, `process/filing.md`, `process/preparing-your-case.md` and `cases/winfrey-v-rogers.md`. Correct the rule and keep the advice to file by that date. Check the _Winfrey_ sentence against the opinion.
  - These pages have the rule but not the advice to count from the arrest: `terms-and-concepts-content/false-arrest.md` and `terms-and-concepts-content/false-imprisonment.md`.
- **`process/discovery.md`:** initial disclosures run from the Rule 26(f) conference. Document requests delivered before that conference are due 30 days after it. Add both rules to `articles/what-do-i-file-and-when-section-1983-deadline-map.md`. Initial disclosures are due within 14 days after the conference unless the court or an agreement sets another time.
- **"John Doe" officers:** in most circuits, including the Fifth, replacing a "John Doe" after the deadline usually fails, so the reader learns the name and amends before it. `terms-and-concepts-content/relation-back.md` has the rule.
  - These pages suggest a "John Doe" or amending later with no such warning: `terms-and-concepts-content/causation.md`, `articles/how-to-write-a-section-1983-complaint.md`, `terms-and-concepts-content/personal-participation.md`, `process/preparing-your-case.md` and `terms-and-concepts-content/statute-of-limitations.md`.
  - These pages mention relation back or a split between circuits but leave out the majority and Fifth Circuit rule: `terms-and-concepts-content/amended-complaint.md`, `articles/how-to-name-defendants-in-a-section-1983-lawsuit.md` and `articles/sample-motion-for-leave-to-amend.md` with its downloads.

**Claims and remedies**

- **`terms-and-concepts-content/declaratory-judgment.md`, `articles/how-to-write-a-section-1983-complaint.md`, `articles/sample-section-1983-complaint-for-a-false-arrest-case.md` with its downloads, and `articles/monell-claims-the-complete-guide-to-suing-a-city.md`:** a declaration about a past arrest alone usually fails for lack of a continuing or likely future harm. An order to stop needs a real and immediate threat. Ask for either one only when the facts support it.
- **`articles/sample-section-1983-complaint-for-a-false-arrest-case.md` with its downloads:** rebuild the sample so it follows the complaint guide, then run `scripts/build-downloads.py`.
  - Add a jurisdiction paragraph and a venue paragraph. The article says the sample shows both.
  - Add a parties section: the plaintiff, each officer with role and capacity, and the city. Say that each officer acted under color of state law.
  - Name the First Amendment in the opening paragraph, because one count relies on it.
  - Add a jury demand and a dated signature block with address, email and phone.
  - Make the title match the relief the sample asks for.
  - Say which earlier paragraphs each count relies on.
  - Plead each theory against the city separately, with its own facts.
  - Mark where a Fifth Circuit reader states the clearly established law for each officer.
- **`articles/how-to-write-a-section-1983-complaint.md`:** a pro se plaintiff cannot recover attorney's fees for their own time.
- **`terms-and-concepts-content/supplemental-jurisdiction.md`, `terms-and-concepts-content/federal-jurisdiction.md`, `cases/raley-v-fraser.md`, `cases/baker-v-mccollan.md`, `cases/atwater-v-city-of-lago-vista.md` and `cases/city-of-houston-v-nicolai.md`:** the advice to add state claims needs the notice deadline and the Texas rule in § 101.106. The US-127 note has it. `cases/mattos-v-agarano.md` needs the notice deadline only.
- **`terms-and-concepts-content/collateral-estoppel.md`:** a suppression ruling often does not bind the officers or the city, because they usually were not parties to the criminal case. The US-130 note has the rule.
- **`terms-and-concepts-content/ratification.md`:** failing to discipline one incident is usually not enough by itself. The policymaker must know the basis for the act and approve it.
- **`process/filing.md`, `terms-and-concepts-content/in-forma-pauperis.md`, `articles/in-forma-pauperis-the-ifp-trap-in-a-section-1983-case.md` and `articles/you-will-probably-lose-you-might-sue-anyway-heres-why-that-still-matters.md`:** say that a losing plaintiff can be ordered to pay the defendants' court costs, even with a fee waiver.
- **`terms-and-concepts-content/plra.md`, `terms-and-concepts-content/compensatory-damages.md` and `articles/damages-and-how-to-document-them-in-a-section-1983-case.md`:** add the sexual act exception. Add it to `cases/siglar-v-hightower.md` and `cases/northington-v-jackson.md` too, outside the holding, and check whether Congress added it after each decision.
- **`articles/how-to-stress-test-your-case-before-filing.md`:** it suggests saving a city claim for an amended complaint after discovery. Add the limits in the US-043 note.
- **`terms-and-concepts-content/proving-damages.md`:** an expert can agree to be paid later, but the fee is owed whatever the result.
- **`terms-and-concepts-content/eighth-amendment.md`:** the standard for convicted prisoners is harder for the plaintiff to meet than the Fourth Amendment standard, not more protective.
- **`terms-and-concepts-content/right-to-record-police.md`:** check the claim that the Ninth Circuit decisions are unpublished against _Fordyce v. City of Seattle_ and _Askins v. DHS_.

**Dealing with the court and the defense**

- **`terms-and-concepts-content/rule-11.md`:** the rule requires serving a motion, not a "safe-harbor letter." The US-084 note has the Seventh Circuit exception.
- **`terms-and-concepts-content/pacer.md`:** a pro se filer often has to ask for e-filing access.
- **`terms-and-concepts-content/settlement.md` and `process/pretrial.md`:** a spoken settlement can bind, so the reader agrees to nothing before reading the written terms.
- **`process/organizing-your-war-room.md`:** a no-admission clause is standard, so refusing one can end the talks. Check the _Colten v. Kentucky_ citation, because that case upheld a disorderly conduct conviction.
- **`articles/sample-response-to-a-motion-to-dismiss-in-a-section-1983-case.md` with its downloads:** the downloads page says the sample cites the complaint by paragraph and asks for leave to amend. It does neither. Add the paragraph cites, the request in the alternative with what the amendment would add, a signature block and a certificate of service. Do this after the sample complaint is rebuilt, so the paragraph numbers match. Then run `scripts/build-downloads.py`.

## Deciding Whether to Sue

**US-003: language.** Pair what people say with what a court needs to read, in both directions. The court version states facts and leaves out the legal label:

| What someone says                        | What the filing says                                                                                                                |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| "They roughed me up."                    | "Plaintiff was handcuffed and lying face down. Officer Doe kicked him twice in the ribs."                                           |
| "They arrested me because I complained." | "Plaintiff said, 'I am going to file a complaint.' Within 30 seconds, Officer Doe handcuffed him and said, 'We'll see about that.'" |
| "They lied in the report."               | "The report states Plaintiff 'lunged at the officer.' Plaintiff stood still with both hands visible."                               |

Explain why the second version works better. The goal is to carry the meaning over, not to correct anyone. Annotate sample filings so readers learn the pattern instead of copying words. For English learners, use common words and short sentences, and explain idioms.

**US-107: Spanish.** Translate three guides first: deciding whether you have a case, writing a complaint, and responding to a motion to dismiss. Have someone who knows legal Spanish check each one. Say that court filings must be in English. Update the Spanish page when the English page changes.

**US-005: start here.** Ask 5 to 10 questions, such as what happened, when, whether charges are pending, and whether a suit is filed. Send the reader to the few pages that fit. Put the deadline question first.

**US-010: recording and retaliation by circuit.** Answer two questions from each circuit's own opinions. For the 2nd, 4th, 6th, 8th and D.C. Circuits: is there a clearly established right to record police, and from what date? For every circuit except the Fifth: what proof does a retaliatory arrest claim need when probable cause existed, after _Nieves v. Bartlett_ and _Gonzalez v. Trevino_? Give the date for the circuits already listed too, because a court can recognize the right and still find it was not clearly established on the day of the incident.

**US-055: the reader's circuit.** Let readers start from their state, which the state deadline pages already support. Add a short "how this circuit rules" section to each circuit page, starting with the circuits that have the most cases in the library. A circuit gets a page only when the library has three of its cases (`CIRCUIT_HUB_MIN` in `src/lib/case-hub-index.ts`), so the design decides what readers in the other circuits see. Publish a section when its sources are checked, and date it.

**US-012: a death caused by police.** Cover who can sue, how the estate is set up, and the difference between a survival claim for what the person suffered and a wrongful death claim for what the family lost. State law usually controls both. Cover the circuits' disagreement over a family member's own due process claim. Say early that a person without a lawyer can usually bring only their own claims. Courts often require a lawyer for an estate with other beneficiaries or creditors, and for a child's claims. Give the Fifth Circuit's rule, say where other circuits differ, and tell the reader to settle this before the deadline to sue.

**US-018: prisoners.** Give one path in order: write down the grievance deadline and the deadline to sue, list each problem and the claim it may support, make sure the grievance covers each one in the detail the facility's rules require, finish every available step, then file and apply to pay the fee in installments. Say whether the deadline to sue pauses during the grievance process. Explain screening, which applies to a prisoner's suit against the government even when the fee is paid. Explain the limit on emotional injury claims with its exceptions for physical injury and sexual acts, and say that many courts still allow nominal damages. The three-strikes rule applies to people who are prisoners when they file. These rules also cover people in jail awaiting trial. A prisoner suing without a lawyer is usually exempt from initial disclosures and the Rule 26(f) conference, so the court's scheduling order controls.

**US-136: unequal treatment.** Explain that an unequal result alone is usually not enough. The reader must show a discriminatory purpose, unless the policy or order openly treats people differently by race or another protected trait. Cover the proof that helps: statements, comparisons with people treated differently, stop and arrest data, and departures from policy.

## Finding Help and Free Records

**US-026: a lawyer after the motion to dismiss.** A case that survived is easier to take. Tell the reader what to send: the complaint, the ruling, the scheduling order, a one-page summary of the evidence, and the next deadline. Ask each lawyer, "What would this case need for you to take it?" Cover help with one task, law school clinics, and asking the court to request a lawyer under 28 U.S.C. § 1915(e)(1).

**US-119: free PACER documents.** Explain CourtListener's Pray and Pay. Show how to request a document, how to follow the request, and how to grant someone else's.

## Before Filing

**US-033: a criminal case at the same time.**

- The deadline to sue can keep running while charges are pending. Claims about force and searches usually keep running too. Link the state deadline pages for when each clock starts and for the advice to file on time and ask for a pause. Link `terms-and-concepts-content/younger-abstention.md` for when waiting is safer.
- Anything the reader says about the incident can be used in the criminal case. That includes the complaint, sworn or not, declarations, discovery answers and a deposition. Outside the lawsuit, it includes an internal affairs interview, a written complaint to the department, a social media post, a press interview, a comment on this site and a public report.
- A reader can refuse to answer under the Fifth Amendment in a civil case, but the court may let the jury draw a conclusion from it.
- Decisions in the criminal case belong with the criminal lawyer.

**US-035: officer records.** Explain TCOLE in Texas and how to find the licensing agency in another state. Say what it publishes about discipline and what needs a records request. Cover moves between departments.

**US-130: a win in criminal court.** The law of the state whose court ruled decides what the ruling settles, so start with Texas. Federal law decides for a federal criminal case. Cover the main limit: officers and the city usually were not parties to the prosecution, and courts disagree on whether the ruling binds them. Warn that a suppression motion the reader lost can be used against the reader. Explain what still helps: the transcript, the order, and the officer's sworn testimony. A dropped charge does not show that probable cause was missing.

**US-134: social media.**

- Stop casual posting about the case, the officers and the department. Ask friends and family to do the same.
- A report on policeconduct.org or an interview is also a public statement the defense can use. Say how to do it safely: if charges are pending or possible, wait and ask the criminal lawyer first. State only facts the reader can prove, match the complaint, and obey any protective order. Link this advice from the pages that urge readers to report or seek press.
- Do not delete or edit old posts. Save them. Deleting them can be treated as destroying evidence.
- Expect the defense to ask for posts and photos, including private ones.

**US-135: endurance.** Be honest that cases take years and setbacks are normal. Suggest set hours for the case, one trusted person who knows the deadlines, support from other litigants, and counseling. Say that talks with other litigants are not confidential, and that claiming emotional harm can let the defense ask for counseling records. Encourage care all the same. Say which milestones matter. Surviving a motion to dismiss is a real one. Ask the reader to write down why they are doing this and keep it for the bad days.

## Writing the Complaint

**US-043: what to plead and what to save.**

- **Plead every fact each claim needs.** The judge decides a motion to dismiss on the complaint. New facts in a response usually do not count. Plead every similar incident that supports a claim against the city, with its date, the conduct, and how the city knew. If the reader has no facts for a city claim yet, link the published amendment guide: one amendment is free within a short window, and later ones need consent or the court's permission. If the deadline to sue has run, the new claim must relate back, which is much harder when the city is a new defendant. If the deadline is close, file on time and name every officer in that first complaint. Amending later can add facts about a defendant already named. In most circuits, including the Fifth, it usually cannot replace a "John Doe" after the deadline. Link `cases/graham-v-city-of-irving.md`, where that ended the mother's and the estate's claims against the officer. Tell the reader to request records early. If a name is still unknown near the deadline, file on time against everyone known and check the state's own relation back and tolling rules.
- **Save strategy.** Keep deposition plans, weak points, extra case citations and legal argument in private notes. Facts that answer an expected defense go in the complaint: why there was no probable cause, the objective evidence for the _Nieves_ exception, and the facts that make a late-looking claim timely. In the Fifth Circuit, the complaint also states the clearly established right, the lead case and the comparison of facts for each officer. Check what other circuits require.
- **Watch the video first.** If the complaint relies on a recording, the judge may watch it at the motion to dismiss.
- **Disclose on time.** Saving an argument never means hiding evidence that discovery rules require the reader to produce.

**US-044: the Fifth Circuit.** Qualified immunity pleading is already published, so link it. Write the city half: a written policy, a custom, one decision by a final policymaker, ratification, a failure to train, and a failure to supervise or discipline. The Fifth Circuit reads ratification narrowly. Say how much detail Fifth Circuit courts have accepted and rejected for each, with a real complaint as the example.

**US-046: what a court can order.** Cover money, a declaration, and an order to act or stop. An order about the future needs a real and immediate threat that the harm will happen again to the reader. A declaration usually needs a continuing or likely future harm too. Apologies and admissions come from settlement.

**US-127: state claims.**

- **Notice.** Many states require written notice to the government within months. The deadline can be far shorter than the deadline to sue, and missing it can end the state claim in federal court too. These rules do not apply to the § 1983 claim. Give the Texas statute, deadline and recipient, and show readers how to find their own state's. For Texas, cover shorter city charter deadlines and the exception for a government that had actual notice, which courts read narrowly.
- **Who to sue in Texas (§ 101.106 of the Tort Claims Act).** Suing the city and the officer together can end the state claim against the officer. Suing only the city usually bars a later state claim against the officer. Suing only the officer does not avoid the problem. For on-duty conduct, the officer can move to be dismissed, and the reader then has until the 30th day after that motion is filed to name the city instead. Either way the officer is out of the state claim.
- **What survives.** The city is usually immune from intentional tort claims, so a Texas assault or false arrest claim over on-duty conduct often fails against both. The main exception to immunity is negligent use of a motor vehicle, as in `cases/city-of-houston-v-nicolai.md`. The § 1983 claim is not affected.
- **Cases to link.** `cases/hicks-v-stahl.md` and `cases/tamborello-v-town-of-highland-park.md` for suing both, and `cases/torrez-v-barron.md` for an officer found immune.

## Filing and Service

**US-049, US-050, US-051: the filing walkthrough.** Link the official forms listed in the US-101 note, then explain each box. For the fee waiver, say that there is no single national income limit and that asking for it means a judge screens the complaint before service. For e-filing, cover how to ask for access, what to do when the court refuses it, and how to learn of new filings on paper.

**US-052: local rules.** Link each district's official rules page and date the link. Send readers to the published worksheet to record deadlines, page limits and the judge's standing orders. Add lines for font, type size, spacing and margins to the worksheet in the same change. Do not copy the rules themselves, because a stale deadline can cost a reader the case.

**US-053: serving a city.** Federal Rule 4(j)(2) allows service on the city's chief executive officer or by the method state law allows. Lead with the chief executive officer, because that route works in every state, and say how to confirm the person's name with the city. Give the Texas method and officials as the example, and show readers how to find their own state's. Serving the city does not serve an individual officer. The reader still tracks the 90 days when the Marshal serves. The duty to waive service under Rule 4(d) covers individual officers and not the city, so the reader plans to serve the city formally.

## Motions and Discovery

**US-066: the reused motion.** Present a reused brief as something to look for, and as a lead. Show how to find the same office's earlier motions on CourtListener and compare them. A generic motion often misses the reader's facts, so answer it with the complaint's paragraphs. Reusing a brief does not prove a city policy or custom by itself. The earlier lawsuits behind those motions can also point to earlier, similar incidents, which can be pleaded as notice to the city if they happened before the reader's own and the city knew of them. Adding them after filing takes an amended complaint.

**US-077: a large production.** Give a method: keep an untouched copy, log every Bates range, sort by request, search by name and time, and list what is missing.

**US-128: experts.** Explain what an expert adds and when a case needs one. Cover Rule 26(a)(2): which experts must write a report, what a treating doctor's disclosure needs, and the default dates when the court sets none. Cover cost. An expert's pay cannot depend on the result.

**US-132: answering the defense's requests.**

- **Deadlines.** Responses are due 30 days after service unless the court or an agreement changes it. Document requests delivered before the Rule 26(f) conference are due 30 days after that conference. A request for admission not answered on time is treated as admitted, and late objections can be waived. Say what to do after a missed deadline.
- **Pending charges.** If charges are pending or possible, the reader talks to the criminal lawyer right away. The 30 days keep running. Before they end, the reader answers, asserts the Fifth Amendment request by request, or gets more time, a stay or a protective order. Silence does not assert the right. Link the US-033 guidance.
- **Answers.** Answer every part that is relevant, proportional and not privileged, even when the answer hurts. Interrogatory answers are signed under oath.
- **Objections.** Object to the rest with a specific reason. For documents, say whether anything is being withheld because of the objection. Anything withheld as privileged goes in a privilege log.
- **Private material.** Cover medical records, phones and social media.

**US-133: sitting for a deposition.** Cover the oath, the court reporter, the usual seven-hour limit, breaks and objections. Practice short, true answers. "I don't know" and "I don't remember" are complete answers when true. Cover reviewing the transcript, which must be requested before the deposition ends. If charges are pending or possible, the reader talks to the criminal lawyer right away and asks for a stay or a protective order before the date. If the court has not ruled by then, the reader attends and asserts the Fifth Amendment question by question. Skipping a noticed deposition risks sanctions. Link the US-033 guidance.

## The Other Side

**US-083: repeated extensions.** Agree to a first short request that does not hurt the case. For each later request, ask the reason, then agree, agree in part or oppose. Oppose when it would cost evidence, a hearing or trial date, or time the reader needs. Put every answer in writing with the count and the new date. Many deadlines move only when the court orders it. Give a sample log.

**US-084: the Rule 11 letter.** Under the rule's text, serving the actual motion starts the 21 days, and a letter does not. The Seventh Circuit has sometimes accepted a letter, so check the circuit. The court can also act on its own. Treat any letter as a reason to check each challenged claim now. Fix or withdraw a weak one, and send a short, calm reply.

**US-086, US-087: letters and calls.** Prefer email. A short call about scheduling is fine, and some courts require one before a motion. After a call, send an email that says what was discussed. On an informal call, make no admissions and agree to nothing on the spot. Evidence the rules require goes through formal disclosure. Give a sample email for each case.

## In Court

**US-088, US-089, US-090, US-092: hearings.** Cover clothing, arriving early, standing, "Your Honor," waiting for a turn, and what to bring. For argument, give a one-page outline: the ruling wanted, the two best points, and the hardest question with its answer. Say how to find out how much time each side gets, and how to answer a question directly before returning to the outline. For cross-examination, listen to the whole question, answer only that question, volunteer nothing, and stay calm. Practice with a friend who tries to provoke. Say what the room looks like, who sits where, and that the reader belongs there.

**US-091: a hostile judge.** Keep every request in writing, object on the record, and ask for a ruling. Explain the route for each ruling. Unless the parties consented to the magistrate judge, an order or recommendation needs specific written objections to the district judge within 14 days of service. If they consented, the route is an appeal to the circuit court, usually within 30 days of final judgment. Most of a district judge's rulings wait for an appeal after final judgment. Explain why unfair rulings rarely support recusal. Link the published guide to researching a judge, so the reader knows the judge's patterns early.

## Settlement

**US-093: the terms.** Explain the release of claims and non-disparagement, with sample wording for each. A release of all claims means exactly that. Link `terms-and-concepts-content/settlement.md` for fee waivers and confidentiality. That page only names Rule 68, so add formal offers of judgment to it in the same change.

**US-094: change over money.** Policy changes, training and a statement are all things to ask for. Agreements usually deny fault, so treat an admission as a hard request with a fallback. Cover how a promise gets enforced, including a court-approved agreement.

**US-095: is the offer fair?** Give a worksheet: documented losses, the chance of winning each stage, the cost and time left, and what the reader wants besides money. First check whether the offer is a Rule 68 offer of judgment. The reader has 14 days after service to accept it in writing. A reader who refuses, or lets the 14 days pass, and then wins a judgment that is no better must pay the costs that came after the offer, and can lose attorney's fees earned after it. Pressure alone is no reason to accept. Check the offer's deadline, compare it with the worksheet, then accept, refuse or counter with a number backed by proof.

**US-096: confidentiality.** Explain what the clause hides and which words to strike. A reader can refuse it and keep negotiating the money. Public records laws may reach an agreement with a city, so cover the Texas rule and show readers how to check their own state. Say what silence costs the next person searching for the same department.

## Afterward

**US-097: costs and fees.** A pro se winner cannot recover attorney's fees for their own time. Show how to claim costs: the form, the categories in 28 U.S.C. § 1920, the receipts and the deadline. Local rules usually set the costs deadline. The federal 14-day deadline is for a fee motion. A lawyer hired later can seek fees for their own work, so show the parts of a fee petition: the time records, the rate, the result and the deadline. Nominal damages can bring a fee of zero. § 1920 does not cover postage, the reader's own travel, or the professional fee of an expert the reader hired. It covers the attendance fee, mileage and subsistence that 28 U.S.C. § 1821 sets for witnesses.

**US-099: sharing evidence.** Give steps for the DOJ Civil Rights Division, advocacy groups, journalists and city council. Cover what to send, what to redact, and what a protective order forbids. Link policeconduct.org for documenting the incident.

## Using the Site

**US-100, US-129: search.** Search the full text of every page, including the state deadline pages and the downloads page. The sample articles already hold the text of the download files. Add a circuit filter to the case library, and split "plaintiff won" into a trial win, an appeal and a reversal.

**US-101: templates.** Link the official court form first, including the Pro Se 14 complaint form for prisoners, Pro Se 15 for everyone else, Pro Se 1, the fee waiver application, the civil cover sheet and the summons. The filing walkthrough links to the same list. Offer a sample download where no official form exists or where the sample teaches something the form does not, as the sample complaint does. Add the discovery requests.

**US-105: print.** Use a layout that prints in black and white, spells out link addresses, and drops menus and video.

**US-106: audio.** Start with the guides for people in crisis. Give each recording a transcript and an update date.

## Candidate Stories

No story covers these in full. Each entry names only what is missing. Add a story to `USER-STORIES.md` before writing the page.

- **Address privacy.** Filings must carry an address, email and phone number, and they are public. Missing: using a post office box or mailbox service, and asking the court for protection after threats.
- **Retaliation for suing.** Orders to stop ongoing harm are covered. Missing: documenting new stops, threats or arrests, and asking the court's permission under Rule 15(d) to add a claim about events after filing.
- **Reluctant witnesses.** How to write a declaration is covered. Missing: asking a witness for one early, saving bystander video, and what to do about intimidation.
- **Work and family.** Missing: time off for hearings, childcare, and an employer who learns of the case.
- **Court-ready documents.** What to redact is covered. Missing: searchable PDFs, tools that remove text instead of covering it, exhibits, and tables of contents and authorities.
- **The clerk's office.** Missing: what clerks can answer, how to ask, and where a pro se help desk exists.
- **Rewriting a dismissed complaint.** The library already collects dismissed cases. Missing: breakdowns that show how a complaint could have been written. `docs/backlog/pro-se-case-examples.md` has one candidate so far, not yet reviewed.

## Tools That Need a Proposal

The "Later" section of `USER-STORIES.md` lists these tools and the questions each proposal must answer. The other Later stories have no note here. Two ideas to carry into them:

- **AI feedback (US-112 to US-117).** Ground each answer in checked cases and link every case to its source.
- **Citation checker (US-118).** A lookup confirms only that a case exists. The reader still has to read it.
