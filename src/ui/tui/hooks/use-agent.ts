import { HumanMessage } from "@langchain/core/messages";
import { useCallback } from "react";
import { addMessage } from "../../../session/manager";
import type { TuiAction } from "../types";

interface AgentHookOptions {
  sessionId: string;
  dispatch: React.Dispatch<TuiAction>;
  agentGraphReady: () => Promise<any>;
}

export function useAgent(
  sessionId: string,
  dispatch: React.Dispatch<TuiAction>,
  agentGraphReady: () => Promise<any>,
) {
  const submitMessage = useCallback(
    async (text: string) => {
      if (!text.trim()) return;

      dispatch({ type: "SUBMIT_MESSAGE", text });
      dispatch({ type: "SET_STATUS", status: "thinking" });
      dispatch({ type: "SET_STATUS_TEXT", text: "Thinking..." });

      const humanMsg = new HumanMessage(text);

      try {
        addMessage(sessionId, humanMsg);

        const agentGraph = await agentGraphReady();

        const stream = await agentGraph.stream(
          { messages: [humanMsg] },
          { streamMode: "messages" },
        );

        let finalAssistantContent = "";
        const lastToolArgs = new Map<string, any>();

        for await (const chunk of stream) {
          const [msg, metadata] = Array.isArray(chunk) ? chunk : [chunk, {}];

          if (!msg) continue;

          const msgType = msg.getType?.() ?? msg._getType?.() ?? "";

          if (msgType === "ai") {
            dispatch({ type: "SET_STATUS", status: "streaming" });
            dispatch({ type: "SET_STATUS_TEXT", text: "Streaming..." });

            const content =
              typeof msg.content === "string"
                ? msg.content
                : Array.isArray(msg.content)
                  ? msg.content.map((b: any) => b.text || "").join("")
                  : "";

            if (content) {
              finalAssistantContent = content;
              dispatch({ type: "CLEAR_STREAMING" });
            }

            // Check for tool calls
            if (msg.tool_calls?.length) {
              for (const tc of msg.tool_calls) {
                if (tc.id) lastToolArgs.set(tc.id, tc.args);
                dispatch({ type: "TOOL_START", name: tc.name, args: tc.args });
              }
            }
          }

          if (msgType === "tool") {
            const toolContent =
              typeof msg.content === "string"
                ? msg.content
                : JSON.stringify(msg.content);

            const toolName = msg.name || msg.tool_call_id || "tool";

            dispatch({ type: "TOOL_END", name: toolName, result: toolContent });

            // Save tool result as a message
            const truncated =
              toolContent.length > 500
                ? toolContent.slice(0, 500) +
                  `\n... [${toolContent.length} total chars]`
                : toolContent;

            dispatch({
              type: "APPEND_MESSAGE",
              message: {
                id: `tool-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                role: "tool",
                content: truncated,
                toolName,
                toolStatus: "done",
                toolArgs: msg.tool_call_id
                  ? lastToolArgs.get(msg.tool_call_id)
                  : undefined,
                timestamp: Date.now(),
                expanded: false,
              },
            });

            // Save tool message to DB
            try {
              addMessage(sessionId, msg);
            } catch {}
          }
        }

        // Final assistant message
        if (finalAssistantContent) {
          dispatch({
            type: "APPEND_MESSAGE",
            message: {
              id: `assistant-${Date.now()}`,
              role: "assistant",
              content: finalAssistantContent,
              timestamp: Date.now(),
            },
          });
        }

        dispatch({ type: "SET_STATUS", status: "done" });
        dispatch({ type: "SET_STATUS_TEXT", text: "Ready" });
      } catch (err: any) {
        dispatch({ type: "SET_STATUS", status: "error" });
        dispatch({ type: "SET_STATUS_TEXT", text: "Error" });
        dispatch({
          type: "APPEND_MESSAGE",
          message: {
            id: `error-${Date.now()}`,
            role: "system",
            content: `Error: ${err.message}`,
            timestamp: Date.now(),
          },
        });
      }
    },
    [sessionId, dispatch, agentGraphReady],
  );

  return { submitMessage };
}
