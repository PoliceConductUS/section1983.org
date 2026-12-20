# section1983.org — Requirements

> This file is background for writers. [`USER-STORIES.md`](USER-STORIES.md) holds the current status and timing of each need. Where this file disagrees with it, with [`README-STYLE.md`](README-STYLE.md) or with a published page, this file loses.

## About This File

Each note below says what a page must cover to close an open story. Find the story's id in `USER-STORIES.md`, then read the note with the same id here. A story with no note needs nothing beyond its gap.

- **Finished work is not described here.** The published pages and the code are the record. `src/content.config.ts` defines the fields for articles, cases, terms and process pages.
- **Check every rule at its source.** Read the rule, statute or opinion before it goes on a page. A case named in an article needs a page in the case library.
- **Designs live elsewhere.** New site behavior gets an OpenSpec change, which holds its alternatives, risks and acceptance criteria.

## Purpose

A free, static website that helps pro se litigants navigate 42 U.S.C. § 1983 civil rights lawsuits against government actors. Not legal advice — a survival guide built by someone who lived it.

## The Reality Check

The system is rigged. You are suing the government. The government writes the rules, the laws, and funds the judges. The deck is stacked against you from day one. Know this going in.

- If your case is found **frivolous**, the government may seek attorney fees and costs from you. Having little money makes that harder to collect, but a judgment can last for years.
- You have a constitutional right to access the courts.
- § 1983 exists because the government violates people's rights. You're not the anomaly.
- If your facts are real, your complaint is thorough, and you prepare for what's coming, you can survive.

## Principles

- **Write for people in crisis.** They're scared, angry, overwhelmed. Short sentences. Clear structure. No legalese without explanation.
- **Be honest about the odds.** Don't sell false hope. Do give real tools.
- **Judge-liftable content.** Every legal statement on this site should be accurate enough that a judge could rely on it.
- **Earned trust.** Cite everything. Link to sources. Show your work.
- **No unexplained legal terms.** On first use, link a term to `/terms-and-concepts/{slug}/` and a case to `/cases/{slug}/`. Explain a term in the sentence when no page exists yet.
- **Free and open.** No paywalls and no sign-ups for core content. The code and content can be forked.
- **Works on a phone.** People in crisis aren't always at a desk.

## Deciding Whether to Sue

**US-003, US-107: language.** Pair what people say with what a court needs to read, in both directions. The court version states facts and leaves out the legal label:

| What someone says                        | What the filing says                                                                                                                      |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| "The cop grabbed me up for no reason."   | "Officer Doe grabbed Plaintiff's arm and handcuffed him. Plaintiff was standing on the sidewalk. He was not blocking or touching anyone." |
| "They arrested me because I complained." | "Plaintiff said, 'I am going to file a complaint.' Within 30 seconds, Officer Doe handcuffed him and said, 'We'll see about that.'"       |
| "They lied in the report."               | "The report states Plaintiff 'lunged at the officer.' The body camera video shows Plaintiff standing still with both hands visible."      |

Explain why the second version works better. The goal is translation, not correction. Annotate sample filings so readers learn the pattern instead of copying words.

**US-005: start here.** Ask 5 to 10 questions, such as what happened, when, whether charges are pending, and whether a suit is filed. Send the reader to the few pages that fit. Put the deadline question first.

**US-010, US-055: the reader's circuit.** For each circuit, answer the same questions from its own opinions:

1. Is there a clearly established right to record police? From what date?
2. Does the circuit recognize retaliation claims when probable cause existed, and what proof does it want after _Nieves v. Bartlett_ and _Gonzalez v. Trevino_?
3. Which courts' decisions can clearly establish a right there?
4. What does a custom claim against a city need: how many incidents, how similar, and what proof of notice?
5. What counts as a conviction under _Heck v. Humphrey_, including deferred adjudication and diversion?
6. Which state claims need early written notice?

Start with the Fifth Circuit, then the circuits where the most § 1983 cases are filed. Publish a circuit when its answers are checked. Let readers start from their state. Give each circuit page a review date, because the law changes.

**US-012: a death caused by police.** Cover who can sue, how the estate is set up, and the difference between a survival claim for what the person suffered and a wrongful death claim for what the family lost. State law usually controls both. Cover the circuits' disagreement over a family member's own due process claim.

**US-018: prisoners.** Give one path in order: finish the grievance process, check the deadline, choose the claim, then apply to pay the fee in installments. Explain screening and the limit on emotional injury claims without a physical injury. The three-strikes rule applies to people who are prisoners when they file.

**US-136: unequal treatment.** Explain that the reader must show a discriminatory purpose as well as an unequal result. Cover the proof that helps: statements, comparisons with people treated differently, stop and arrest data, and departures from policy.

## Finding Help and Free Records

