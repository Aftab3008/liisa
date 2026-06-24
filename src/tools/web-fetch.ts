import { DynamicStructuredTool } from "@langchain/core/tools";
import { z } from "zod";
import { log } from "../utils/logger";

export const webFetchTool = new DynamicStructuredTool({
  name: "web_fetch",
  description: `Fetch the contents of a URL and return the text content as markdown. 
Use this to read documentation, articles, or any web page. Works best with HTML pages.`,
  schema: z.object({
    url: z
      .string()
      .url()
      .describe("The URL to fetch (must start with http:// or https://)"),
  }),
  func: async ({ url }) => {
    log("info", "web_fetch tool", { url });

    // Validate URL scheme
    const parsed = (() => {
      try {
        return new URL(url);
      } catch {
        return null;
      }
    })();

    if (!parsed || !parsed.protocol.startsWith("http")) {
      return `[Error: Invalid URL. Must use http:// or https://]`;
    }

    // Block internal/loopback IPs
    try {
      const hostname = new URL(url).hostname;
      const blocked = ["localhost", "127.0.0.1", "0.0.0.0", "::1", "[::1]"];
      if (blocked.includes(hostname)) {
        return `[Error: Access to localhost/loopback addresses is blocked]`;
      }
    } catch {
      // Invalid URL — already caught above
    }

    try {
      const response = await fetch(url, {
        headers: {
          "User-Agent": "LIISA-CLI/0.1.0",
          Accept: "text/html, application/xhtml+xml, text/plain",
        },
        signal: AbortSignal.timeout(30000),
        redirect: "follow",
      });

      if (!response.ok) {
        return `[Fetch failed: HTTP ${response.status} ${response.statusText}]`;
      }

      const contentType = response.headers.get("content-type") || "";

      if (
        contentType.includes("text/html") ||
        contentType.includes("application/xhtml")
      ) {
        const html = await response.text();
        const text = stripHtml(html);
        const truncated = text.slice(0, 15000);
        if (text.length > 15000) {
          return (
            truncated +
            `\n\n[... Content truncated at 15000 chars. Page is ${text.length} total chars ...]`
          );
        }
        return truncated;
      } else if (contentType.includes("text/")) {
        const text = await response.text();
        return text.slice(0, 15000);
      } else {
        return `[Cannot display content of type: ${contentType}. Content length: ${response.headers.get("content-length") || "unknown"}]`;
      }
    } catch (err: any) {
      return `[Web fetch failed: ${err.message}]`;
    }
  },
});

function stripHtml(html: string): string {
  // Remove script and style elements
  let text = html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, "");

  // Replace common block elements with newlines
  text = text.replace(
    /<\/?(div|p|h[1-6]|li|tr|td|th|article|section|header|footer|nav|main|aside|blockquote|pre|table|ul|ol|dl|figure|figcaption|details|summary|fieldset|form|hr|br)[^>]*>/gi,
    "\n",
  );

  // Remove remaining tags
  text = text.replace(/<[^>]*>/g, "");

  // Decode HTML entities
  text = text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)));

  // Collapse whitespace
  text = text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join("\n");

  return text;
}
