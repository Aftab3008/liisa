import { Box, Text, useInput } from "ink";
import TextInput from "ink-text-input";
import { basename } from "path";
import { useCallback } from "react";
import { providerLabels } from "../../../config/defaults";
import {
  CommandPalette,
  handleCommandAction,
} from "../overlays/command-palette";
import { useTuiContext } from "../context";
import { icons } from "../lib/icons";
import { palette } from "../lib/theme";

interface PromptInputProps {
  onSubmit: (text: string) => void;
}

export function PromptInput({ onSubmit }: PromptInputProps) {
  const { state, dispatch } = useTuiContext();
  const projectName = basename(process.cwd());
  const providerLabel = providerLabels[state.providerId] || state.providerId;

  const isCommandMode = state.showCommandPalette;
  const borderColor = isCommandMode ? palette.brand.amber : palette.brand.cyan;
  const modeColor = isCommandMode ? palette.brand.amber : palette.brand.cyan;

  useInput(
    (input, key) => {
      if (key.escape) {
        if (state.showCommandPalette) {
          dispatch({ type: "HIDE_COMMAND_PALETTE" });
        }
        return;
      }

      if (state.showCommandPalette && state.filteredCommands.length > 0) {
        if (key.downArrow || key.tab) {
          const nextIndex =
            (state.commandPaletteIndex + 1) % state.filteredCommands.length;
          dispatch({ type: "SET_PALETTE_INDEX", index: nextIndex });
        } else if (key.upArrow) {
          const prevIndex =
            (state.commandPaletteIndex - 1 + state.filteredCommands.length) %
            state.filteredCommands.length;
          dispatch({ type: "SET_PALETTE_INDEX", index: prevIndex });
        }
      }
    },
    { isActive: true },
  );

  const handleChange = useCallback(
    (value: string) => {
      dispatch({ type: "UPDATE_INPUT", value });

      if (value.startsWith("/")) {
        dispatch({ type: "SHOW_COMMAND_PALETTE" });
        dispatch({ type: "FILTER_COMMANDS", query: value.slice(1) });
      } else if (state.showCommandPalette) {
        dispatch({ type: "HIDE_COMMAND_PALETTE" });
      }
    },
    [dispatch, state.showCommandPalette],
  );

  const handleSubmit = useCallback(
    (value: string) => {
      const trimmed = value.trim();

      if (state.showCommandPalette && state.filteredCommands.length > 0) {
        const cmd = state.filteredCommands[state.commandPaletteIndex];
        if (cmd) {
          if (cmd.args) {
            dispatch({ type: "UPDATE_INPUT", value: cmd.name + " " });
            dispatch({ type: "HIDE_COMMAND_PALETTE" });
            return;
          } else {
            dispatch({ type: "HIDE_COMMAND_PALETTE" });
            dispatch({ type: "UPDATE_INPUT", value: "" });
            handleCommandAction(cmd, cmd.name, dispatch);
            return;
          }
        }
      }

      if (!trimmed) return;

      if (trimmed.startsWith("/")) {
        dispatch({ type: "HIDE_COMMAND_PALETTE" });
      }

      dispatch({ type: "UPDATE_INPUT", value: "" });
      onSubmit(trimmed);
    },
    [
      dispatch,
      onSubmit,
      state.showCommandPalette,
      state.filteredCommands,
      state.commandPaletteIndex,
    ],
  );

  return (
    <Box flexDirection="column" marginTop={1}>
      {state.showCommandPalette && <CommandPalette />}

      <Box
        borderStyle="round"
        borderColor={borderColor}
        paddingX={1}
        flexDirection="column"
        width="100%"
      >
        <Box
          flexDirection="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Box flexDirection="row" alignItems="center">
            <Box backgroundColor={modeColor} paddingX={1} marginRight={1}>
              <Text bold color={palette.bg.base}>
                {isCommandMode ? icons.command : icons.lozenge}
                {"  "}
                {projectName.toUpperCase()}
              </Text>
            </Box>
            <Text color={modeColor} dimColor>
              {isCommandMode ? "Command Mode" : "Active Prompt"}
            </Text>
          </Box>
          <Text color={palette.text.subtle} dimColor>
            {providerLabel}
            {"  "}
            {icons.bullet}
            {"  "}
            {state.model}
          </Text>
        </Box>

        <Box flexDirection="row" marginTop={1} alignItems="center">
          <Text color={modeColor} bold>
            {icons.pointer}
            {"  "}
          </Text>
          <Box flexGrow={1}>
            <TextInput
              value={state.inputValue}
              onChange={handleChange}
              onSubmit={handleSubmit}
              placeholder={
                isCommandMode
                  ? "Select a slash command..."
                  : "Ask LIISA anything or type '/' for commands..."
              }
            />
          </Box>
          {state.inputValue.length > 0 && (
            <Text color={palette.text.ghost} dimColor>
              {"  "}
              {state.inputValue.length} chars
            </Text>
          )}
        </Box>
      </Box>
    </Box>
  );
}
