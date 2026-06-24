import type { BaseMessage } from "@langchain/core/messages";

export interface SlashCommand {
  name: string;
  description: string;
  action: string;
  args?: boolean;
}

export interface RenderableMessage {
  id: string;
  role: "user" | "assistant" | "tool" | "system";
  content: string;
  toolName?: string;
  toolStatus?: "running" | "done" | "error";
  toolArgs?: any;
  timestamp: number;
  expanded?: boolean;
}

export interface TuiState {
  status:
    | "idle"
    | "thinking"
    | "streaming"
    | "executing-tool"
    | "done"
    | "error";
  currentToolName: string | null;
  currentToolStatus: "running" | "done" | "error" | null;
  currentToolArgs: any | null;
  messages: RenderableMessage[];
  inputValue: string;
  showCommandPalette: boolean;
  filteredCommands: SlashCommand[];
  commandPaletteIndex: number;
  shouldExit: boolean;
  sessionId: string;
  providerId: string;
  model: string;
  showProviderPicker: boolean;
  showSessionPicker: boolean;
  showWelcome: boolean;
  statusText: string;
  tokenUsage: { input: number; output: number } | null;
  streamingContent: string;
}

export type TuiAction =
  | { type: "SUBMIT_MESSAGE"; text: string }
  | { type: "SET_STATUS"; status: TuiState["status"] }
  | { type: "TOOL_START"; name: string; args?: any }
  | { type: "TOOL_END"; name: string; result: string }
  | { type: "APPEND_MESSAGE"; message: RenderableMessage }
  | { type: "UPDATE_MESSAGE"; id: string; updates: Partial<RenderableMessage> }
  | { type: "UPDATE_INPUT"; value: string }
  | { type: "SHOW_COMMAND_PALETTE" }
  | { type: "HIDE_COMMAND_PALETTE" }
  | { type: "FILTER_COMMANDS"; query: string }
  | { type: "SET_PALETTE_INDEX"; index: number }
  | { type: "SET_PROVIDER"; providerId: string; model: string }
  | { type: "SHOW_PROVIDER_PICKER" }
  | { type: "HIDE_PROVIDER_PICKER" }
  | { type: "SHOW_SESSION_PICKER" }
  | { type: "HIDE_SESSION_PICKER" }
  | { type: "SET_TOKEN_USAGE"; usage: { input: number; output: number } }
  | { type: "SET_STATUS_TEXT"; text: string }
  | { type: "APPEND_STREAM_TOKEN"; token: string }
  | { type: "CLEAR_STREAMING" }
  | { type: "LOAD_MESSAGES"; messages: RenderableMessage[] }
  | { type: "CLEAR_MESSAGES" }
  | { type: "EXIT" }
  | { type: "HIDE_WELCOME" };
