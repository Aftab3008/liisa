import { Box, Text } from "ink";
import Spinner from "ink-spinner";
import { useState, useEffect } from "react";
import { icons } from "../lib/icons";
import { palette } from "../lib/theme";

const THINKING_PHRASES = [
  "analyzing workspace context...",
  "reasoning about your request...",
  "searching codebase for references...",
  "formulating the response...",
  "consulting the LLM provider...",
  "evaluating potential approaches...",
  "optimizing the solution...",
  "almost ready with a response...",
  "cross-referencing project files...",
  "planning precise implementation steps...",
];

export function ThinkingIndicator() {
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % THINKING_PHRASES.length);
    }, 1800);
    return () => clearInterval(timer);
  }, []);

  return (
    <Box
      paddingLeft={1}
      paddingY={0}
      marginY={1}
      width="100%"
      flexDirection="row"
      alignItems="center"
      borderStyle="single"
      borderColor={palette.brand.purple}
      borderLeft={true}
      borderRight={false}
      borderTop={false}
      borderBottom={false}
    >
      <Text color={palette.brand.purple}>
        <Spinner type="dots" />
      </Text>
      <Text> </Text>
      <Box backgroundColor={palette.brand.amber} paddingX={1} marginRight={1}>
        <Text bold color={palette.bg.base}>
          {icons.lozenge} LIISA
        </Text>
      </Box>
      <Text color={palette.text.muted}>is thinking </Text>
      <Text color={palette.text.secondary} italic>
        {THINKING_PHRASES[phraseIndex]}
      </Text>
    </Box>
  );
}
