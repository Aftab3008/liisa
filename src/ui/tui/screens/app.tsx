import { Box, Text, useApp, useInput } from "ink";
import { useCallback, useEffect, useReducer, useRef } from "react";
import { providerLabels } from "../../../config/defaults";
import {
  getFilteredCommands,
  handleCommandAction,
} from "../overlays/command-palette";
import { TuiContext } from "../context";
import { useAgent } from "../hooks/use-agent";
import { MessageList } from "../components/message-list";
import { PromptInput } from "../components/prompt-input";
import { ProviderPicker } from "../overlays/provider-picker";
import { SessionPicker } from "../overlays/session-picker";
import { StatusBar } from "../components/status-bar";
import type { RenderableMessage, TuiAction, TuiState } from "../types";
import { WelcomeScreen } from "./welcome-screen";
import { icons } from "../lib/icons";
import { palette } from "../lib/theme";

interface AppProps {
  sessionId: string;
  providerId: string;
  model: string;
  history: RenderableMessage[];
  agentGraphReady: () => Promise<any>;
}

function createInitialState(props: AppProps): TuiState {
  return {
    status: "idle",
    currentToolName: null,
    currentToolStatus: null,
    currentToolArgs: null,
    messages: props.history,
    inputValue: "",
    showCommandPalette: false,
    filteredCommands: getFilteredCommands(""),
    commandPaletteIndex: 0,
    shouldExit: false,
    sessionId: props.sessionId,
    providerId: props.providerId,
    model: props.model,
    showProviderPicker: false,
    showSessionPicker: false,
    showWelcome: props.history.length === 0,
    statusText: "Ready",
    tokenUsage: null,
    streamingContent: "",
  };
}

function tuiReducer(state: TuiState, action: TuiAction): TuiState {
  switch (action.type) {
    case "SUBMIT_MESSAGE": {
      const msg: RenderableMessage = {
        id: `msg-${Date.now()}`,
        role: "user",
        content: action.text,
        timestamp: Date.now(),
      };
      return {
        ...state,
        messages: [...state.messages, msg],
        inputValue: "",
        showWelcome: false,
        showCommandPalette: false,
      };
    }

    case "SET_STATUS":
      return { ...state, status: action.status };

    case "TOOL_START":
      return {
        ...state,
        status: "executing-tool",
        currentToolName: action.name,
        currentToolStatus: "running",
        currentToolArgs: action.args || null,
        statusText: `Running ${action.name}...`,
      };

    case "TOOL_END":
      return {
        ...state,
        currentToolName: null,
        currentToolStatus: null,
        currentToolArgs: null,
        status: "streaming",
        statusText: "Streaming...",
      };

    case "APPEND_MESSAGE":
      return { ...state, messages: [...state.messages, action.message] };

    case "UPDATE_MESSAGE": {
      const msgs = state.messages.map((m) =>
        m.id === action.id ? { ...m, ...action.updates } : m,
      );
      return { ...state, messages: msgs };
    }

    case "UPDATE_INPUT":
      return { ...state, inputValue: action.value };

    case "SHOW_COMMAND_PALETTE":
      return { ...state, showCommandPalette: true, commandPaletteIndex: 0 };

    case "HIDE_COMMAND_PALETTE":
      return { ...state, showCommandPalette: false };

    case "FILTER_COMMANDS":
      return {
        ...state,
        filteredCommands: getFilteredCommands(action.query),
        commandPaletteIndex: 0,
      };

    case "SET_PALETTE_INDEX":
      return { ...state, commandPaletteIndex: action.index };

    case "SET_PROVIDER":
      return {
        ...state,
        providerId: action.providerId || state.providerId,
        model: action.model || state.model,
        showProviderPicker: false,
      };

    case "SHOW_PROVIDER_PICKER":
      return { ...state, showProviderPicker: true };

    case "HIDE_PROVIDER_PICKER":
      return { ...state, showProviderPicker: false };

    case "SHOW_SESSION_PICKER":
      return { ...state, showSessionPicker: true };

    case "HIDE_SESSION_PICKER":
      return { ...state, showSessionPicker: false };

    case "SET_TOKEN_USAGE":
      return { ...state, tokenUsage: action.usage };

    case "SET_STATUS_TEXT":
      return { ...state, statusText: action.text };

    case "APPEND_STREAM_TOKEN":
      return {
        ...state,
        streamingContent: state.streamingContent + action.token,
      };

    case "CLEAR_STREAMING":
      return { ...state, streamingContent: "" };

    case "LOAD_MESSAGES":
      return { ...state, messages: action.messages };

    case "CLEAR_MESSAGES": {
      const clearMsg: RenderableMessage = {
        id: `clear-${Date.now()}`,
        role: "system",
        content: "Session history cleared.",
        timestamp: Date.now(),
      };
      return { ...state, messages: [clearMsg] };
    }

    case "EXIT":
      return { ...state, shouldExit: true };

    case "HIDE_WELCOME":
      return { ...state, showWelcome: false };

    default:
      return state;
  }
}

