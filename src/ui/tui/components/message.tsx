import { Box, Text } from "ink";
import { icons } from "../lib/icons";
import { palette } from "../lib/theme";
import { MarkdownView } from "./MarkdownView";
import { ToolCallMessage } from "./ToolCallMessage";
import type { RenderableMessage } from "../types";

interface MessageProps {
  message: RenderableMessage;
}

export function Message({ message }: MessageProps) {
  if (message.role === "tool") {
    return <ToolCallMessage message={message} />;
  }
  if (message.role === "system") {
    return (
      <Box
        flexDirection="row"
        paddingX={1}
        paddingY={0}
        marginY={0}
        borderStyle="single"
        borderColor={palette.border.subtle}
        borderLeft={true}
        borderRight={false}
        borderTop={false}
        borderBottom={false}
      >
        <Text color={palette.text.subtle} italic>
          {icons.info}
          {"  "}
          {message.content}
        </Text>
      </Box>
    );
  }

  if (message.role === "user") {
    return (
      <Box flexDirection="column" marginY={1} width="100%">
        <Box flexDirection="row" alignItems="center" marginBottom={0}>
          <Box
            backgroundColor={palette.brand.cyan}
            paddingX={1}
            marginRight={1}
          >
            <Text bold color={palette.bg.base}>
              YOU
            </Text>
          </Box>
          <Text color={palette.text.ghost}>
            {icons.pointer}
            {"  "}
          </Text>
          <Text color={palette.text.primary}>{message.content}</Text>
        </Box>
      </Box>
    );
  }
  const timestamp = new Date(message.timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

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
        <Text color={palette.text.subtle}>
          {"  "}Assistant{"  "}
          {icons.bullet}
          {"  "}
          {timestamp}
        </Text>
      </Box>

      <Box
        flexDirection="column"
        paddingLeft={2}
        borderStyle="single"
        borderColor={palette.brand.amber}
        borderLeft={true}
        borderRight={false}
        borderTop={false}
        borderBottom={false}
        paddingY={0}
      >
        <MarkdownView content={message.content} />
      </Box>
    </Box>
  );
}
