// Every flagged string is built at run time, so this file passes the check.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { run } from "./privacy-check.mjs";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const cloudPrefix = ["Library", ["Cloud", "Storage"].join("")].join("/");
const token = ["synthetic", "token", "value"].join("-");
const temporaryRoots = [];

after(() => {
  for (const root of temporaryRoots)
    rmSync(root, { recursive: true, force: true });
});

function write(repo, path, content) {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), content);
}

function makeRepo() {
  const root = mkdtempSync(join(tmpdir(), "privacy-check-"));
  temporaryRoots.push(root);
  const home = join(root, "home");
  const repo = join(root, "repo");
  mkdirSync(home);
  mkdirSync(repo);
  const library = join(home, "Team Drive", "me@example", "vault7", "law notes");
  const env = {
    PATH: process.env.PATH,
    HOME: home,
    AUTHORITIES_DIR: library,
    COURTLISTENER_API_TOKEN: token,
    GIT_AUTHOR_NAME: "Test",
    GIT_AUTHOR_EMAIL: "test@example.invalid",
    GIT_COMMITTER_NAME: "Test",
    GIT_COMMITTER_EMAIL: "test@example.invalid",
  };
  const git = (...args) =>
    execFileSync("git", args, { cwd: repo, env, stdio: "pipe" });
  git("init", "--quiet", "--initial-branch=main");
  write(repo, "base.txt", "base\n");
  git("add", "base.txt");
  git("commit", "--quiet", "-m", "base");
  return { root, repo, home, library, env, git };
}

async function check(
  { repo, env },
  { argv = [], cwd = repo, ...overrides } = {},
) {
  let stdout = "";
  let stderr = "";
  const code = await run({
    argv,
    env: { ...env, ...overrides },
    cwd,
    stdout: { write: (text) => (stdout += text) },
    stderr: { write: (text) => (stderr += text) },
  });
  return { code, stdout, stderr, output: stdout + stderr };
}

function stage(context, path, content) {
  write(context.repo, path, content);
  context.git("add", "--", path);
}

const flagged = [
  ["the HOME value", ({ home }) => `see ${home}/x`],
  ["the HOME value in a URL", ({ home }) => `https://example.com${home}/x`],
  ["the AUTHORITIES_DIR value", ({ library }) => `dir: ${library}`],
  ["a segment with a space", () => "Team Drive/file"],
  ["a segment with an @", () => "x/me@example"],
  ["a segment with a digit", () => "vault7/file"],
  ["the cloud-sync prefix", () => `~/${cloudPrefix}/x`],
  ["the token value", () => `key=${token}`],
  ["a value in a different case", ({ home }) => home.toUpperCase()],
];

for (const [name, line] of flagged) {
  test(`refuses a staged line holding ${name}`, async () => {
    const context = makeRepo();
    stage(context, "notes.txt", `clean\n${line(context)}\n`);
    const result = await check(context);
    assert.equal(result.code, 1);
    assert.match(result.output, /notes\.txt:2\b/);
    assert.ok(!result.output.includes(line(context)));
  });
}

test("passes clean staged content and a staged deletion", async () => {
  const context = makeRepo();
  stage(context, "notes.txt", "clean\n");
  context.git("rm", "--quiet", "base.txt");
  const result = await check(context);
  assert.equal(result.code, 0);
  assert.equal(result.output, "");
});

test("passes a library segment with no slash next to it", async () => {
  const context = makeRepo();
  stage(context, "notes.txt", "The Team Drive holds law notes and vault7.\n");
  assert.equal((await check(context)).code, 0);
});

test("scans the first commit against the empty tree", async () => {
  const context = makeRepo();
  context.git("checkout", "--quiet", "--orphan", "fresh");
  stage(context, "notes.txt", `${context.home}\n`);
  assert.equal((await check(context)).code, 1);
});

