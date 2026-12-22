// Refuses the home folder, the library location, the cloud-sync folder prefix,
// and the CourtListener token in staged lines, commit messages, and tracked
// files. Reports the file and line, never the matched text. Built-ins only, so
// the git hooks need nothing but node.
import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync, realpathSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SCISSORS = "# ------------------------ >8 ------------------------";
const DIFF_OPTIONS = ["--no-renames", "--no-ext-diff", "--no-textconv"];
const ESCAPES = {
  a: "\x07",
  b: "\b",
  f: "\f",
  n: "\n",
  r: "\r",
  t: "\t",
  v: "\v",
};

const trimSlashes = (value) => value.replace(/\/+$/, "");

/** The lowercased substrings that no scanned line may hold. */
function flaggedStrings(env, warn) {
  const needles = [["Library", ["Cloud", "Storage"].join("")].join("/")];

  const home = trimSlashes(env.HOME ?? "");
  if (home) needles.push(home);
  else warn("HOME is empty or /; home folder check skipped");

  const library = trimSlashes(env.AUTHORITIES_DIR ?? "");
  if (library) {
    needles.push(library);
    const below =
      home && library.startsWith(`${home}/`)
        ? library.slice(home.length)
        : library;
    for (const segment of below.split("/")) {
      // An ordinary phrase is flagged only as part of a path.
      if (/[\d@ ]/.test(segment)) needles.push(`/${segment}`, `${segment}/`);
    }
  } else {
    warn(
      "AUTHORITIES_DIR is unset; library-path checks skipped. Copy .env into this worktree.",
    );
  }

  if (env.COURTLISTENER_API_TOKEN) needles.push(env.COURTLISTENER_API_TOKEN);
  else warn("COURTLISTENER_API_TOKEN is unset; token check skipped");

  return needles.map((needle) => needle.toLowerCase());
}

/** Undoes git's C quoting of a path in a diff header. */
function unquote(name) {
  if (!name.startsWith('"')) return name;
  return name.slice(1, -1).replace(/\\([0-7]{3}|.)/g, (_, escape) => {
    if (escape.length === 3) return String.fromCharCode(parseInt(escape, 8));
    return ESCAPES[escape] ?? escape;
  });
}

function stagedLines(git) {
  let base = "HEAD";
  try {
    git("rev-parse", "--verify", "HEAD");
  } catch {
    base = git("hash-object", "-t", "tree", "/dev/null").trim();
  }

  const binary = new Set(
    git("diff", "--cached", "--numstat", "-z", ...DIFF_OPTIONS, base)
      .split("\0")
      .filter((record) => record.startsWith("-\t-\t"))
      .map((record) => record.slice(4)),
  );
  const diff = git(
    "-c",
    "core.quotePath=false",
    "diff",
    "--cached",
    "-U0",
    "--text",
    "--no-color",
    ...DIFF_OPTIONS,
    base,
  );

  const lines = [];
  let path = "";
  let inHeader = true;
  let number = 0;
  for (const line of diff.split("\n")) {
    if (line.startsWith("diff --git ")) {
      inHeader = true;
      path = "";
    } else if (line.startsWith("@@")) {
      inHeader = false;
      number = Number(/\+(\d+)/.exec(line)[1]);
    } else if (inHeader) {
      if (line.startsWith("+++ ")) {
        path = unquote(line.slice(4).replace(/\t$/, "")).replace(/^b\//, "");
      }
    } else if (line.startsWith("+")) {
      if (!binary.has(path)) lines.push({ path, number, text: line.slice(1) });
      number += 1;
    }
  }
  return lines;
}

function messageLines(file) {
  const lines = [];
  for (const [index, text] of readFileSync(file, "utf8")
    .split("\n")
    .entries()) {
    if (text.trimEnd() === SCISSORS) break;
    if (!text.startsWith("#")) lines.push({ number: index + 1, text });
  }
  return lines;
}

function trackedLines(git, cwd) {
  const lines = [];
  for (const path of new Set(git("ls-files", "-z").split("\0"))) {
    if (!path) continue;
    let content;
    try {
      if (!lstatSync(join(cwd, path)).isFile()) continue;
      content = readFileSync(join(cwd, path));
    } catch (error) {
      if (error.code === "ENOENT" || error.code === "ENOTDIR") continue;
      throw error;
    }
    if (content.subarray(0, 8000).includes(0)) continue;
    for (const [index, text] of content
      .toString("utf8")
      .split("\n")
      .entries()) {
      lines.push({ path, number: index + 1, text });
    }
  }
  return lines;
}

/** A flagged path must not be echoed either. */
function redact(path, needles) {
  return needles.reduce((shown, needle) => {
    const pattern = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return shown.replace(new RegExp(pattern, "gi"), "[redacted]");
  }, path);
}

export async function run({ argv, env, cwd, stdout, stderr }) {
  const say = (stream, message) => stream.write(`privacy-check: ${message}\n`);
  const git = (...args) =>
    execFileSync("git", args, {
      cwd,
      env,
      encoding: "utf8",
      maxBuffer: Infinity,
      stdio: ["ignore", "pipe", "pipe"],
    });

  const [option, file, ...rest] = argv;
  const staged = option === undefined;
  const message = option === "--message" && file !== undefined && !rest.length;
  const all = option === "--all" && file === undefined;
  if (!staged && !message && !all) {
    say(stderr, "usage: privacy-check.mjs [--message <file> | --all]");
    return 2;
  }

  const needles = flaggedStrings(env, (warning) => say(stderr, warning));
  let lines;
  try {
    if (message) lines = messageLines(resolve(cwd, file));
    else if (all) lines = trackedLines(git, cwd);
    else lines = stagedLines(git);
  } catch {
    // The error text can hold a full path, so it is not printed.
    say(stderr, message ? "cannot read the message file" : "git failed");
    return 2;
  }

  let hits = 0;
  for (const { path, number, text } of lines) {
    const line = text.toLowerCase();
    if (!needles.some((needle) => line.includes(needle))) continue;
    hits += 1;
    const where = message
      ? `commit message line ${number}`
      : `${redact(path, needles)}:${number}`;
    say(stdout, `${where}: flagged text`);
  }
  return hits ? 1 : 0;
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  process.exitCode = await run({
    argv: process.argv.slice(2),
    env: process.env,
    cwd: process.cwd(),
    stdout: process.stdout,
    stderr: process.stderr,
  });
}
