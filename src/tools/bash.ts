import { DynamicStructuredTool } from "@langchain/core/tools";
import { z } from "zod";
import { log } from "../utils/logger";

export const bashTool = new DynamicStructuredTool({
  name: "bash",
  description: `Execute a shell command. Returns stdout + stderr. Commands time out after 120 seconds by default. Use this for running build commands, git operations, file system operations, and other terminal tasks.`,
  schema: z.object({
    command: z.string().describe("The shell command to execute"),
    timeout: z.number().optional().describe("Timeout in seconds (default 120)"),
  }),
  func: async ({ command, timeout = 120 }) => {
    log("info", "bash tool", { command, timeout });

    const cleanCommand = command.replace(/^\$\s*/, "").trim();

    try {
      const { spawnSync } = await import("node:child_process");

      const shellPath =
        process.platform === "win32"
          ? process.env.COMSPEC || "cmd.exe"
          : "/bin/sh";
      const shellArg = process.platform === "win32" ? "/c" : "-c";

      const result = spawnSync(shellPath, [shellArg, cleanCommand], {
        timeout: timeout * 1000,
        encoding: "utf-8",
        maxBuffer: 10 * 1024 * 1024,
        cwd: process.cwd(),
        env: process.env as Record<string, string>,
      });

      let output = "";
      if (result.stdout) output += result.stdout;
      if (result.stderr)
        output += output ? `\n[stderr]\n${result.stderr}` : result.stderr;

      if (result.error) {
        const err = result.error as NodeJS.ErrnoException;
        if (err.code === "ETIMEDOUT") {
          output += `\n[Command timed out after ${timeout}s]`;
        } else {
          output += `\n[Command failed: ${err.message}]`;
        }
      }

      if (!output.trim()) {
        output = `[Command completed with exit code ${result.status}]`;
      } else if (result.status !== 0 && result.status !== null) {
        output += `\n[Exit code: ${result.status}]`;
      }

      return output;
    } catch (err: any) {
      return `[Error executing command: ${err.message}]`;
    }
  },
});
