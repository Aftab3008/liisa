import { DynamicStructuredTool } from "@langchain/core/tools";
import { z } from "zod";
import { log } from "../utils/logger";

export const webSearchTool = new DynamicStructuredTool({
  name: "web_search",
  description: `Search the web using DuckDuckGo. Returns search results with titles, snippets, and URLs. 
Use this to find current information, documentation, or answer questions about recent events.`,
  schema: z.object({
    query: z
      .string()
      .describe("The search query. Be specific for better results."),
    maxResults: z
      .number()
      .optional()
      .describe("Maximum number of results (default 5, max 10)"),
  }),
  func: async ({ query, maxResults = 5 }) => {
    log("info", "web_search tool", { query, maxResults });

    try {
      const num = Math.min(maxResults, 10);
      const url = `https://lite.duckduckgo.com/lite/?q=${encodeURIComponent(query)}`;

      const response = await fetch(url, {
        headers: {
          "User-Agent": "LIISA-CLI/0.1.0",
          Accept: "text/html",
        },
        signal: AbortSignal.timeout(15000),
      });

      if (!response.ok) {
        return `[Search failed: HTTP ${response.status}]`;
      }

      const html = await response.text();

      // Parse DuckDuckGo Lite results
      const results: { title: string; snippet: string; url: string }[] = [];

      // Extract result blocks: each result has a link with class "result-link" and a snippet with class "result-snippet"
      const resultSnippetRegex =
        /<a[^>]*rel="nofollow"[^>]*href="([^"]*)"[^>]*class="[^"]*result-link[^"]*"[^>]*>(.*?)<\/a>\s*<span[^>]*class="[^"]*link-text[^"]*"[^>]*>(.*?)<\/span>/gs;

      let match;
      while (
        (match = resultSnippetRegex.exec(html)) !== null &&
        results.length < num
      ) {
        const url = match[1] || "";
        const title = match[2]?.replace(/<[^>]*>/g, "").trim() || "";
        const linkText = match[3]?.trim() || "";

        // Find the snippet that follows this result
        const snippetRegex =
          /<td[^>]*class="[^"]*result-snippet[^"]*"[^>]*>(.*?)<\/td>/s;
        const remainingHtml = html.slice(match.index + match[0].length);
        const snippetMatch = snippetRegex.exec(remainingHtml);
        const snippet = snippetMatch?.[1]?.replace(/<[^>]*>/g, "").trim() || "";

        if (title || url) {
          results.push({ title, snippet: snippet || linkText, url });
        }
      }

      if (results.length === 0) {
        return `[No search results found for "${query}"]`;
      }

      return results
        .map((r, i) => `${i + 1}. **${r.title}**\n   ${r.snippet}\n   ${r.url}`)
        .join("\n\n");
    } catch (err: any) {
      return `[Web search failed: ${err.message}]`;
    }
  },
});
