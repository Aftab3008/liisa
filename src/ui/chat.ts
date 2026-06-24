import { render } from "ink";
import { createElement } from "react";
import { App } from "./tui/screens/app";
import { createAgentGraph } from "../agent/graph";
import { getAllTools } from "../tools/registry";
import { getProviderConfig } from "../config/manager";
import {
  createSession,
  getSession,
  serializeMessages,
  autoNameSession,
} from "../session/manager";
import { pickSession } from "./prompts/session-list";
import { getProviderFactory } from "../providers/registry";
import { log } from "../utils/logger";
import type { RenderableMessage } from "./tui/types";

interface ChatOptions {
  providerId: string;
  model?: string;
  resumeSessionId?: string | null;
}

export async function startChat(opts: ChatOptions): Promise<void> {
  let providerId = opts.providerId;
  const factory = getProviderFactory(providerId);
  const config = getProviderConfig(providerId);
  let model = opts.model || config?.defaultModel || factory?.defaultModel || "";
  let sessionId: string;
  let history: RenderableMessage[];

  if (opts.resumeSessionId) {
    const session = getSession(opts.resumeSessionId);
    if (!session) {
      console.log("Session not found.");
      return;
    }
    sessionId = opts.resumeSessionId;
    const msgs = serializeMessages(sessionId);
    history = msgs.map((m) => ({
      id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: (m.getType?.() ?? "system") as "user" | "assistant" | "tool",
      content:
        typeof m.content === "string" ? m.content : JSON.stringify(m.content),
      timestamp: Date.now(),
    }));
    providerId = session.provider;
    model = session.model;
  } else if (opts.resumeSessionId === null) {
    const pickedId = await pickSession("resume");
    if (pickedId) {
      const session = getSession(pickedId);
      if (session) {
        sessionId = pickedId;
        const msgs = serializeMessages(sessionId);
        history = msgs.map((m) => ({
          id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: (m.getType?.() ?? "system") as "user" | "assistant" | "tool",
          content:
            typeof m.content === "string"
              ? m.content
              : JSON.stringify(m.content),
          timestamp: Date.now(),
        }));
        providerId = session.provider;
        model = session.model;
      } else {
        sessionId = createSession(providerId, model).id;
        history = [];
      }
    } else {
      sessionId = createSession(providerId, model).id;
      history = [];
    }
  } else {
    sessionId = createSession(providerId, model).id;
    history = [];
  }

  const tools = getAllTools();

  // Lazy-create agent graph on first message
  let agentGraph: any = null;
  const agentGraphReady = async () => {
    if (!agentGraph) {
      agentGraph = await createAgentGraph(providerId, model, tools);
      log("info", "Agent graph created", { providerId, model });
    }
    return agentGraph;
  };

  const appElement = createElement(App, {
    sessionId,
    providerId,
    model,
    history,
    agentGraphReady,
  });

  const { waitUntilExit } = render(appElement, {
    exitOnCtrlC: true,
    patchConsole: true,
  });

  await waitUntilExit();

  log("info", "TUI session ended", { sessionId });
}
