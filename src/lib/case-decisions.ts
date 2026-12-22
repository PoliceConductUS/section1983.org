/**
 * Outcome and posture values for case decisions (design Decision 2).
 * Both lists are in title-priority order.
 */

export type OutcomeSide = "plaintiff" | "defense" | "neutral";

export interface OutcomeMeta {
  value: string;
  label: string;
  side: OutcomeSide;
}

export interface PostureMeta {
  value: string;
  label: string;
}

export const OUTCOMES = [
  {
    value: "judgment-for-plaintiff",
    label: "Judgment for Plaintiff",
    side: "plaintiff",
  },
  { value: "damages-awarded", label: "Damages Awarded", side: "plaintiff" },
  {
    value: "reversed-for-plaintiff",
    label: "Reversed or Vacated for Plaintiff",
    side: "plaintiff",
  },
  {
    value: "affirmed-for-plaintiff",
    label: "Affirmed for Plaintiff",
    side: "plaintiff",
  },
  {
    value: "defense-appeal-dismissed",
    label: "Defense Appeal Dismissed",
    side: "plaintiff",
  },
  {
    value: "summary-judgment-for-plaintiff",
    label: "Summary Judgment for Plaintiff",
    side: "plaintiff",
  },
  {
    value: "survived-dismissal",
    label: "Survived Dismissal",
    side: "plaintiff",
  },
  {
    value: "survived-summary-judgment",
    label: "Survived Summary Judgment",
    side: "plaintiff",
  },
  { value: "qi-denied", label: "QI Denied", side: "plaintiff" },
  { value: "dismissed", label: "Dismissed", side: "defense" },
  { value: "qi-granted", label: "QI Granted", side: "defense" },
  {
    value: "summary-judgment-for-defense",
    label: "Summary Judgment for Defense",
    side: "defense",
  },
  {
    value: "judgment-for-defense",
    label: "Judgment for Defense",
    side: "defense",
  },
  {
    value: "affirmed-for-defense",
    label: "Affirmed for Defense",
    side: "defense",
  },
  {
    value: "reversed-for-defense",
    label: "Reversed or Vacated for Defense",
    side: "defense",
  },
  {
    value: "plaintiff-appeal-dismissed",
    label: "Plaintiff Appeal Dismissed",
    side: "defense",
  },
  { value: "affirmed", label: "Affirmed", side: "neutral" },
  { value: "reversed", label: "Reversed", side: "neutral" },
  { value: "vacated", label: "Vacated", side: "neutral" },
  { value: "other-ruling", label: "Other Ruling", side: "neutral" },
] as const satisfies readonly OutcomeMeta[];

export const POSTURES = [
  { value: "screening", label: "Screening" },
  { value: "motion-to-dismiss", label: "Motion to Dismiss" },
  { value: "summary-judgment", label: "Summary Judgment" },
  { value: "trial", label: "Trial" },
  { value: "post-trial", label: "Post-Trial" },
  { value: "interlocutory-appeal", label: "Interlocutory Appeal" },
  { value: "appeal", label: "Appeal" },
  { value: "certiorari", label: "Certiorari" },
  { value: "other", label: "Other" },
] as const satisfies readonly PostureMeta[];

export type OutcomeValue = (typeof OUTCOMES)[number]["value"];
export type PostureValue = (typeof POSTURES)[number]["value"];
