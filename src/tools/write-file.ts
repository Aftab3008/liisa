import { DynamicStructuredTool } from "@langchain/core/tools";
import { z } from "zod";
import { writeFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { log } from "../utils/logger";
import { isPathSafe } from "../utils/paths";

export const writeFileTool = new DynamicStructuredTool({
  name: "write_file",
  description: `Create or overwrite a file with the given content. Parent directories are created automatically. Use this to create new files or update existing ones.`,
  schema: z.object({
    filePath: z
      .string()
      .describe("Path to the file to write (absolute or relative to CWD)"),
    content: z.string().describe("Text content to write to the file"),
  }),
  func: async ({ filePath, content }) => {
    log("info", "write_file tool", { filePath, contentLength: content.length });

    if (!isPathSafe(filePath)) {
      return `[Error: Access denied. Path '${filePath}' is outside the workspace directory.]`;
    }

    const absolutePath = resolve(process.cwd(), filePath);

    try {
      const dir = dirname(absolutePath);
      mkdirSync(dir, { recursive: true });
      writeFileSync(absolutePath, content, "utf-8");

      const lines = content.split("\n").length;
      return `[File written: ${absolutePath} (${lines} lines)]`;
    } catch (err: any) {
      return `[Error writing file: ${err.message}]`;
    }
  },
});
