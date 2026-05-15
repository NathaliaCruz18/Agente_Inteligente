import { marked } from "marked";

export function parseMarkdownToHtml(markdown: string): string {
  if (!markdown.trim()) return "";
  return marked.parse(markdown, { async: false }) as string;
}

export function normalizeHtml(html: string): string {
  return html.replace(/\s+/g, " ").trim();
}
