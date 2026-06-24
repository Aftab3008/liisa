/**
 * @deprecated Code blocks are now handled by @assistant-ui/react-ink-markdown
 * via MarkdownView. This shim is kept for backward compatibility only.
 */
import { Box, Text } from "ink";
import { icons } from "../lib/icons";
import { palette } from "../lib/theme";

interface CodeBlockProps {
  code: string;
  language?: string;
}

export function CodeBlock({ code, language }: CodeBlockProps) {
  const lines = code.split("\n");
  const langLabel = language ? language.toUpperCase() : "CODE";

  return (
    <Box flexDirection="column" marginY={1} width="95%">
      <Box
        flexDirection="row"
        backgroundColor={palette.bg.muted}
        paddingX={1}
        justifyContent="space-between"
      >
        <Text color={palette.brand.cyan} bold>
          {icons.command} {langLabel}
        </Text>
        <Text color={palette.text.subtle} dimColor>
          {lines.length} lines
        </Text>
      </Box>

      <Box
        borderStyle="single"
        borderColor={palette.border.muted}
        flexDirection="column"
        paddingX={1}
        backgroundColor={palette.bg.overlay}
      >
        {lines.map((line, i) => (
          <Box key={i} flexDirection="row">
            <Text color={palette.text.ghost}>
              {(i + 1).toString().padStart(3, " ")} {icons.lineVertical}{" "}
            </Text>
            <Text>{line}</Text>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
