import type { APIContext, InferGetStaticPropsType } from "astro";
import { getCollection } from "astro:content";
import sharp from "sharp";

export async function getStaticPaths() {
  const articles = await getCollection("articles", ({ data }) => !data.draft);
  return articles.map((article) => ({
    params: { slug: article.id },
    props: { article },
  }));
}

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function wrapLines(value: string, maxLength: number, maxLines: number) {
  const lines: string[] = [];
  let current = "";

  for (const word of value.trim().split(/\s+/)) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxLength && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }

  if (current) lines.push(current);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  kept[maxLines - 1] = `${kept[maxLines - 1]}…`;
  return kept;
}

type Props = InferGetStaticPropsType<typeof getStaticPaths>;

export async function GET({ props }: APIContext<Props>) {
  const { article } = props;
  // Line lengths leave room for the wider fallback fonts on CI runners.
  const titleLines = wrapLines(article.data.title, 28, 4);
  const descriptionLines = wrapLines(article.data.description, 62, 2);
  const descriptionTop = 250 + titleLines.length * 62;

  const svg = `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1200" y2="630" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#0B1F3A" />
      <stop offset="1" stop-color="#17355F" />
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)" />
  <circle cx="1040" cy="92" r="180" fill="#E7B957" fill-opacity="0.12" />
  <circle cx="180" cy="560" r="220" fill="#E7B957" fill-opacity="0.1" />
  <text x="80" y="110" fill="#E7B957" font-family="Georgia, serif" font-size="38" font-weight="700">section1983.org</text>
  <text x="80" y="150" fill="#F7F1E3" font-family="Arial, sans-serif" font-size="24">Plain-language guide to police accountability in federal court</text>
  ${titleLines
    .map(
      (line, index) =>
        `<text x="80" y="${245 + index * 62}" fill="white" font-family="Georgia, serif" font-size="54" font-weight="700">${escapeXml(line)}</text>`,
    )
    .join("")}
  ${descriptionLines
    .map(
      (line, index) =>
        `<text x="80" y="${descriptionTop + index * 38}" fill="#D7DEE8" font-family="Arial, sans-serif" font-size="27">${escapeXml(line)}</text>`,
    )
    .join("")}
</svg>`;

  const png = await sharp(Buffer.from(svg)).png().toBuffer();

  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png" },
  });
}
