import { DynamicStructuredTool } from "@langchain/core/tools";
import { z } from "zod";
import { Glob } from "bun";
import { resolve } from "node:path";
import { log } from "../utils/logger";
import { isPathSafe } from "../utils/paths";

export const globTool = new DynamicStructuredTool({
  name: "glob",
  description: `Find files matching a glob pattern. Supports wildcards (*, **, ?, [abc], {js,ts}). 
Returns a sorted list of matching file paths with modification times.`,
  schema: z.object({
    pattern: z
      .string()
      .describe("Glob pattern, e.g. '**/*.ts' or 'src/**/*.{js,ts}'"),
    path: z
      .string()
      .optional()
      .describe("Directory to search in (default: CWD)"),
  }),
  func: async ({ pattern, path: dirPath }) => {
    log("info", "glob tool", { pattern, path: dirPath });

    const baseDir = dirPath ? resolve(process.cwd(), dirPath) : process.cwd();

    if (!isPathSafe(baseDir)) {
      return `[Error: Access denied. Path '${dirPath}' is outside the workspace directory.]`;
    }

    try {
      const glob = new Glob(pattern);
      const results = Array.from(
        glob.scanSync({ cwd: baseDir, absolute: true }),
      ).filter((file) => isPathSafe(file));

      if (results.length === 0) {
        return `[No files found matching "${pattern}" in ${baseDir}]`;
      }

      if (results.length > 200) {
        return (
          results.slice(0, 200).join("\n") +
          `\n\n[... ${results.length} total matches. Narrow your pattern for fewer results ...]`
        );
      }

      return results.join("\n");
    } catch (err: any) {
      return `[Error searching with glob: ${err.message}]`;
    }
  },
});
