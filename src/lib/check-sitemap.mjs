import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Find sitemap entries with no page, no last-changed date, or a page that
 * tells search engines to leave it out.
 * @param {string} root the built site's folder
 * @returns {{ urlCount: number, problems: string[] }}
 */
export function findSitemapProblems(root) {
  const entries = fs
    .readdirSync(root)
    .filter((file) => /^sitemap-\d+\.xml$/.test(file))
    .flatMap((file) => [
      ...fs
        .readFileSync(path.join(root, file), "utf8")
        .matchAll(/<url>([\s\S]*?)<\/url>/g),
    ])
    .map(([, entry]) => entry);

  const problems = entries.flatMap((entry) => {
    const url = entry.match(/<loc>([^<]+)<\/loc>/)?.[1] ?? "";
    const { pathname } = new URL(url);
    const file = path.join(root, pathname, "index.html");
    if (!fs.existsSync(file)) return [`${pathname} has no page`];
    const found = [];
    if (!/<lastmod>[^<]+<\/lastmod>/.test(entry)) {
      found.push(`${pathname} has no lastmod`);
    }
    const html = fs.readFileSync(file, "utf8");
    if (/<meta name="robots" content="[^"]*noindex/.test(html)) {
      found.push(`${pathname} is noindex`);
    }
    return found;
  });

  return { urlCount: entries.length, problems };
}

/**
 * Fail the build when the sitemap lists a URL it should not. Runs after the
 * sitemap integration.
 * @returns {import("astro").AstroIntegration}
 */
export function checkSitemap() {
  return {
    name: "check-sitemap",
    hooks: {
      "astro:build:done": ({ dir, logger }) => {
        const { urlCount, problems } = findSitemapProblems(fileURLToPath(dir));
        if (urlCount === 0) throw new Error("The sitemap lists no URLs.");
        if (problems.length > 0) {
          throw new Error(`Sitemap problems:\n${problems.join("\n")}`);
        }
        logger.info(`Checked ${urlCount} sitemap URLs.`);
      },
    },
  };
}
