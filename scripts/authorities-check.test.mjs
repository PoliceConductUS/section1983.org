// Every test reads only the synthetic library under fixtures/authorities and
// passes its own env, so no .env is loaded.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { run } from "./authorities-check.mjs";

const fixtures = fileURLToPath(
  new URL("fixtures/authorities", import.meta.url),
);
const library = join(fixtures, "library");
const cases = join(fixtures, "cases");
const script = fileURLToPath(new URL("authorities-check.mjs", import.meta.url));
const reader = fileURLToPath(new URL("lib/read-source.mjs", import.meta.url));
const sentinel = "SENTINEL-PRIVATE-NOTE";
const temporary = mkdtempSync(join(tmpdir(), "authorities-check-"));

after(() => rmSync(temporary, { recursive: true, force: true }));

function hashFixtures() {
  return readdirSync(fixtures, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => {
      const path = join(entry.parentPath, entry.name);
      const hash = createHash("sha256").update(readFileSync(path));
      return `${path} ${hash.digest("hex")}`;
    })
    .sort();
}

const before = hashFixtures();

async function check(argv, { env, ...options } = {}) {
  let stdout = "";
  let stderr = "";
  const code = await run({
    argv,
    env: env ?? { AUTHORITIES_DIR: library },
    stdout: { write: (text) => (stdout += text) },
    stderr: { write: (text) => (stderr += text) },
    ...options,
  });
  for (const output of [stdout, stderr]) {
    assert.ok(!output.includes(library), "output names the library");
    assert.ok(!output.includes(sentinel), "output holds record notes");
  }
  return { code, stdout, stderr };
}

const lookup = (slug, options) =>
  check(["--fields", slug, "--cases", cases], options);

const values = (slug, citation, docket, uri) =>
  `${slug}\n  citation: ${citation}\n  docketNumber: ${docket}\n  uri: ${uri}\n`;

const found = [
  [
    "verified-match",
    "1 F.4th 1",
    "1:00-cv-00001",
    "https://opinions.example.org/verified-match",
  ],
  [
    "candidate-only",
    "2 F.4th 2",
    "2:00-cv-00002",
    "https://opinions.example.org/candidate-only",
  ],
  [
    "candidate-duplicate",
    "3 F.4th 3",
    "3:00-cv-00003",
    "https://opinions.example.org/verified-copy",
  ],
  ["non-web-source", "1 F.4th 1", "1:00-cv-00001", "non-web"],
  ["personal-storage-source", "1 F.4th 1", "1:00-cv-00001", "personal-storage"],
  ["credentialed-source", "1 F.4th 1", "1:00-cv-00001", "credentialed"],
  [
    "credentialed-userinfo-source",
    "1 F.4th 1",
    "1:00-cv-00001",
    "credentialed",
  ],
  [
    "personal-storage-query-source",
    "1 F.4th 1",
    "1:00-cv-00001",
    "personal-storage",
  ],
];

for (const [slug, citation, docket, uri] of found) {
  test(`prints the fields of ${slug}`, async () => {
    assert.deepEqual(await lookup(slug), {
      code: 0,
      stdout: values(slug, citation, docket, uri),
      stderr: "",
    });
  });
}

for (const [slug, status] of [
  ["absent-source", "missing"],
  ["garbled-source", "unreadable"],
  ["sequence-source", "unreadable"],
  ["no-folder", "not found"],
]) {
  test(`prints status: ${status} for ${slug}`, async () => {
    assert.deepEqual(await lookup(slug), {
      code: 0,
      stdout: `${slug}\n  status: ${status}\n`,
      stderr: "",
    });
  });
}

function caseDirectory(name, content) {
  const directory = join(temporary, name);
  mkdirSync(directory);
  writeFileSync(join(directory, "verified-match.md"), content);
  return directory;
}

