import { Box, Text } from "ink";
import { MarkdownText } from "@assistant-ui/react-ink-markdown";

interface MarkdownViewProps {
  content: string;
}

/**
 * MarkdownView — renders markdown content in the terminal using
 * @assistant-ui/react-ink-markdown which leverages markdansi for ANSI output.
 * Falls back to plain text on parse error.
 */
export function MarkdownView({ content }: MarkdownViewProps) {
  if (!content) return null;

  try {
    return (
      <Box flexDirection="column" width="100%">
        <MarkdownText text={content} />
      </Box>
    );
  } catch (error: any) {
    return (
      <Box flexDirection="column">
        <Text color="#EF4444">⚠ Render error: {error?.message}</Text>
        <Text>{content}</Text>
      </Box>
    );
  }
}
