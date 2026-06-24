import { DynamicStructuredTool } from "@langchain/core/tools";
import { Glob } from "bun";
import { readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { z } from "zod";
import { log } from "../utils/logger";
import { isPathSafe } from "../utils/paths";

export const grepTool = new DynamicStructuredTool({
  name: "grep",
  description: `Search for a regex pattern across files in a directory. Returns matching lines with file paths and line numbers. 
Use this to find function definitions, imports, TODOs, or any text pattern in the codebase.`,
  schema: z.object({
    pattern: z.string().describe("Regular expression pattern to search for"),
    include: z
      .string()
      .optional()
      .describe(
        "File glob pattern, e.g. '*.ts' or '**/*.{js,ts}' (default: all text files)",
      ),
    path: z
      .string()
      .optional()
      .describe("Directory to search in (default: CWD)"),
  }),
  func: async ({ pattern, include, path: dirPath }) => {
    log("info", "grep tool", { pattern, include, path: dirPath });

    const baseDir = dirPath ? resolve(process.cwd(), dirPath) : process.cwd();

    if (!isPathSafe(baseDir)) {
      return `[Error: Access denied. Path '${dirPath}' is outside the workspace directory.]`;
    }

    try {
      const filePattern = include || "**/*";
      const glob = new Glob(filePattern);

      // Exclude common non-text directories
      const excludeDirs = [
        "node_modules",
        ".git",
        "dist",
        "build",
        "coverage",
        ".next",
        ".cache",
      ];

      const allFiles = Array.from(
        glob.scanSync({ cwd: baseDir, absolute: true }),
      );

      const filteredFiles = allFiles.filter((f) => {
        const rel = relative(baseDir, f);
        return !excludeDirs.some((dir) => rel.includes(dir));
      });

      const regex: RegExp = (() => {
        try {
          // Remove surrounding slashes if present (common user pattern)
          const clean = pattern.replace(/^\/(.+)\/([gimsuy]*)$/, "$1");
          return new RegExp(clean, "gi");
        } catch {
          return new RegExp(
            pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
            "gi",
          );
        }
      })();

      const results: string[] = [];
      let totalMatches = 0;
      const MAX_RESULTS = 100;
      const MAX_PER_FILE = 10;

      for (const file of filteredFiles) {
        if (totalMatches >= MAX_RESULTS) break;

        try {
          const content = readFileSync(file, "utf-8");
          const lines = content.split("\n");
          let fileMatches = 0;

          for (
            let i = 0;
            i < lines.length &&
            fileMatches < MAX_PER_FILE &&
            totalMatches < MAX_RESULTS;
            i++
          ) {
            const line = lines[i];
            if (!line) continue;

            if (regex.test(line)) {
              regex.lastIndex = 0;
              const relPath = relative(baseDir, file);
              const displayLine =
                line.length > 200 ? line.slice(0, 200) + "..." : line;
              results.push(`${relPath}:${i + 1}: ${displayLine}`);
              fileMatches++;
              totalMatches++;
            }
          }
        } catch {
          // Skip binary/unreadable files
        }
      }

      if (results.length === 0) {
        return `[No matches found for "${pattern}"]`;
      }

      let output = results.join("\n");
      if (totalMatches >= MAX_RESULTS) {
        output += `\n\n[... ${totalMatches}+ matches. Narrow your search ...]`;
      }

      return output;
    } catch (err: any) {
      return `[Error searching: ${err.message}]`;
    }
  },
});