**US-026: a lawyer after the motion to dismiss.** A case that survived is easier to take. Tell the reader what to send: the complaint, the ruling, the scheduling order, a one-page summary of the evidence, and the next deadline. Ask each lawyer, "What would this case need for you to take it?" Cover help with one task, law school clinics, and asking the court to request a lawyer under 28 U.S.C. § 1915(e)(1).

**US-119: free PACER documents.** Explain CourtListener's Pray and Pay. Show how to request a document, how to follow the request, and how to grant someone else's.

## Before Filing

**US-033: a criminal case at the same time.**

- The deadline to sue can keep running while charges are pending. A reader near the deadline files on time and asks the court to pause the civil case.
- Statements in the civil case can be used in the criminal case. That includes a sworn complaint, discovery answers, a deposition and an internal affairs interview.
- A reader can refuse to answer under the Fifth Amendment in a civil case, but the court may let the jury draw a conclusion from it.
- Decisions in the criminal case belong with the criminal lawyer.

**US-035: officer records.** Link each state's officer licensing agency, starting with TCOLE in Texas. Say which agencies publish discipline and which need a records request. Cover moves between departments.

**US-130: a win in criminal court.** Give the test for issue preclusion and its main limit here: officers and the city usually were not parties to the prosecution, and courts disagree on whether the ruling binds them. Explain what still helps: the transcript, the order, and the officer's sworn testimony. A dropped charge does not show that probable cause was missing.

**US-134: social media.**

- Stop posting about the case, the officers and the department. Ask friends and family to do the same.
- Do not delete or edit old posts. Save them. Deleting them can be treated as destroying evidence.
- Expect the defense to ask for posts and photos, including private ones.

**US-135: endurance.** Be honest that cases take years and setbacks are normal. Suggest set hours for the case, one trusted person who knows the deadlines, support from other litigants, and counseling. Celebrate milestones. Surviving a motion to dismiss is a genuine accomplishment. Ask the reader to write down why they are doing this and keep it for the bad days.

## Writing the Complaint

**US-043: what to plead and what to save.**

- **Plead every fact each claim needs.** The judge decides a motion to dismiss on the complaint. New facts in a response usually do not count. Plead every similar incident that supports a claim against the city, with its date, the conduct, and how the city knew.
- **Save strategy.** Keep legal argument, deposition plans and the list of weak points in private notes.
- **Watch the video first.** If the complaint relies on a recording, the judge may watch it at the motion to dismiss.
- **Disclose on time.** Saving an argument never means hiding evidence that discovery rules require the reader to produce.

**US-044: the Fifth Circuit.** Show how to plead around qualified immunity with closely similar prior cases, and when a violation is obvious enough to need none. For the city, cover a written policy, a custom, and one decision by a final policymaker. Say how much detail Fifth Circuit courts have accepted and rejected, with one real complaint for each.

**US-046: what a court can order.** Cover money, a declaration, and an order to act or stop. An order about the future needs a real and immediate threat that the harm will happen again to the reader. Apologies and admissions come from settlement.

**US-127: state claims.** Many states require written notice to the government within months. The deadline can be far shorter than the deadline to sue, and missing it can end the state claim in federal court too. List each state's statute, deadline and recipient, starting with Texas.

## Filing and Service

**US-049, US-050, US-051: the filing walkthrough.** Link the official civil cover sheet, summons and fee waiver forms at uscourts.gov, then explain each box. For the fee waiver, say that there is no single national income limit and that asking for it means a judge screens the complaint before service. For e-filing, cover how to ask for access, what to do when the court refuses it, and how to learn of new filings on paper.

**US-052: local rules.** Link each district's rules page. Give page limits, conference rules, response deadlines and the judge's own standing orders. Date each entry.

**US-053: serving a city.** Federal Rule 4(j)(2) allows service on the city's chief executive officer or by the method state law allows. List each state's method and officials. Serving the city does not serve an individual officer. The reader still tracks the 90 days when the Marshal serves.

## Motions and Discovery

**US-066: the reused motion.** Show how to find the same office's earlier motions on CourtListener and compare them. A generic motion often misses the reader's facts, so answer it with the complaint's paragraphs. The earlier lawsuits behind those motions can also point to earlier incidents, which can be pleaded as notice to the city. The comparison of Irving's motions needs its source and figures before it is published.

**US-077: a large production.** Give a method: keep an untouched copy, log every Bates range, sort by request, search by name and time, and list what is missing.

**US-128: experts.** Explain what an expert adds and when a case needs one. Cover Rule 26(a)(2): which experts must write a report, what a treating doctor's disclosure needs, and the default dates when the court sets none. Cover cost. An expert's pay cannot depend on the result.

**US-132: answering the defense's requests.** Cover each tool: interrogatories answered under oath, documents, and requests for admission. Answer what is fair, object to the rest with a specific reason, and say when something is being withheld. Cover medical records, phones and social media. Say what to do after a missed deadline.

