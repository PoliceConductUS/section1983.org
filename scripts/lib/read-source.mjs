// Reads one SOURCE.yaml and prints only its tier, citation, docket number, and
// source URI. Prints nothing on any failure; the exit code says which kind.
import { readFileSync } from "node:fs";
import { parse, YAMLError } from "yaml";

const text = (value) => (typeof value === "string" ? value : undefined);

try {
  const record = parse(readFileSync(process.argv[2], "utf8"), {
    logLevel: "error",
  });
  if (record === null || typeof record !== "object" || Array.isArray(record)) {
    process.exitCode = 5;
  } else {
    process.stdout.write(
      JSON.stringify({
        tier: text(record.metadata?.labels?.tier),
        citation: text(record.spec?.citation),
        docketNumber: text(record.spec?.caseRecord?.docket?.docketNumber),
        uri: text(record.spec?.source?.storage?.uri),
      }),
    );
  }
} catch (error) {
  if (error.code === "ENOENT") process.exitCode = 3;
  else process.exitCode = error instanceof YAMLError ? 4 : 6;
}
