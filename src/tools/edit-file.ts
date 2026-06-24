import { DynamicStructuredTool } from "@langchain/core/tools";
import { z } from "zod";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { log } from "../utils/logger";
import { isPathSafe } from "../utils/paths";

export const editFileTool = new DynamicStructuredTool({
  name: "edit_file",
  description: `Perform a text replacement in a file. Finds the oldValue string and replaces it with newValue. 
The oldValue must match exactly including whitespace and indentation. Use replaceAll: true to replace all occurrences.`,
  schema: z.object({
    filePath: z
      .string()
      .describe("Path to the file to edit (absolute or relative to CWD)"),
    oldValue: z.string().describe("The exact text to find and replace"),
    newValue: z.string().describe("The replacement text"),
    replaceAll: z
      .boolean()
      .optional()
      .describe(
        "Replace all occurrences (default: false, replaces first only)",
      ),
  }),
  func: async ({ filePath, oldValue, newValue, replaceAll = false }) => {
    log("info", "edit_file tool", {
      filePath,
      oldLength: oldValue.length,
      replaceAll,
    });

    if (!isPathSafe(filePath)) {
      return `[Error: Access denied. Path '${filePath}' is outside the workspace directory.]`;
    }

    const absolutePath = resolve(process.cwd(), filePath);

    try {
      const content = readFileSync(absolutePath, "utf-8");

      if (!content.includes(oldValue)) {
        return `[Error: Could not find the specified text in ${absolutePath}. The oldValue must match exactly.]`;
      }

      const occurrences = content.split(oldValue).length - 1;
      if (occurrences > 1 && !replaceAll) {
        return `[Error: Found ${occurrences} occurrences of the text. Use replaceAll: true to replace all, or provide more context to make the match unique.]`;
      }

      const newContent = replaceAll
        ? content.replaceAll(oldValue, newValue)
        : content.replace(oldValue, newValue);

      writeFileSync(absolutePath, newContent, "utf-8");

      const replacedCount = replaceAll ? occurrences : 1;
      return `[File edited: ${absolutePath} (${replacedCount} replacement${replacedCount !== 1 ? "s" : ""})]`;
    } catch (err: any) {
      return `[Error editing file: ${err.message}]`;
    }
  },
});
