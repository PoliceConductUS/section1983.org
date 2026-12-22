export type CourtTableLevel =
  | "supreme-court"
  | "circuit"
  | "district"
  | "state-high"
  | "state-intermediate";

export interface CourtInfo {
  level: CourtTableLevel;
  shortName: string;
  circuit?: string;
  published?: "always" | "unless-marked";
}

function circuit(shortName: string, name: string): CourtInfo {
  return { level: "circuit", shortName, circuit: name };
}

function district(shortName: string, circuitName: string): CourtInfo {
  return { level: "district", shortName, circuit: circuitName };
}

function texasAppeals(shortName: string): CourtInfo {
  return {
    level: "state-intermediate",
    shortName,
    published: "unless-marked",
  };
}

export const COURTS: Record<string, CourtInfo> = {
  "U.S. Supreme Court": {
    level: "supreme-court",
    shortName: "U.S.",
    circuit: "supreme-court",
  },
  "United States Court of Appeals for the First Circuit": circuit(
    "1st Cir.",
    "first",
  ),
  "United States Court of Appeals for the Second Circuit": circuit(
    "2d Cir.",
    "second",
  ),
  "United States Court of Appeals for the Third Circuit": circuit(
    "3d Cir.",
    "third",
  ),
  "United States Court of Appeals for the Fourth Circuit": circuit(
    "4th Cir.",
    "fourth",
  ),
  "United States Court of Appeals for the Fifth Circuit": circuit(
    "5th Cir.",
    "fifth",
  ),
  "United States Court of Appeals for the Sixth Circuit": circuit(
    "6th Cir.",
    "sixth",
  ),
  "United States Court of Appeals for the Seventh Circuit": circuit(
    "7th Cir.",
    "seventh",
  ),
  "United States Court of Appeals for the Eighth Circuit": circuit(
    "8th Cir.",
    "eighth",
  ),
  "United States Court of Appeals for the Ninth Circuit": circuit(
    "9th Cir.",
    "ninth",
  ),
  "United States Court of Appeals for the Tenth Circuit": circuit(
    "10th Cir.",
    "tenth",
  ),
  "United States Court of Appeals for the Eleventh Circuit": circuit(
    "11th Cir.",
    "eleventh",
  ),
  "United States District Court for the Northern District of Texas": district(
    "N.D. Tex.",
    "fifth",
  ),
  "United States District Court for the Western District of Texas": district(
    "W.D. Tex.",
    "fifth",
  ),
  "United States District Court for the Southern District of Texas": district(
    "S.D. Tex.",
    "fifth",
  ),
  "United States District Court for the Eastern District of Texas": district(
    "E.D. Tex.",
    "fifth",
  ),
  "United States District Court for the Southern District of New York":
    district("S.D.N.Y.", "second"),
  "United States District Court for the Eastern District of Louisiana":
    district("E.D. La.", "fifth"),
  "United States District Court for the District of South Carolina": district(
    "D.S.C.",
    "fourth",
  ),
  "United States District Court for the District of Maryland": district(
    "D. Md.",
    "fourth",
  ),
  "Texas Court of Criminal Appeals": {
    level: "state-high",
    shortName: "Tex. Crim. App.",
  },
  "Supreme Court of Texas": {
    level: "state-high",
    shortName: "Tex.",
    published: "always",
  },
  "Texas Court of Appeals": texasAppeals("Tex. App."),
  "Texas Court of Appeals, First District, Houston": texasAppeals(
    "Tex. App. (Houston [1st Dist.])",
  ),
  "Texas Court of Appeals, Thirteenth District (Corpus Christi–Edinburg)":
    texasAppeals("Tex. App. (Corpus Christi–Edinburg)"),
  "Texas Court of Appeals, Fourteenth District, Houston": texasAppeals(
    "Tex. App. (Houston [14th Dist.])",
  ),
};

export function courtInfo(court: string): CourtInfo | undefined {
  return Object.hasOwn(COURTS, court) ? COURTS[court] : undefined;
}
