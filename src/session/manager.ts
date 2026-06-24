import { randomUUID } from "node:crypto";
import {
  HumanMessage,
  AIMessage,
  ToolMessage,
  SystemMessage,
  type BaseMessage,
} from "@langchain/core/messages";
import { eq, desc, asc } from "drizzle-orm";
import { getDb, schema } from "../db";
import type { Session, StoredMessage } from "./types";
import { log } from "../utils/logger";
import { setLastSession } from "../config/manager";

const { sessionsTable, messagesTable } = schema;

export function createSession(
  provider: string,
  model: string,
  name?: string,
): Session {
  const db = getDb();
  const id = randomUUID();
  const now = Date.now();
  const sessionName = name || `Session ${new Date().toLocaleString()}`;

  db.insert(sessionsTable)
    .values({
      id,
      name: sessionName,
      provider,
      model,
      createdAt: now,
      updatedAt: now,
    })
    .run();

  setLastSession(id);
  log("info", "Session created", { id, name: sessionName });

  return {
    id,
    name: sessionName,
    provider,
    model,
    createdAt: now,
    updatedAt: now,
  };
}

export function getSession(id: string): Session | null {
  const db = getDb();
  const row = db
    .select()
    .from(sessionsTable)
    .where(eq(sessionsTable.id, id))
    .get();

  if (!row) return null;

  return {
    id: row.id,
    name: row.name,
    provider: row.provider,
    model: row.model,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function listSessions(limit = 20): Session[] {
  const db = getDb();
  const rows = db
    .select()
    .from(sessionsTable)
    .orderBy(desc(sessionsTable.updatedAt))
    .limit(limit)
    .all();

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    provider: row.provider,
    model: row.model,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }));
}

export function updateSession(
  id: string,
  updates: Partial<Pick<Session, "name" | "provider" | "model">>,
): void {
  const db = getDb();
  db.update(sessionsTable)
    .set({ ...updates, updatedAt: Date.now() })
    .where(eq(sessionsTable.id, id))
    .run();
  setLastSession(id);
}

export function deleteSession(id: string): void {
  const db = getDb();
  db.delete(sessionsTable).where(eq(sessionsTable.id, id)).run();
  log("info", "Session deleted", { id });
}

export function addMessage(sessionId: string, message: BaseMessage): void {
  const db = getDb();
  const id = randomUUID();
  const now = Date.now();

  const type = message.getType();
  let role: "human" | "ai" | "tool" | "system";
  let content: string | null = null;
  let toolCalls: string | null = null;
  let toolCallId: string | null = null;

  if (type === "human") {
    role = "human";
    content = (message as HumanMessage).content as string;
  } else if (type === "ai") {
    role = "ai";
    const aiMsg = message as AIMessage;
    content =
      typeof aiMsg.content === "string"
        ? aiMsg.content
        : JSON.stringify(aiMsg.content);
    if (aiMsg.tool_calls && aiMsg.tool_calls.length > 0) {
      toolCalls = JSON.stringify(aiMsg.tool_calls);
    }
  } else if (type === "tool") {
    role = "tool";
    const toolMsg = message as ToolMessage;
    content = toolMsg.content as string;
    toolCallId = toolMsg.tool_call_id;
  } else if (type === "system") {
    role = "system";
    content = (message as SystemMessage).content as string;
  } else {
    role = "human"; // fallback
  }

  db.insert(messagesTable)
    .values({
      id,
      sessionId,
      role,
      content,
      toolCalls,
      toolCallId,
      createdAt: now,
    })
    .run();

  db.update(sessionsTable)
    .set({ updatedAt: now })
    .where(eq(sessionsTable.id, sessionId))
    .run();
}

export function getMessages(sessionId: string): StoredMessage[] {
  const db = getDb();
  const rows = db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.sessionId, sessionId))
    .orderBy(asc(messagesTable.createdAt))
    .all();

  return rows.map((row) => ({
    id: row.id,
    sessionId: row.sessionId,
    role: row.role as StoredMessage["role"],
    content: row.content,
    toolCalls: row.toolCalls,
    toolCallId: row.toolCallId,
    createdAt: row.createdAt,
  }));
}

export function serializeMessages(sessionId: string): BaseMessage[] {
  const stored = getMessages(sessionId);
  const messages: BaseMessage[] = [];

  for (const sm of stored) {
    if (sm.role === "human") {
      messages.push(new HumanMessage(sm.content || ""));
    } else if (sm.role === "ai") {
      const aiFields: { content: string; tool_calls?: any[] } = {
        content: sm.content || "",
      };
      if (sm.toolCalls) {
        aiFields.tool_calls = JSON.parse(sm.toolCalls);
      }
      messages.push(new AIMessage(aiFields as any));
    } else if (sm.role === "tool") {
      messages.push(
        new ToolMessage({
          content: sm.content || "",
          tool_call_id: sm.toolCallId || "",
        }),
      );
    } else if (sm.role === "system") {
      messages.push(new SystemMessage(sm.content || ""));
    }
  }

  return messages;
}

export function deleteMessages(sessionId: string): void {
  const db = getDb();
  db.delete(messagesTable).where(eq(messagesTable.sessionId, sessionId)).run();
  db.update(sessionsTable)
    .set({ updatedAt: Date.now() })
    .where(eq(sessionsTable.id, sessionId))
    .run();
}

export function autoNameSession(sessionId: string, firstMessage: string): void {
  const name =
    firstMessage.slice(0, 50) + (firstMessage.length > 50 ? "..." : "");
  updateSession(sessionId, { name });
}