**US-133: sitting for a deposition.** Cover the oath, the court reporter, the usual seven-hour limit, breaks and objections. Practice short, true answers. "I don't know" and "I don't remember" are complete answers when true. Cover reviewing the transcript, which must be requested before the deposition ends.

## The Other Side

**US-083: repeated extensions.** Agree to the first reasonable request. After that, agree in writing and state the count and the new date. Give a sample log and a sample line for a filing: "This is the third request."

**US-084: the Rule 11 letter.** A letter alone does not start the 21 days. Serving the actual motion does. Show how to check each challenged claim, fix or withdraw a weak one, and send a short, calm reply.

**US-086, US-087: letters and calls.** Keep everything in writing. After a call, send an email that says what was discussed. Share no admissions, no undisclosed evidence, and no agreement made on the spot. Give a sample email for each case.

## In Court

**US-088, US-089, US-090, US-092: hearings.** Cover clothing, arriving early, standing, "Your Honor," waiting for a turn, and what to bring. For argument, give a one-page outline: the ruling wanted, the two best points, and the hardest question with its answer. For cross-examination, practice with a friend who tries to provoke. Say what the room looks like, who sits where, and that the reader belongs there.

**US-091: a hostile judge.** Keep every request in writing, object on the record, and ask for a ruling. Explain why unfair rulings go to appeal and why they rarely support recusal.

## Settlement

**US-093: the terms.** Explain the release of claims, confidentiality, non-disparagement, fee waivers, who pays, and when. A release of all claims means exactly that. Cover Rule 68 offers, which have a 14-day deadline and can shift later costs.

**US-094: change over money.** Policy changes, training and a statement are all things to ask for. Agreements usually deny fault, so treat an admission as a hard request with a fallback. Cover how a promise gets enforced, including a court-approved agreement.

**US-095: is the offer fair?** Give a worksheet: documented losses, the chance of winning each stage, the cost and time left, and what the reader wants besides money. Never accept the first offer under pressure. Counter with a number backed by proof.

**US-096: confidentiality.** Explain what the clause hides and which words to strike. A reader can refuse it and keep negotiating the money. Public records laws may reach an agreement with a city, so cover that by state. Say what silence costs the next person searching for the same department.

## Afterward

**US-097: costs and fees.** A pro se winner cannot recover attorney's fees for their own time. Show how to claim costs: the form, the categories in 28 U.S.C. § 1920, the receipts and the deadline. A lawyer hired later can seek fees for their own work. Nominal damages can bring a fee of zero.

**US-099: sharing evidence.** Give steps for the DOJ Civil Rights Division, advocacy groups, journalists and city council. Cover what to send, what to redact, and what a protective order forbids. Link policeconduct.org for documenting the incident.

## Using the Site

**US-100, US-129: search.** Search the full text of every page, including state deadline pages and downloads. Filter cases by claim, circuit and outcome, with separate outcomes for a trial win, an appeal and a reversal.

**US-101: templates.** Link official court forms. Offer downloads only for documents the courts do not supply, such as discovery requests.

**US-105: print.** Use a layout that prints in black and white, spells out link addresses, and drops menus and video.

**US-106: audio.** Start with the guides for people in crisis. Give each recording a transcript and an update date.

## Needs With No Story Yet

No page or story covers these. Add a story before writing one.

- **Address privacy.** Filings must carry an address, email and phone number, and they are public. Cover a post office box or mailbox service, and asking the court for protection after threats.
- **Retaliation for suing.** Cover documenting new stops, threats or arrests, asking the court for protection, and adding a claim.
- **Reluctant witnesses.** Cover early written declarations under 28 U.S.C. § 1746, saving bystander video, and what to do about intimidation.
- **Work and family.** Cover time off for hearings, childcare, and an employer who learns of the case.
- **Court-ready documents.** Cover searchable PDFs, real redaction, exhibits, and tables of contents and authorities, with free tools.
- **The clerk's office.** Cover what clerks can answer, how to ask, and where a pro se help desk exists.
- **Lessons from dismissed cases.** Break down 10 to 20 real dismissals: what was alleged, what the court said was missing, and how the complaint could have been written. `docs/backlog/pro-se-case-examples.md` holds candidates.

## Tools That Need a Proposal

The "Later" section of `USER-STORIES.md` lists these tools and the questions each proposal must answer. Earlier ideas for them:

- **AI feedback on a claim or draft (US-112 to US-117).** Ground answers in checked cases, link every case to its source, and say "I don't know" when it doesn't. The tool helps readers apply the law to their facts and writes no legal conclusions.
- **Citation checker (US-118).** The open-source eyecite library finds citations in a document. A lookup can confirm that a case exists. The reader still has to read it.
- **Cases by department, patterns and outcomes (US-120, US-122, US-123).** policeconduct.org holds officer and department data.
