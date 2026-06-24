import { Box, Text } from "ink";
import Spinner from "ink-spinner";
import { icons } from "../lib/icons";
import { palette } from "../lib/theme";
import { MarkdownView } from "./MarkdownView";

interface StreamingMessageProps {
  content: string;
}

export function StreamingMessage({ content }: StreamingMessageProps) {
  return (
    <Box flexDirection="column" marginY={1} width="100%">
      <Box
        flexDirection="row"
        alignItems="center"
        backgroundColor={palette.bg.surface}
        paddingX={1}
        marginBottom={0}
      >
        <Box backgroundColor={palette.brand.amber} paddingX={1} marginRight={1}>
          <Text bold color={palette.bg.base}>
            {icons.lozenge} LIISA
          </Text>
        </Box>
        <Text color={palette.text.ghost}>{icons.lineVertical}</Text>
        <Text color={palette.brand.cyanBright} bold>
          {"  "}
          <Spinner type="dots" />
          {"  "}Streaming...
        </Text>
      </Box>

      <Box
        flexDirection="column"
        paddingLeft={2}
        borderStyle="single"
        borderColor={palette.brand.cyanBright}
        borderLeft={true}
        borderRight={false}
        borderTop={false}
        borderBottom={false}
        paddingY={0}
      >
        <MarkdownView content={content} />
      </Box>
    </Box>
  );
}
