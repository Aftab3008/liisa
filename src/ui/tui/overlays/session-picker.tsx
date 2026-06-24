import { Box, Text, useInput } from "ink";
import { useState } from "react";
import { providerLabels } from "../../../config/defaults";
import {
  getSession,
  listSessions,
  serializeMessages,
} from "../../../session/manager";
import { useTuiContext } from "../context";
import type { RenderableMessage } from "../types";
import { icons } from "../lib/icons";
import { palette } from "../lib/theme";

interface SessionPickerProps {
  onClose: () => void;
}

function relativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return "just now";
}

export function SessionPicker({ onClose }: SessionPickerProps) {
  const { state, dispatch } = useTuiContext();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const sessions = listSessions(20);

  const items = [
    ...sessions.map((s) => ({
      id: s.id,
      label: s.name,
      detail: `${providerLabels[s.provider] || s.provider}`,
      time: relativeTime(s.updatedAt),
      isNew: false,
    })),
    {
      id: "__new__",
      label: "Start a new session",
      detail: "Fresh conversation",
      time: "",
      isNew: true,
    },
  ];

  useInput(
    (_input, key) => {
      if (key.upArrow) {
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : items.length - 1));
      } else if (key.downArrow) {
        setSelectedIndex((prev) => (prev < items.length - 1 ? prev + 1 : 0));
      } else if (key.return) {
        const selected = items[selectedIndex];
        if (!selected) return;

        if (selected.id === "__new__") {
          onClose();
          return;
        }

        const session = getSession(selected.id);
        if (session) {
          const messages = serializeMessages(selected.id);
          const rendered: RenderableMessage[] = messages.map((m: any) => {
            const type = (m.getType?.() ?? m._getType?.() ?? "") as string;
            const content =
              typeof m.content === "string"
                ? m.content
                : JSON.stringify(m.content);
            return {
              id: m.id || `msg-${Date.now()}`,
              role:
                type === "human"
                  ? "user"
                  : type === "ai"
                    ? "assistant"
                    : "tool",
              content,
              timestamp: Date.now(),
            };
          });

          dispatch({
            type: "SET_PROVIDER",
            providerId: session.provider,
            model: session.model,
          });
          dispatch({ type: "LOAD_MESSAGES", messages: rendered });
        }
        onClose();
      }
    },
    { isActive: true },
  );

  return (
    <Box
      borderStyle="round"
      borderColor={palette.brand.cyan}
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
        <Text bold color={palette.brand.cyan}>
          {icons.session}
          {"  "}SAVED SESSIONS ({sessions.length})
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

      {items.map((item, i) => {
        const isSelected = i === selectedIndex;
        return (
          <Box
            key={item.id}
            paddingY={0}
            paddingX={1}
            backgroundColor={isSelected ? palette.bg.elevated : undefined}
            flexDirection="row"
            alignItems="center"
          >
            <Text color={isSelected ? palette.brand.cyan : palette.text.ghost}>
              {isSelected ? `${icons.pointer} ` : "  "}
            </Text>

            {item.isNew ? (
              <Text color={palette.brand.emerald} bold={isSelected}>
                {icons.arrowRight}
                {"  "}
                {item.label}
              </Text>
            ) : (
              <>
                <Text
                  color={
                    isSelected ? palette.brand.cyan : palette.text.secondary
                  }
                  bold={isSelected}
                >
                  {item.label.slice(0, 45)}
                  {item.label.length > 45 ? icons.ellipsis : ""}
                </Text>
                <Text color={palette.text.ghost}>
                  {"  "}
                  {icons.lineVertical}
                  {"  "}
                </Text>
                <Box
                  backgroundColor={
                    isSelected ? palette.brand.cyan : palette.bg.muted
                  }
                  paddingX={1}
                  marginRight={1}
                >
                  <Text
                    color={isSelected ? palette.bg.base : palette.text.muted}
                    bold
                  >
                    {item.detail}
                  </Text>
                </Box>
                <Text color={palette.text.subtle} dimColor>
                  {item.time}
                </Text>
              </>
            )}
          </Box>
        );
      })}
    </Box>
  );
}
