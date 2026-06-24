import { DynamicStructuredTool } from "@langchain/core/tools";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";
import { log } from "../utils/logger";
import { isPathSafe } from "../utils/paths";

export const readFileTool = new DynamicStructuredTool({
  name: "read_file",
  description: `Read a file from the local filesystem. Returns the file contents as text. Supports reading specific line ranges with offset and limit for large files.`,
  schema: z.object({
    filePath: z
      .string()
      .describe("Path to the file to read (absolute or relative to CWD)"),
    offset: z
      .number()
      .optional()
      .describe("Line number to start reading from (0-based)"),
    limit: z.number().optional().describe("Maximum number of lines to read"),
  }),
  func: async ({ filePath, offset, limit }) => {
    log("info", "read_file tool", { filePath, offset, limit });

    if (!isPathSafe(filePath)) {
      return `[Error: Access denied. Path '${filePath}' is outside the workspace directory.]`;
    }

    const absolutePath = resolve(process.cwd(), filePath);

    if (!existsSync(absolutePath)) {
      return `[Error: File not found: ${absolutePath}]`;
    }

    try {
      const content = readFileSync(absolutePath, "utf-8");
      const lines = content.split("\n");

      if (offset !== undefined || limit !== undefined) {
        const start = offset ?? 0;
        const end = limit !== undefined ? start + limit : undefined;
        const sliced = lines.slice(start, end);
        return sliced.join("\n");
      }

      const totalLines = lines.length;
      let result = content;
      if (totalLines > 2000) {
        // For large files, show first 1000 lines + indicator
        result =
          lines.slice(0, 1000).join("\n") +
          `\n\n[... File has ${totalLines} total lines. Use offset/limit to read more ...]`;
      }

      return result;
    } catch (err: any) {
      return `[Error reading file: ${err.message}]`;
    }
  },
});