export function App(props: AppProps) {
  const [state, dispatch] = useReducer(tuiReducer, props, createInitialState);
  const { exit } = useApp();
  const exitRef = useRef(exit);
  exitRef.current = exit;

  useEffect(() => {
    if (state.shouldExit) {
      exit();
    }
  }, [state.shouldExit, exit]);

  useEffect(() => {
    if (state.showWelcome) return;

    const providerLabel = providerLabels[state.providerId] || state.providerId;
    const sysMsg: RenderableMessage = {
      id: `welcome-${Date.now()}`,
      role: "system",
      content: `LIISA v0.2.0 initialized — ${providerLabel} / ${state.model}  ${icons.bullet}  Type /help for commands.`,
      timestamp: Date.now(),
    };
    dispatch({
      type: "LOAD_MESSAGES",
      messages: [sysMsg, ...state.messages.filter((m) => m.role !== "system")],
    });
  }, [state.showWelcome]);

  const { submitMessage } = useAgent(
    props.sessionId,
    dispatch,
    props.agentGraphReady,
  );

  const handleSubmit = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      if (trimmed.startsWith("/")) {
        const parts = trimmed.split(/\s+/);
        const cmdName = parts[0]!;
        const all = getFilteredCommands("");
        const cmd =
          all.find((c) => c.name === cmdName) ||
          all.find((c) => c.name.startsWith(cmdName));

        if (cmd) {
          handleCommandAction(cmd, trimmed, dispatch);
        } else {
          const errMsg: RenderableMessage = {
            id: `err-${Date.now()}`,
            role: "system",
            content: `Unknown command: ${cmdName}. Type /help for available commands.`,
            timestamp: Date.now(),
          };
          dispatch({ type: "APPEND_MESSAGE", message: errMsg });
        }
        return;
      }

      await submitMessage(trimmed);
    },
    [dispatch, submitMessage],
  );

  useInput(
    (_input, key) => {
      if (key.escape) {
        if (state.showProviderPicker)
          dispatch({ type: "HIDE_PROVIDER_PICKER" });
        else if (state.showSessionPicker)
          dispatch({ type: "HIDE_SESSION_PICKER" });
        else if (state.showCommandPalette)
          dispatch({ type: "HIDE_COMMAND_PALETTE" });
      }
    },
    { isActive: true },
  );

  if (state.showWelcome) {
    return (
      <TuiContext.Provider value={{ state, dispatch }}>
        <WelcomeScreen onStart={() => dispatch({ type: "HIDE_WELCOME" })} />
      </TuiContext.Provider>
    );
  }

  return (
    <TuiContext.Provider value={{ state, dispatch }}>
      <Box flexDirection="column" minHeight={10}>
        {/* Top session header bar */}
        <Box
          flexDirection="row"
          alignItems="center"
          backgroundColor={palette.bg.surface}
          paddingX={1}
          height={1}
          width="100%"
        >
          <Text color={palette.brand.amber} bold>
            {icons.lozenge} LIISA
          </Text>
          <Text color={palette.text.ghost}>
            {"  "}
            {icons.lineVertical}
            {"  "}
          </Text>
          <Text color={palette.text.muted}>
            {providerLabels[state.providerId] || state.providerId}
          </Text>
          <Text color={palette.text.ghost}>
            {"  "}
            {icons.bullet}
            {"  "}
          </Text>
          <Text color={palette.text.subtle}>{state.model}</Text>
        </Box>

        <MessageList />

        {state.showProviderPicker && (
          <ProviderPicker
            onClose={() => dispatch({ type: "HIDE_PROVIDER_PICKER" })}
          />
        )}

        {state.showSessionPicker && (
          <SessionPicker
            onClose={() => dispatch({ type: "HIDE_SESSION_PICKER" })}
          />
        )}

        <PromptInput onSubmit={handleSubmit} />
        <StatusBar />
      </Box>
    </TuiContext.Provider>
  );
}
