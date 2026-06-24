export interface Session {
  id: string;
  name: string;
  provider: string;
  model: string;
  createdAt: number;
  updatedAt: number;
}

export interface StoredMessage {
  id: string;
  sessionId: string;
  role: "human" | "ai" | "tool" | "system";
  content: string | null;
  toolCalls: string | null;
  toolCallId: string | null;
  createdAt: number;
}