for (const name of ["plain.bin", "café.bin", "two words.bin"]) {
  test(`skips the staged binary file ${name}`, async () => {
    const context = makeRepo();
    stage(context, name, `\0${context.home}\n`);
    assert.equal((await check(context)).code, 0);
  });
}

test("reads a renamed binary file as binary", async () => {
  const context = makeRepo();
  stage(context, "old.bin", `\0${context.home}\n`);
  context.git("commit", "--quiet", "-m", "binary");
  context.git("mv", "old.bin", "new.bin");
  assert.equal((await check(context)).code, 0);
});

test("does not scan the diff file header lines", async () => {
  const context = makeRepo();
  stage(context, "Team Drive/notes.txt", "clean\n");
  assert.equal((await check(context)).code, 0);
  context.git("commit", "--quiet", "-m", "add");
  context.git("rm", "--quiet", "Team Drive/notes.txt");
  assert.equal((await check(context)).code, 0);
});

test("redacts a flagged string in a reported path", async () => {
  const context = makeRepo();
  stage(context, "Team Drive/notes.txt", `${context.home}\n`);
  const result = await check(context);
  assert.equal(result.code, 1);
  assert.match(result.output, /notes\.txt:1\b/);
  assert.ok(!result.output.includes("Team Drive/"));
});

for (const value of [undefined, ""]) {
  test(`warns when AUTHORITIES_DIR is ${value === "" ? "empty" : "unset"}`, async () => {
    const context = makeRepo();
    const overrides = { AUTHORITIES_DIR: value };
    stage(context, "notes.txt", "vault7/file\n");
    const clean = await check(context, overrides);
    assert.equal(clean.code, 0);
    assert.match(clean.stderr, /AUTHORITIES_DIR is unset.*\.env/);
    stage(context, "notes.txt", `${context.home}\n`);
    assert.equal((await check(context, overrides)).code, 1);
    stage(context, "notes.txt", `${cloudPrefix}\n`);
    assert.equal((await check(context, overrides)).code, 1);
  });
}

for (const home of ["", "/"]) {
  test(`skips the home check with a warning when HOME is "${home}"`, async () => {
    const context = makeRepo();
    stage(context, "notes.txt", "a/b\n");
    const result = await check(context, { HOME: home });
    assert.equal(result.code, 0);
    assert.match(result.stderr, /HOME/);
  });
}

test("prints a notice when the token is unset", async () => {
  const context = makeRepo();
  const result = await check(context, { COURTLISTENER_API_TOKEN: undefined });
  assert.equal(result.code, 0);
  assert.match(result.stderr, /token check skipped/);
});

test("--message scans the message but not comments or the scissors tail", async () => {
  const context = makeRepo();
  const message = async (text) => {
    write(context.repo, "message.txt", text);
    return check(context, { argv: ["--message", "message.txt"] });
  };
  const refused = await message(`subject\n\n${context.home}\n`);
  assert.equal(refused.code, 1);
  assert.match(refused.output, /line 3\b/);
  assert.ok(!refused.output.includes(context.home));
  const scissors = "# ------------------------ >8 ------------------------";
  const skipped = `subject\n# ${context.home}\n${scissors}\n${context.home}\n`;
  assert.equal((await message(skipped)).code, 0);
});

test("--all scans tracked files and skips symlinks and missing files", async () => {
  const context = makeRepo();
  const argv = ["--all"];
  write(context.root, "outside/notes.txt", `${context.home}\n`);
  symlinkSync(join(context.root, "outside"), join(context.repo, "dir-link"));
  symlinkSync(
    join(context.root, "outside/notes.txt"),
    join(context.repo, "file-link"),
  );
  write(context.repo, "gone.txt", `${context.home}\n`);
  write(context.repo, "data.bin", `\0${context.home}\n`);
  context.git("add", "dir-link", "file-link", "gone.txt", "data.bin");
  rmSync(join(context.repo, "gone.txt"));
  assert.equal((await check(context, { argv })).code, 0);
  stage(context, "notes.txt", `clean\n${context.home}\n`);
  context.git("commit", "--quiet", "-m", "flagged");
  const result = await check(context, { argv });
  assert.equal(result.code, 1);
  assert.match(result.output, /notes\.txt:2\b/);
});

