import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { withTrailingSlash } from "./trailing-slash.mjs";

/**
 * Fail the build when a page links to a missing page, or to a URL that
 * CloudFront would redirect because it lacks a trailing slash.
 * @returns {import("astro").AstroIntegration}
 */
export function checkInternalLinks() {
  return {
    name: "check-internal-links",
    hooks: {
      "astro:build:done": ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const pages = fs
          .readdirSync(root, { recursive: true, encoding: "utf8" })
          .filter((file) => file.endsWith(".html"));
        /** @type {Map<string, string>} */
        const problems = new Map();

        for (const page of pages) {
          const html = fs
            .readFileSync(path.join(root, page), "utf8")
            .replace(/<script\b[\s\S]*?<\/script>/g, "");
          for (const [, href] of html.matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)) {
            if (problems.has(href) || !/^\/(?!\/)/.test(href)) continue;
            if (withTrailingSlash(href) !== href) {
              problems.set(href, `${page}: ${href} needs a trailing slash`);
              continue;
            }
            const pathname = decodeURIComponent(href.split(/[?#]/)[0]);
            const target = pathname.endsWith("/")
              ? `${pathname}index.html`
              : pathname;
            if (!fs.existsSync(path.join(root, target))) {
              problems.set(href, `${page}: ${href} does not exist`);
            }
          }
        }

        if (problems.size > 0) {
          throw new Error(
            `Internal link problems:\n${[...problems.values()].join("\n")}`,
          );
        }
        logger.info(`Checked internal links on ${pages.length} pages.`);
      },
    },
  };
}
