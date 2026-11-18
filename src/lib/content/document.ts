import "server-only";
import mammoth from "mammoth";
import sanitizeHtml from "sanitize-html";
import { downloadFile, exportFile } from "@/lib/drive/client";
import type { ContentItem } from "./types";

/** Converts Word / Google Docs teachings into sanitized reader HTML. */

const ALLOWED = {
  allowedTags: [
    "p", "h1", "h2", "h3", "h4", "h5", "h6", "strong", "b", "em", "i", "u", "s", "sup", "sub",
    "blockquote", "ul", "ol", "li", "br", "hr", "table", "thead", "tbody", "tr", "th", "td", "a", "img", "span",
  ],
  allowedAttributes: { a: ["href"], img: ["src", "alt"], td: ["colspan", "rowspan"], th: ["colspan", "rowspan"] },
  allowedSchemes: ["http", "https", "mailto"],
  allowedSchemesByTag: { img: ["data", "https"] },
  transformTags: { a: sanitizeHtml.simpleTransform("a", { target: "_blank", rel: "noopener noreferrer" }) },
} satisfies sanitizeHtml.IOptions;

export function sanitizeDocumentHtml(html: string): string {
  return sanitizeHtml(html, ALLOWED);
}

export async function renderDocumentHtml(item: ContentItem): Promise<string> {
  if (item.kind === "gdoc") {
    const res = await exportFile(item.id, "text/html");
    const body = (await res.text()).match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? "";
    return sanitizeDocumentHtml(body);
  }
  if (item.kind === "docx") {
    const res = await downloadFile(item.id);
    const buffer = Buffer.from(await res.arrayBuffer());
    const { value } = await mammoth.convertToHtml({ buffer });
    return sanitizeDocumentHtml(value);
  }
  throw new Error(`renderDocumentHtml does not handle ${item.kind}`);
}
