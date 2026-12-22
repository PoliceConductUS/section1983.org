// Read-only lookup of one case's folder in the local authority library. Prints
// three public values, never writes, and never prints the library location.
import { spawn } from "node:child_process";
import { readFileSync, realpathSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import { isPersonalStorage } from "../src/lib/personal-storage.ts";

const USAGE = "usage: authorities-check.mjs --fields <slug> [--cases <dir>]";
const TIERS = ["verified", "candidates"];
const SLUG = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?(?:\n|$)/;
const READER = [
  process.execPath,
  fileURLToPath(new URL("lib/read-source.mjs", import.meta.url)),
];

/** A message that is safe to print: it never holds a path. */
class ConfigurationError extends Error {}

function parseOptions(argv) {
  const options = new Map();
  for (let index = 0; index < argv.length; index += 2) {
    const [name, value] = argv.slice(index, index + 2);
    if (
      (name !== "--fields" && name !== "--cases") ||
      options.has(name) ||
      !value ||
      value.startsWith("--")
    ) {
      throw new ConfigurationError(USAGE);
    }
    options.set(name, value);
  }
  if (!options.has("--fields")) throw new ConfigurationError(USAGE);
  return {
    slug: options.get("--fields"),
    cases: options.get("--cases") ?? "cases",
  };
}

/** "file", "directory", or undefined when there is nothing at the path. */
function kindOf(path) {
  try {
    return statSync(path).isDirectory() ? "directory" : "file";
  } catch (error) {
    if (error.code === "ENOENT" || error.code === "ENOTDIR") return undefined;
    throw error;
  }
}

function checkCaseFile(cases, slug) {
  if (!SLUG.test(slug)) throw new ConfigurationError("not a case slug");
  let content;
  try {
    content = readFileSync(join(cases, `${slug}.md`), "utf8");
  } catch {
    throw new ConfigurationError(`no case file for ${slug}`);
  }
  let data;
  try {
    data = parse(FRONT_MATTER.exec(content)[1], { logLevel: "error" });
  } catch {
    data = undefined;
  }
  if (data === null || typeof data !== "object") {
    throw new ConfigurationError(`cannot parse the case file for ${slug}`);
  }
}

/**
 * Runs the reader in a child process, because a blocked read of a file that is
 * not available offline cannot be cancelled inside Node. Resolves to the
 * record's values, or undefined when it cannot be read in time.
 */
function readRecord([command, ...args], path, timeoutMs) {
  return new Promise((resolve) => {
    const child = spawn(command, [...args, path], {
      stdio: ["ignore", "pipe", "ignore"],
    });
    let output = "";
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      child.stdout.destroy();
      child.unref();
      resolve(undefined);
    }, timeoutMs);
    const finish = (record) => {
      clearTimeout(timer);
      resolve(record);
    };
    child.stdout.setEncoding("utf8");
    child.stdout.on("data", (chunk) => (output += chunk));
    child.on("error", () => finish(undefined));
    child.on("close", (code) => {
      try {
        finish(code === 0 ? JSON.parse(output) : undefined);
      } catch {
        finish(undefined);
      }
    });
  });
}

/** Keeps a multi-line value on its own output line. */
const oneLine = (value) => value?.replace(/\s+/g, " ").trim() || "absent";

/** The URI, or the reason it must not be shown. The first rule wins. */
function maskUri(uri) {
  if (!uri) return "absent";
  const url = URL.canParse(uri) ? new URL(uri) : undefined;
  if (url?.protocol !== "http:" && url?.protocol !== "https:") return "non-web";
  if (isPersonalStorage(uri)) return "personal-storage";
  if (url.username || url.password || url.search) return "credentialed";
  return oneLine(uri);
}

async function report(library, slug, readerCommand, timeoutMs) {
  const folder = TIERS.map((tier) => join(library, tier, "cases", slug)).find(
    (path) => kindOf(path) === "directory",
  );
  if (!folder) return ["status: not found"];
  const source = join(folder, "SOURCE.yaml");
  if (!kindOf(source)) return ["status: missing"];
  const record = await readRecord(readerCommand, source, timeoutMs);
  if (!record) return ["status: unreadable"];
  return [
    `citation: ${oneLine(record.citation)}`,
    `docketNumber: ${oneLine(record.docketNumber)}`,
    `uri: ${maskUri(record.uri)}`,
  ];
}

export async function run({
  argv,
  env,
  stdout,
  stderr,
  readTimeoutMs = 30000,
  readerCommand = READER,
}) {
  try {
    const { slug, cases } = parseOptions(argv);
    const library = env.AUTHORITIES_DIR;
    if (!library) throw new ConfigurationError("AUTHORITIES_DIR is unset");
    if (kindOf(join(library, "verified", "cases")) !== "directory") {
      throw new ConfigurationError("AUTHORITIES_DIR has no verified/cases");
    }
    checkCaseFile(cases, slug);
    const lines = await report(library, slug, readerCommand, readTimeoutMs);
    stdout.write(`${slug}\n${lines.map((line) => `  ${line}\n`).join("")}`);
    return 0;
  } catch (error) {
    // Any other error's text can hold a library path, so it is not printed.
    const message =
      error instanceof ConfigurationError
        ? error.message
        : "cannot read the library";
    stderr.write(`authorities-check: ${message}\n`);
    return 2;
  }
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  process.exit(
    await run({
      argv: process.argv.slice(2),
      env: process.env,
      stdout: process.stdout,
      stderr: process.stderr,
    }),
  );
}
