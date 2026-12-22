import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { parse } from "yaml";

import { courtInfo } from "../src/lib/courts.ts";
import { isPersonalStorage } from "../src/lib/personal-storage.ts";

const casesDir = new URL("../cases/", import.meta.url);

function frontMatter(file) {
  const source = readFileSync(new URL(file, casesDir), "utf8");
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  assert.ok(match, `${file} has no front matter`);
  return parse(match[1]);
}

test("every court in cases/ is in the court table", () => {
  let found = 0;
  for (const file of readdirSync(casesDir)) {
    if (!file.endsWith(".md")) continue;
    const data = frontMatter(file);
    const courts = data.decisions?.map((d) => d.court) ?? [data.court];
    for (const court of courts) {
      if (court === undefined) continue;
      found += 1;
      assert.ok(courtInfo(court), `${file}: unknown court "${court}"`);
    }
  }
  assert.ok(found > 0);
});

test("court table levels", () => {
  assert.equal(courtInfo("U.S. Supreme Court").level, "supreme-court");
  assert.deepEqual(
    courtInfo(
      "United States District Court for the Northern District of Texas",
    ),
    { level: "district", shortName: "N.D. Tex.", circuit: "fifth" },
  );
  assert.equal(courtInfo("Supreme Court of Texas").published, "always");
  for (const court of [
    "Texas Court of Appeals",
    "Texas Court of Appeals, First District, Houston",
    "Texas Court of Appeals, Fourteenth District, Houston",
    "Texas Court of Appeals, Thirteenth District (Corpus Christi–Edinburg)",
  ]) {
    assert.equal(courtInfo(court).level, "state-intermediate", court);
    assert.equal(courtInfo(court).published, "unless-marked", court);
  }
  assert.equal(courtInfo("Court of Nowhere"), undefined);
  assert.equal(courtInfo("toString"), undefined);
});

test("personal-storage hosts", () => {
  for (const url of [
    "https://drive.google.com/x",
    "https://www.dropbox.com/s/x",
    "https://foo.sharepoint.com/x",
  ]) {
    assert.equal(isPersonalStorage(url), true, url);
  }
  for (const url of [
    "https://www.google.com/x",
    "https://www.courtlistener.com/opinion/1/x/",
    "https://notdropbox.com/x",
  ]) {
    assert.equal(isPersonalStorage(url), false, url);
  }
});
