import { Box, Text } from "ink";
import { useTuiContext } from "../context";
import { Message } from "./Message";
import { ThinkingIndicator } from "./thinking-indicator";
import { ToolProgress } from "./tool-progress";
import { StreamingMessage } from "./StreamingMessage";
import { icons } from "../lib/icons";
import { palette } from "../lib/theme";

export function MessageList() {
  const { state } = useTuiContext();

  const isThinking = state.status === "thinking" && state.messages.length > 0;
  const isStreaming = state.status === "streaming";
  const isExecutingTool = state.currentToolName && state.currentToolStatus;

  return (
    <Box flexDirection="column" flexGrow={1} paddingX={1}>
      {state.messages.length === 0 && !isThinking && (
        <Box
          flexDirection="column"
          paddingY={2}
          paddingX={2}
          borderStyle="round"
          borderColor={palette.border.muted}
          marginY={1}
        >
          <Box flexDirection="row" alignItems="center" marginBottom={1}>
            <Box
              backgroundColor={palette.brand.cyan}
              paddingX={1}
              marginRight={1}
            >
              <Text bold color={palette.bg.base}>
                {icons.info} LIISA
              </Text>
            </Box>
            <Text color={palette.text.muted}>Terminal — Session Active</Text>
          </Box>
          <Text color={palette.text.subtle}>
            No messages yet. Ask anything or type{" "}
            <Text color={palette.brand.amber} bold>
              /
            </Text>{" "}
            for commands.
          </Text>
        </Box>
      )}

      {state.messages.map((msg) => (
        <Box key={msg.id} flexDirection="column">
          <Message message={msg} />
        </Box>
      ))}

      {isThinking && <ThinkingIndicator />}

      {isExecutingTool && (
        <ToolProgress
          name={state.currentToolName!}
          status={state.currentToolStatus!}
          args={state.currentToolArgs}
        />
      )}

      {isStreaming && state.streamingContent && (
        <StreamingMessage content={state.streamingContent} />
      )}
    </Box>
  );
}
