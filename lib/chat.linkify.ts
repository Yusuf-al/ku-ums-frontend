export type TextPart = { type: "text"; value: string } | { type: "link"; value: string; href: string };

// http(s)://… or www.… (bare domains are intentionally NOT linkified: too many false positives)
const URL_RE = /\b(?:https?:\/\/|www\.)[^\s<>"'`]+/gi;
const TRAILING = /[.,;:!?'"\]}>]+$/;

/** Safe href or null. Only http/https, no credentials, valid host. */
export function toSafeHref(raw: string): string | null {
  try {
    const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (url.username || url.password) return null; // blocks https://trusted.com@evil.com tricks
    if (!url.hostname.includes(".")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

/** Splits text into plain and link parts; never builds HTML (React escapes everything). */
export function linkify(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let last = 0;

  for (const match of text.matchAll(URL_RE)) {
    let value = match[0];
    const start = match.index ?? 0;

    // Trim trailing punctuation, and a ")" only when it is unbalanced.
    for (;;) {
      const before = value;
      value = value.replace(TRAILING, "");
      if (value.endsWith(")") && (value.match(/\)/g)?.length ?? 0) > (value.match(/\(/g)?.length ?? 0)) {
        value = value.slice(0, -1);
      }
      if (value === before) break;
    }

    const href = toSafeHref(value);
    if (!href) continue;

    if (start > last) parts.push({ type: "text", value: text.slice(last, start) });
    parts.push({ type: "link", value, href });
    last = start + value.length;
  }

  if (last < text.length) parts.push({ type: "text", value: text.slice(last) });
  return parts;
}