test("exits 2 outside a repository", async () => {
  const context = makeRepo();
  const result = await check(context, { cwd: context.home });
  assert.equal(result.code, 2);
  assert.ok(!result.output.includes(context.home));
});

test("exits 2 on an unknown option or an unreadable message file", async () => {
  const context = makeRepo();
  assert.equal((await check(context, { argv: ["--nope"] })).code, 2);
  const missing = await check(context, { argv: ["--message", "missing"] });
  assert.equal(missing.code, 2);
  assert.ok(!missing.output.includes(context.repo));
});

function makeHookRepo() {
  const context = makeRepo();
  for (const path of [
    ".githooks/pre-commit",
    ".githooks/pre-merge-commit",
    ".githooks/commit-msg",
    "scripts/privacy-check.mjs",
  ]) {
    mkdirSync(dirname(join(context.repo, path)), { recursive: true });
    copyFileSync(join(projectRoot, path), join(context.repo, path));
  }
  context.enable = () => context.git("config", "core.hooksPath", ".githooks");
  context.attempt = (args, env = context.env) =>
    spawnSync("git", args, { cwd: context.repo, env, encoding: "utf8" });
  return context;
}

function assertRefused(result, location) {
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, location);
  assert.doesNotMatch(result.stderr, /node:internal|Error:/);
}

test("hooks let a clean commit through", () => {
  const context = makeHookRepo();
  context.enable();
  stage(context, "notes.txt", "clean\n");
  const result = context.attempt(["commit", "-m", "clean"]);
  assert.equal(result.status, 0, result.stderr);
});

for (const args of [
  ["commit", "-am", "change"],
  ["commit", "-m", "change", "base.txt"],
]) {
  test(`pre-commit refuses git ${args.join(" ")}`, () => {
    const context = makeHookRepo();
    context.enable();
    write(context.repo, "base.txt", `base\n${context.home}\n`);
    assertRefused(context.attempt(args), /base\.txt:2\b/);
  });
}

function addSideBranch(context, content) {
  context.git("checkout", "--quiet", "-b", "side");
  stage(context, "side.txt", content);
  context.git("commit", "--quiet", "-m", "side");
  context.git("checkout", "--quiet", "main");
  context.enable();
}

test("pre-merge-commit refuses a merge bringing in a flagged line", () => {
  const context = makeHookRepo();
  addSideBranch(context, `${context.home}\n`);
  assertRefused(
    context.attempt(["merge", "--no-ff", "-m", "merge", "side"]),
    /side\.txt:1\b/,
  );
});

test("commit-msg refuses a merge message holding the home folder", () => {
  const context = makeHookRepo();
  addSideBranch(context, "clean\n");
  assertRefused(
    context.attempt(["merge", "--no-ff", "-m", context.home, "side"]),
    /message line 1\b/,
  );
});

test("hooks load .env from the worktree", () => {
  const context = makeHookRepo();
  context.enable();
  const env = { ...context.env };
  delete env.AUTHORITIES_DIR;
  write(context.repo, ".env", `AUTHORITIES_DIR="${context.library}"\n`);
  stage(context, "notes.txt", "vault7/file\n");
  assertRefused(
    context.attempt(["commit", "-m", "change"], env),
    /notes\.txt:1\b/,
  );
});

for (const hook of ["pre-commit", "pre-merge-commit", "commit-msg"]) {
  test(`${hook} fails closed when node is not on PATH`, () => {
    const result = spawnSync(
      "/bin/sh",
      [join(projectRoot, ".githooks", hook)],
      {
        env: { PATH: "/nonexistent" },
        encoding: "utf8",
      },
    );
    assert.equal(result.status, 1);
    assert.match(result.stderr, /node not found; activate mise/);
  });
}
