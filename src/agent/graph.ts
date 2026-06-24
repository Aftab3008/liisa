import type { AIMessage } from "@langchain/core/messages";
import { SystemMessage } from "@langchain/core/messages";
import { END, START, StateGraph } from "@langchain/langgraph";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { getProviderConfig } from "../config/manager";
import { getProviderFactory } from "../providers/registry";
import { log } from "../utils/logger";
import { AgentState } from "./state";
import { buildSystemPrompt } from "./system-prompt";

let cachedSystemMessage: SystemMessage | null = null;

function getSystemMessage(): SystemMessage {
  if (!cachedSystemMessage) {
    cachedSystemMessage = new SystemMessage(buildSystemPrompt());
  }
  return cachedSystemMessage;
}

export function clearSystemMessageCache(): void {
  cachedSystemMessage = null;
}

export async function createAgentGraph(
  providerId: string,
  model: string,
  tools: any[],
) {
  const factory = getProviderFactory(providerId);
  if (!factory) {
    throw new Error(`Unknown provider: ${providerId}`);
  }

  const config = getProviderConfig(providerId);
  if (!config && factory.requiresApiKey) {
    throw new Error(`No configuration found for provider: ${providerId}`);
  }

  const chatModel = await factory.createModel(config ?? {});
  const modelWithTools = (chatModel as any).bindTools(tools);
  const toolNode = new ToolNode(tools as any);

  async function agentNode(state: typeof AgentState.State) {
    const messages = [getSystemMessage(), ...state.messages];

    log("info", "Agent node invoked", {
      messageCount: state.messages.length,
      lastRole: state.messages[state.messages.length - 1]?.type ?? "none",
    });

    const response = await modelWithTools.invoke(messages);
    return { messages: [response] };
  }

  function shouldContinue(
    state: typeof AgentState.State,
  ): "tools" | typeof END {
    const lastMsg = state.messages[state.messages.length - 1];
    if (!lastMsg) return END;

    if (lastMsg.type === "ai") {
      const aiMsg = lastMsg as AIMessage;
      if (aiMsg.tool_calls && aiMsg.tool_calls.length > 0) {
        log("info", "Routing to tools", { toolCount: aiMsg.tool_calls.length });
        return "tools";
      }
    }

    return END;
  }

  const graph = new StateGraph(AgentState)
    .addNode("agent", agentNode)
    .addNode("tools", toolNode)
    .addEdge(START, "agent")
    .addConditionalEdges("agent", shouldContinue, {
      tools: "tools",
      [END]: END,
    })
    .addEdge("tools", "agent");

  return graph.compile();
}
