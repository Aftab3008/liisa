import { Box, Text } from "ink";
import { useTuiContext } from "../context";
import type { SlashCommand } from "../types";
import { icons } from "../lib/icons";
import { palette } from "../lib/theme";

const ALL_COMMANDS: SlashCommand[] = [
  {
    name: "/providers",
    description: "Switch AI provider or configure API keys",
    action: "toggle-provider-picker",
  },
  {
    name: "/model",
    description: "Switch model  (usage: /model <name>)",
    action: "switch-model",
    args: true,
  },
  {
    name: "/sessions",
    description: "Browse and resume saved sessions",
    action: "toggle-session-picker",
  },
  {
    name: "/clear",
    description: "Clear current session history",
    action: "clear-session",
  },
  { name: "/help", description: "List all available commands", action: "help" },
  { name: "/exit", description: "Quit LIISA", action: "exit" },
  { name: "/quit", description: "Quit LIISA", action: "exit" },
];

export function getFilteredCommands(query: string): SlashCommand[] {
  if (!query) return ALL_COMMANDS;
  const q = query.toLowerCase();
  return ALL_COMMANDS.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q),
  );
}

export function getAllCommands(): SlashCommand[] {
  return ALL_COMMANDS;
}

export function CommandPalette() {
  const { state } = useTuiContext();
  const { filteredCommands, inputValue, commandPaletteIndex } = state;

  if (filteredCommands.length === 0) {
    return (
      <Box
        borderStyle="round"
        borderColor={palette.brand.rose}
        flexDirection="column"
        paddingX={1}
        width="100%"
        backgroundColor={palette.bg.overlay}
      >
        <Text color={palette.brand.rose}>
          {icons.cross}
          {"  "}No commands match "{inputValue}"
        </Text>
      </Box>
    );
  }

  return (
    <Box
      borderStyle="round"
      borderColor={palette.brand.amber}
      flexDirection="column"
      paddingX={1}
      width="100%"
      backgroundColor={palette.bg.overlay}
    >
      <Box
        flexDirection="row"
        justifyContent="space-between"
        paddingX={1}
        backgroundColor={palette.bg.muted}
        marginBottom={0}
      >
        <Text bold color={palette.brand.amber}>
          {icons.command}
          {"  "}COMMANDS
        </Text>
        <Text color={palette.text.ghost} dimColor>
          {icons.arrowUp}
          {icons.arrowDown} navigate{"  "}
          {icons.bullet}
          {"  "}Enter select{"  "}
          {icons.bullet}
          {"  "}Esc cancel
        </Text>
      </Box>

      {filteredCommands.slice(0, 8).map((cmd, i) => {
        const isSelected = i === commandPaletteIndex;
        return (
          <Box
            key={cmd.name}
            paddingY={0}
            paddingX={1}
            backgroundColor={isSelected ? palette.bg.elevated : undefined}
            flexDirection="row"
            alignItems="center"
          >
            <Text color={isSelected ? palette.brand.amber : palette.text.ghost}>
              {isSelected ? `${icons.pointer} ` : "  "}
            </Text>
            <Text
              color={isSelected ? palette.brand.amber : palette.text.secondary}
              bold={isSelected}
            >
              {cmd.name}
            </Text>
            <Text color={palette.text.ghost}>
              {"  "}
              {icons.lineVertical}
              {"  "}
            </Text>
            <Text
              color={isSelected ? palette.brand.amberLight : palette.text.muted}
              dimColor={!isSelected}
            >
              {cmd.description}
            </Text>
            {cmd.args && (
              <Text color={palette.text.subtle} dimColor>
                {"  "}[requires args]
              </Text>
            )}
          </Box>
        );
      })}

      {filteredCommands.length > 8 && (
        <Box paddingX={2}>
          <Text dimColor color={palette.text.subtle}>
            {icons.ellipsis} +{filteredCommands.length - 8} more — type to
            refine
          </Text>
        </Box>
      )}
    </Box>
  );
}

export function handleCommandAction(
  cmd: SlashCommand,
  inputValue: string,
  dispatch: React.Dispatch<any>,
): void {
  switch (cmd.action) {
    case "toggle-provider-picker":
      dispatch({ type: "SHOW_PROVIDER_PICKER" });
      break;
    case "toggle-session-picker":
      dispatch({ type: "SHOW_SESSION_PICKER" });
      break;
    case "clear-session":
      dispatch({ type: "CLEAR_MESSAGES" });
      break;
    case "exit":
      dispatch({ type: "EXIT" });
      break;
    case "help":
      dispatch({
        type: "APPEND_MESSAGE",
        message: {
          id: `help-${Date.now()}`,
          role: "system",
          content: ALL_COMMANDS.map((c) => `${c.name} — ${c.description}`).join(
            "\n",
          ),
          timestamp: Date.now(),
        },
      });
      break;
    case "switch-model":
      if (cmd.args && inputValue.includes(" ")) {
        const modelName = inputValue.slice(inputValue.indexOf(" ") + 1).trim();
        dispatch({ type: "SET_PROVIDER", providerId: "", model: modelName });
      }
      break;
  }
}
