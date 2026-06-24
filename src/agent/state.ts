import { Annotation } from "@langchain/langgraph";
import type { BaseMessage } from "@langchain/core/messages";

export const AgentState = Annotation.Root({
  messages: Annotation<BaseMessage[]>({
    reducer: (current, update) => current.concat(update),
    default: () => [],
  }),
  sessionId: Annotation<string>({
    reducer: (_, update) => update,
    default: () => "",
  }),
  provider: Annotation<string>({
    reducer: (_, update) => update,
    default: () => "",
  }),
  model: Annotation<string>({
    reducer: (_, update) => update,
    default: () => "",
  }),
});
