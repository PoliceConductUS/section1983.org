/**
 * Add the trailing slash CloudFront expects to an internal page link. Leaves
 * external links, files such as /downloads/sample.pdf, and bare fragments
 * unchanged.
 * @param {string} href
 * @returns {string}
 */
export function withTrailingSlash(href) {
  const match = href.match(
    /^((?:https?:\/\/(?:www\.)?section1983\.org)?)(\/[^?#]*)(.*)$/,
  );
  if (!match || href.startsWith("//")) return href;
  const [, origin, pathname, rest] = match;
  const lastSegment = pathname.slice(pathname.lastIndexOf("/") + 1);
  if (lastSegment === "" || lastSegment.includes(".")) return href;
  return `${origin}${pathname}/${rest}`;
}