test("exits 2 with one stderr line on a configuration error", async () => {
  const fields = ["--fields", "verified-match", "--cases", cases];
  const notALibrary = join(temporary, "empty-library");
  mkdirSync(notALibrary);
  const notADirectory = join(temporary, "library-file");
  writeFileSync(notADirectory, "");
  const garbled = caseDirectory("garbled", "---\ntitle: [\n---\n");
  const unfenced = caseDirectory("unfenced", "title: Synthetic\n");

  for (const [argv, env] of [
    [fields, {}],
    [fields, { AUTHORITIES_DIR: notALibrary }],
    [fields, { AUTHORITIES_DIR: notADirectory }],
    [[]],
    [["--cases", cases]],
    [["--cases", cases, "--fields"]],
    [["--fields", "--cases", cases]],
    [[...fields, "--verbose"]],
    [[...fields, "--fields", "candidate-only"]],
    [["--fields", "no-such-case", "--cases", cases]],
    [["--fields", "../cases/verified-match", "--cases", cases]],
    [["--fields", "verified-match", "--cases", garbled]],
    [["--fields", "verified-match", "--cases", unfenced]],
  ]) {
    const result = await check(argv, { env });
    const label = JSON.stringify(argv);
    assert.equal(result.code, 2, label);
    assert.equal(result.stdout, "", label);
    assert.match(result.stderr, /^authorities-check: [^\n]+\n$/, label);
    assert.ok(!result.stderr.includes(temporary), label);
  }
});

const inline = (code) => [process.execPath, "-e", code];

test("reports a reader that never finishes as unreadable", async () => {
  const result = await lookup("verified-match", {
    readTimeoutMs: 200,
    readerCommand: inline("setInterval(() => {}, 1000)"),
  });
  assert.deepEqual(result, {
    code: 0,
    stdout: "verified-match\n  status: unreadable\n",
    stderr: "",
  });
});

test("adds nothing a reader writes to stderr", async () => {
  const result = await lookup("verified-match", {
    readerCommand: inline(
      `process.stderr.write("${sentinel}"); process.exit(6)`,
    ),
  });
  assert.deepEqual(result, {
    code: 0,
    stdout: "verified-match\n  status: unreadable\n",
    stderr: "",
  });
});

const read = (path) =>
  spawnSync(process.execPath, [reader, path], { encoding: "utf8" });
const record = (slug) =>
  join(library, "verified", "cases", slug, "SOURCE.yaml");

test("read-source emits only the four values", () => {
  const result = read(record("verified-match"));
  assert.equal(result.status, 0);
  assert.deepEqual(JSON.parse(result.stdout), {
    tier: "verified",
    citation: "1 F.4th 1",
    docketNumber: "1:00-cv-00001",
    uri: "https://opinions.example.org/verified-match",
  });
});

test("read-source drops values that are not strings", () => {
  const path = join(temporary, "numbers.yaml");
  writeFileSync(path, "spec:\n  citation: 7\n");
  const result = read(path);
  assert.equal(result.status, 0);
  assert.equal(result.stdout, "{}");
});

test("read-source exits by failure kind and prints nothing", () => {
  for (const [path, status] of [
    [join(temporary, "gone.yaml"), 3],
    [record("garbled-source"), 4],
    [record("sequence-source"), 5],
    [temporary, 6],
  ]) {
    const result = read(path);
    assert.deepEqual(
      [result.status, result.stdout, result.stderr],
      [status, "", ""],
    );
  }
});

test("the command line exits with the lookup's code", () => {
  const command = (argv) =>
    spawnSync(process.execPath, [script, ...argv], {
      encoding: "utf8",
      env: { AUTHORITIES_DIR: library },
    });
  const ok = command(["--fields", "no-folder", "--cases", cases]);
  assert.deepEqual(
    [ok.status, ok.stdout],
    [0, "no-folder\n  status: not found\n"],
  );
  assert.equal(command([]).status, 2);
});

test("leaves the fixture library byte-identical", () => {
  assert.deepEqual(hashFixtures(), before);
});
