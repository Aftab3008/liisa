import { Box, Text } from "ink";
import Spinner from "ink-spinner";
import { icons } from "../lib/icons";
import { palette } from "../lib/theme";

interface ToolProgressProps {
  name: string;
  status: "running" | "done" | "error";
  args?: any;
}

export function ToolProgress({ name, status, args }: ToolProgressProps) {
  const isRunning = status === "running";
  const isError = status === "error";

  const color = isRunning
    ? palette.brand.gold
    : isError
      ? palette.brand.rose
      : palette.brand.emerald;

  const bg = isRunning ? "#78350F" : isError ? "#7F1D1D" : "#064E3B";
  const label = isRunning ? "RUNNING" : isError ? "FAILED" : "DONE";

  let toolDisplay = name;
  if (args) {
    try {
      if (name === "bash")
        toolDisplay = `bash ${icons.triangleRight} ${(args.command || "").slice(0, 50)}`;
      else if (name === "read_file")
        toolDisplay = `read ${icons.triangleRight} ${(args.path || args.AbsolutePath || "").slice(-40)}`;
      else if (name === "write_file")
        toolDisplay = `write ${icons.triangleRight} ${(args.path || args.TargetFile || "").slice(-40)}`;
      else if (name === "grep")
        toolDisplay = `grep ${icons.triangleRight} "${(args.query || args.Query || "").slice(0, 40)}"`;
      else if (name === "web_search")
        toolDisplay = `search ${icons.triangleRight} "${(args.query || "").slice(0, 40)}"`;
    } catch {
      /* ignore */
    }
  }

  return (
    <Box
      marginY={0}
      paddingX={1}
      backgroundColor={bg}
      borderStyle="single"
      borderColor={color}
      width="100%"
      flexDirection="row"
      alignItems="center"
    >
      <Box marginRight={1}>
        {isRunning ? (
          <Text color={color}>
            <Spinner type="dots" />
          </Text>
        ) : (
          <Text color={color}>{isError ? icons.cross : icons.tick}</Text>
        )}
      </Box>
      <Box backgroundColor={color} paddingX={1} marginRight={1}>
        <Text color={palette.bg.base} bold>
          {label}
        </Text>
      </Box>
      <Text color={palette.text.secondary}>{toolDisplay}</Text>
    </Box>
  );
}
