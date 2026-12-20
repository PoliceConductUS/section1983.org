import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

import { findLinkProblems } from "../src/lib/check-internal-links.mjs";
import { findSitemapProblems } from "../src/lib/check-sitemap.mjs";

/** Write the files to a temporary site folder and pass it to the check. */
function withSite(files, check) {
  const root = mkdtempSync(path.join(tmpdir(), "build-checks-"));
  try {
    for (const [name, text] of Object.entries(files)) {
      const file = path.join(root, name);
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, text);
    }
    return check(root);
  } finally {
    rmSync(root, { recursive: true });
  }
}

const linkProblems = (link) =>
  withSite(
    {
      "index.html": link,
      "venue/index.html": '<h2 id="filing">Filing</h2>',
      "downloads/sample.pdf": "",
    },
    findLinkProblems,
  ).problems;

test("working links pass", () => {
  for (const href of [
    "/",
    "/venue/",
    "/venue/?a=1#filing",
    "/downloads/sample.pdf",
    "https://section1983.org",
    "https://www.section1983.org/venue/#filing",
    "https://example.com/missing",
    "//example.com/missing",
    "mailto:a@example.com",
  ]) {
    assert.deepEqual(linkProblems(`<a href="${href}">x</a>`), [], href);
  }
  assert.deepEqual(linkProblems('<p id="top"><a href="#top">x</a></p>'), []);
  assert.deepEqual(linkProblems(`<script>'<a href="/gone/">'</script>`), []);
});

test("broken links are reported with the page that holds them", () => {
  for (const [href, problem] of [
    ["/gone/", "does not exist"],
    ["/downloads/gone.pdf", "does not exist"],
    ["https://www.section1983.org/gone/", "does not exist"],
    ["/venue", "needs a trailing slash"],
    ["http://section1983.org/venue", "needs a trailing slash"],
    ["/venue/#gone", "points to a missing section"],
    ["#gone", "points to a missing section"],
    ["/bad%zz/", "has a malformed % code"],
  ]) {
    assert.deepEqual(linkProblems(`<a class="b" href="${href}">x</a>`), [
      `index.html: ${href} ${problem}`,
    ]);
  }
});

test("links inside a diagram are checked", () => {
  assert.deepEqual(linkProblems('<svg><a xlink:href="/venue">x</a></svg>'), [
    "index.html: /venue needs a trailing slash",
  ]);
});

const sitemapProblems = (entry, html = "") =>
  withSite(
    {
      "sitemap-0.xml": `<urlset><url>${entry}</url></urlset>`,
      "venue/index.html": html,
    },
    findSitemapProblems,
  ).problems;

const LOC = "<loc>https://www.section1983.org/venue/</loc>";
const LASTMOD = "<lastmod>2026-01-01T00:00:00.000Z</lastmod>";

test("sitemap entries need a page, a date, and permission to be indexed", () => {
  assert.deepEqual(sitemapProblems(LOC + LASTMOD), []);
  assert.deepEqual(sitemapProblems(LOC), ["/venue/ has no lastmod"]);
  assert.deepEqual(
    sitemapProblems(
      LOC + LASTMOD,
      '<meta name="robots" content="noindex,follow">',
    ),
    ["/venue/ is noindex"],
  );
  assert.deepEqual(sitemapProblems(LOC.replace("venue", "gone") + LASTMOD), [
    "/gone/ has no page",
  ]);
});
