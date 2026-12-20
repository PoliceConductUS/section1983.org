import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { withTrailingSlash } from "./trailing-slash.mjs";

const SITE_ORIGIN = /^https?:\/\/(?:www\.)?section1983\.org(?=[/?#]|$)/;
// Links in an inline SVG, such as the process flowchart, use xlink:href.
const LINK = /<a\b[^>]*?\s(?:xlink:)?href="([^"]+)"/g;

/** @param {string} text */
function decode(text) {
  try {
    return decodeURIComponent(text);
  } catch {
    return undefined;
  }
}

/**
 * Find links to a missing page, a missing section of a page, or a URL that
 * CloudFront would redirect because it lacks a trailing slash.
 * @param {string} root the built site's folder
 * @returns {{ pageCount: number, problems: string[] }}
 */
export function findLinkProblems(root) {
  const pages = fs
    .readdirSync(root, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".html"));
  /** @type {Map<string, string>} */
  const problems = new Map();
  /** @type {Map<string, Set<string>>} */
  const idsByFile = new Map();

  /** @param {string} file */
  const idsIn = (file) => {
    const known = idsByFile.get(file);
    if (known) return known;
    const html = fs.readFileSync(path.join(root, file), "utf8");
    const ids = new Set(
      [...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id),
    );
    idsByFile.set(file, ids);
    return ids;
  };

  /**
   * @param {string} page
   * @param {string} href
   * @returns {string | undefined}
   */
  const problemWith = (page, href) => {
    const link = href.replace(SITE_ORIGIN, "") || "/";
    if (!/^(?:\/(?!\/)|[?#])/.test(link)) return undefined;
    if (withTrailingSlash(link) !== link) return "needs a trailing slash";

    const [address, fragment = ""] = link.split("#");
    const pathname = decode(address.split("?")[0]);
    const id = decode(fragment);
    if (pathname === undefined || id === undefined) {
      return "has a malformed % code";
    }

    let target = page;
    if (pathname) {
      target = pathname.endsWith("/") ? `${pathname}index.html` : pathname;
      if (!fs.existsSync(path.join(root, target))) return "does not exist";
    }
    if (id && target.endsWith(".html") && !idsIn(target).has(id)) {
      return "points to a missing section";
    }
    return undefined;
  };

  for (const page of pages) {
    const html = fs
      .readFileSync(path.join(root, page), "utf8")
      .replace(/<script\b[\s\S]*?<\/script>/g, "");
    for (const [, href] of html.matchAll(LINK)) {
      // A bare fragment points into its own page, so check it on every page.
      const key = href.startsWith("#") ? `${page}${href}` : href;
      if (problems.has(key)) continue;
      const problem = problemWith(page, href);
      if (problem) problems.set(key, `${page}: ${href} ${problem}`);
    }
  }

  return { pageCount: pages.length, problems: [...problems.values()] };
}

/**
 * Fail the build when an internal link is broken.
 * @returns {import("astro").AstroIntegration}
 */
export function checkInternalLinks() {
  return {
    name: "check-internal-links",
    hooks: {
      "astro:build:done": ({ dir, logger }) => {
        const { pageCount, problems } = findLinkProblems(fileURLToPath(dir));
        if (pageCount === 0) throw new Error("No built pages to check.");
        if (problems.length > 0) {
          throw new Error(`Internal link problems:\n${problems.join("\n")}`);
        }
        logger.info(`Checked internal links on ${pageCount} pages.`);
      },
    },
  };
}
