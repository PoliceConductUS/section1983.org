// Checks every CourtListener link in the site content through the CourtListener
// API. CourtListener refuses automated page requests (HTTP 403), so lychee
// skips these links (see lychee.toml) and this script checks them instead.
//
// A citation link (/c/<reporter>/<volume>/<page>/) passes when the citation
// matches exactly one opinion. A link that matches several opinions opens a
// choice page, so it fails: point it at the opinion (/opinion/<id>/<slug>/).
// An /opinion/ or /docket/ link passes when that record exists.
//
// Needs COURTLISTENER_API_TOKEN (a CourtListener account token).

import { readFileSync, readdirSync } from "node:fs";

const API = "https://www.courtlistener.com/api/rest/v4";
const DIRS = [
  "articles",
  "cases",
  "terms-and-concepts-content",
  "process",
  "src",
];
const LINK = /https:\/\/www\.courtlistener\.com\/[^\s)>"'`]*/g;

const token = process.env.COURTLISTENER_API_TOKEN;
if (!token) {
  console.error(
    "COURTLISTENER_API_TOKEN is not set. Set it to a CourtListener API token.",
  );
  process.exit(1);
}

const api = (path, init = {}) =>
  fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Token ${token}` },
  });

// Map each link to the files that hold it.
const links = new Map();
for (const dir of DIRS) {
  for (const file of readdirSync(dir, { recursive: true })) {
    if (!/\.(md|astro)$/.test(file)) continue;
    const path = `${dir}/${file}`;
    for (const url of readFileSync(path, "utf8").match(LINK) ?? []) {
      if (url === "https://www.courtlistener.com/") continue;
      if (!links.has(url)) links.set(url, new Set());
      links.get(url).add(path);
    }
  }
}

const failures = [];
const fail = (url, reason) =>
  failures.push(`${reason}: ${url}\n  in ${[...links.get(url)].join(", ")}`);

// Citation links: send them all to the citation lookup in one request.
const citations = new Map();
for (const url of links.keys()) {
  const match = url.match(
    /^https:\/\/www\.courtlistener\.com\/c\/([^/]+)\/(\d+)\/(\d+)\/?$/,
  );
  if (match)
    citations.set(
      `${match[2]} ${decodeURIComponent(match[1])} ${match[3]}`,
      url,
    );
}
if (citations.size > 0) {
  const response = await api("/citation-lookup/", {
    method: "POST",
    body: new URLSearchParams({ text: [...citations.keys()].join("; ") }),
  });
  if (!response.ok)
    throw new Error(`Citation lookup failed with HTTP ${response.status}.`);
  const found = new Map();
  for (const result of await response.json())
    found.set(result.citation, result);
  for (const [citation, url] of citations) {
    const result = found.get(citation);
    if (!result) fail(url, "Citation not recognized");
    else if (result.status === 404) fail(url, "No opinion has this citation");
    else if (result.status === 300)
      fail(
        url,
        `Citation matches ${result.clusters.length} opinions; link to one /opinion/ page`,
      );
    else if (result.status !== 200)
      fail(url, `Citation lookup returned ${result.status}`);
  }
}

// Opinion and docket links: check that each record exists.
for (const url of links.keys()) {
  const match = url.match(
    /^https:\/\/www\.courtlistener\.com\/(opinion|docket)\/(\d+)\//,
  );
  if (!match) {
    if (!/\/c\//.test(url)) fail(url, "Unrecognized CourtListener link");
    continue;
  }
  const endpoint = match[1] === "opinion" ? "clusters" : "dockets";
  const response = await api(`/${endpoint}/${match[2]}/?fields=id`);
  if (response.status === 404) fail(url, `No such ${match[1]}`);
  else if (!response.ok)
    throw new Error(
      `CourtListener returned HTTP ${response.status} for ${url}.`,
    );
}

if (failures.length > 0) {
  console.error(
    `${failures.length} CourtListener link(s) failed:\n${failures.join("\n")}`,
  );
  process.exit(1);
}
console.log(`${links.size} CourtListener links checked.`);
