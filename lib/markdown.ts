import { Marked } from "marked";

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Markdown → HTML for admin-written content (course descriptions).
// Raw HTML in the source is shown as text, and only http(s), mailto, relative
// and #anchor links are kept, so the output is safe to inject.
const md = new Marked({
  gfm: true,
  renderer: {
    html: ({ text }) => escapeHtml(text),
    // Ordered lists get an explicit number badge, so styling can show it and
    // lists that continue numbering (e.g. "4.") keep the right number.
    list(token) {
      if (!token.ordered) return false;
      const start = typeof token.start === "number" ? token.start : 1;
      const items = token.items
        .map((item, i) => `<li><span class="ol-n" aria-hidden="true">${start + i}</span><div>${this.parser.parse(item.tokens)}</div></li>`)
        .join("");
      return `<ol${start !== 1 ? ` start="${start}"` : ""}>${items}</ol>`;
    },
  },
  walkTokens(token) {
    if ((token.type === "link" || token.type === "image") && !/^(https?:|mailto:|\/|#)/i.test(token.href)) {
      token.href = "#";
    }
  },
});

export function renderMarkdown(source: string): string {
  return md.parse(source, { async: false });
}
