import { Box, Text } from "ink";
import { icons } from "../lib/icons";
import { palette } from "../lib/theme";
import type { RenderableMessage } from "../types";

interface ToolCallMessageProps {
  message: RenderableMessage;
}

function formatToolCall(name: string, args: any): string {
  if (!args) return name;
  try {
    switch (name) {
      case "bash": {
        const cmd = args.command || args.CommandLine || "";
        return `bash ${icons.triangleRight} ${cmd.length > 60 ? cmd.slice(0, 57) + "..." : cmd}`;
      }
      case "read_file":
      case "read-file": {
        const path = args.path || args.filePath || args.AbsolutePath || "";
        return `read_file ${icons.triangleRight} ${path.length > 60 ? "..." + path.slice(-57) : path}`;
      }
      case "write_file":
      case "write-file": {
        const path = args.path || args.filePath || args.TargetFile || "";
        return `write_file ${icons.triangleRight} ${path.length > 60 ? "..." + path.slice(-57) : path}`;
      }
      case "edit_file":
      case "edit-file": {
        const path = args.path || args.filePath || args.TargetFile || "";
        return `edit_file ${icons.triangleRight} ${path.length > 60 ? "..." + path.slice(-57) : path}`;
      }
      case "grep": {
        const q = args.query || args.Query || "";
        return `grep ${icons.triangleRight} "${q.length > 50 ? q.slice(0, 47) + "..." : q}"`;
      }
      case "glob": {
        const p = args.pattern || args.Includes?.[0] || "";
        return `glob ${icons.triangleRight} "${p}"`;
      }
      case "web_search":
      case "web-search": {
        const q = args.query || "";
        return `web_search ${icons.triangleRight} "${q.length > 50 ? q.slice(0, 47) + "..." : q}"`;
      }
      case "web_fetch":
      case "web-fetch": {
        const u = args.url || args.Url || "";
        return `web_fetch ${icons.triangleRight} ${u.length > 60 ? u.slice(0, 57) + "..." : u}`;
      }
      default:
        return `${name} ${icons.triangleRight} ${JSON.stringify(args).slice(0, 60)}`;
    }
  } catch {
    return name;
  }
}

export function ToolCallMessage({ message }: ToolCallMessageProps) {
  const isRunning = message.toolStatus === "running";
  const isError = message.toolStatus === "error";

  const statusColor = isRunning
    ? palette.brand.gold
    : isError
      ? palette.brand.rose
      : palette.brand.emerald;

  const statusBg = isRunning ? "#78350F" : isError ? "#7F1D1D" : "#064E3B";

  const statusIcon = isRunning
    ? icons.play
    : isError
      ? icons.cross
      : icons.tick;

  const statusLabel = isRunning ? "RUNNING" : isError ? "ERROR" : "DONE";

  const displayContent = message.expanded
    ? message.content
    : message.content.split("\n").slice(0, 4).join("\n") +
      (message.content.split("\n").length > 4
        ? `\n${icons.ellipsis} [${message.content.split("\n").length} lines — truncated]`
        : "");

  return (
    <Box flexDirection="column" marginY={1} width="100%" paddingLeft={1}>
      <Box
        flexDirection="row"
        alignItems="center"
        backgroundColor={statusBg}
        paddingX={1}
      >
        <Text color={statusColor} bold>
          {statusIcon} TOOL
        </Text>
        <Text color={palette.text.ghost}>
          {"  "}
          {icons.lineVertical}
          {"  "}
        </Text>
        <Text color={palette.text.secondary} bold>
          {formatToolCall(message.toolName || "tool", message.toolArgs)}
        </Text>
        <Text color={palette.text.ghost}>
          {"  "}
          {icons.lineVertical}
          {"  "}
        </Text>
        <Box backgroundColor={statusColor} paddingX={1}>
          <Text color={palette.bg.base} bold>
            {statusLabel}
          </Text>
        </Box>
      </Box>

      <Box
        flexDirection="column"
        borderStyle="single"
        borderColor={statusColor}
        paddingX={1}
        backgroundColor={palette.bg.surface}
      >
        {message.toolArgs && (
          <Box marginBottom={0} paddingBottom={0}>
            <Text color={palette.text.subtle} italic>
              args: {JSON.stringify(message.toolArgs).slice(0, 120)}
            </Text>
          </Box>
        )}
        <Text color={palette.text.secondary} dimColor={isRunning}>
          {displayContent}
        </Text>
      </Box>
    </Box>
  );
}

export { formatToolCall };
