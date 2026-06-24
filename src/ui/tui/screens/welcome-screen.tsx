import { Box, Text, useInput } from "ink";
import { basename } from "path";
import { providerLabels } from "../../../config/defaults";
import { getAllTools } from "../../../tools/registry";
import { useTuiContext } from "../context";
import { icons } from "../lib/icons";
import { palette } from "../lib/theme";

interface WelcomeScreenProps {
  onStart: () => void;
}

const LOGO_LINES = [
  "  ██╗      ██╗██╗███████╗ █████╗  ",
  "  ██║      ██║██║██╔════╝██╔══██╗ ",
  "  ██║      ██║██║███████╗███████║ ",
  "  ██║      ██║██║╚════██║██╔══██║ ",
  "  ███████╗ ██║██║███████║██║  ██║ ",
  "  ╚══════╝ ╚═╝╚═╝╚══════╝╚═╝  ╚═╝",
];

const LOGO_COLORS = [
  palette.brand.cyan,
  palette.brand.cyanBright,
  palette.brand.cyan,
  palette.brand.cyanBright,
  palette.brand.amber,
  palette.brand.amberLight,
];

export function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  const { state } = useTuiContext();
  const providerLabel = providerLabels[state.providerId] || state.providerId;
  const tools = getAllTools();
  const projectName = basename(process.cwd());

  useInput((_input, key) => {
    if (key.return) {
      onStart();
    }
  });

  return (
    <Box
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      minHeight={24}
      paddingY={1}
      width="100%"
    >
      <Box flexDirection="column" alignItems="center" marginBottom={0}>
        {LOGO_LINES.map((line, i) => (
          <Text key={i} bold color={LOGO_COLORS[i]}>
            {line}
          </Text>
        ))}
      </Box>

      <Box
        marginY={1}
        borderStyle="single"
        borderColor={palette.brand.cyan}
        paddingX={2}
      >
        <Text color={palette.brand.cyanBright} bold>
          v0.2.0{"  "}
          {icons.bullet}
          {"  "}Multi-Provider Agentic Harness{"  "}
          {icons.bullet}
          {"  "}
          {tools.length} tools active
        </Text>
      </Box>

      <Box flexDirection="row" marginY={1} width={82}>
        <Box
          flexDirection="column"
          borderStyle="round"
          borderColor={palette.brand.cyan}
          paddingX={2}
          paddingY={1}
          width={40}
          marginRight={2}
        >
          <Box
            flexDirection="row"
            alignItems="center"
            marginBottom={1}
            borderStyle="single"
            borderColor={palette.border.subtle}
            borderBottom={true}
            borderTop={false}
            borderLeft={false}
            borderRight={false}
          >
            <Box
              backgroundColor={palette.brand.cyan}
              paddingX={1}
              marginRight={1}
            >
              <Text bold color={palette.bg.base}>
                SYS
              </Text>
            </Box>
            <Text bold color={palette.brand.cyan}>
              ACTIVE SYSTEM
            </Text>
          </Box>

          <Box flexDirection="row">
            <Text color={palette.text.muted} bold>
              PROJECT{" "}
            </Text>
            <Text color={palette.text.primary}>{projectName}</Text>
          </Box>
          <Box flexDirection="row">
            <Text color={palette.text.muted} bold>
              PATH{" "}
            </Text>
            <Text color={palette.text.subtle} dimColor wrap="truncate-end">
              {process.cwd().slice(-22)}
            </Text>
          </Box>
          <Box flexDirection="row" marginTop={1}>
            <Text color={palette.text.muted} bold>
              PROVIDER{" "}
            </Text>
            <Text color={palette.brand.amberLight}>{providerLabel}</Text>
          </Box>
          <Box flexDirection="row">
            <Text color={palette.text.muted} bold>
              MODEL{" "}
            </Text>
            <Text color={palette.text.secondary}>{state.model}</Text>
          </Box>
        </Box>

        <Box
          flexDirection="column"
          borderStyle="round"
          borderColor={palette.brand.amber}
          paddingX={2}
          paddingY={1}
          width={40}
        >
          <Box
            flexDirection="row"
            alignItems="center"
            marginBottom={1}
            borderStyle="single"
            borderColor={palette.border.subtle}
            borderBottom={true}
            borderTop={false}
            borderLeft={false}
            borderRight={false}
          >
            <Box
              backgroundColor={palette.brand.amber}
              paddingX={1}
              marginRight={1}
            >
              <Text bold color={palette.bg.base}>
                CAP
              </Text>
            </Box>
            <Text bold color={palette.brand.amber}>
              CAPABILITIES ({tools.length})
            </Text>
          </Box>

          <Box flexDirection="row" flexWrap="wrap" height={4}>
            {tools.slice(0, 9).map((tool) => (
              <Box key={tool.name} marginRight={1} marginBottom={0}>
                <Text color={palette.brand.amberLight}>
                  {icons.triangleRight}
                  {""}
                  {tool.name}
                </Text>
              </Box>
            ))}
            {tools.length > 9 && (
              <Text color={palette.text.subtle} dimColor>
                +{tools.length - 9} more
              </Text>
            )}
          </Box>

          <Box marginTop={1} flexDirection="column">
            <Text bold color={palette.brand.gold}>
              {icons.command}
              {"  "}QUICK TIPS
            </Text>
            <Text color={palette.text.subtle} dimColor>
              {icons.bullet} Type / to open command palette
            </Text>
            <Text color={palette.text.subtle} dimColor>
              {icons.bullet} /providers to switch model/API key
            </Text>
          </Box>
        </Box>
      </Box>

      <Box
        marginTop={1}
        backgroundColor={palette.bg.surface}
        paddingX={4}
        paddingY={1}
        borderStyle="round"
        borderColor={palette.brand.cyan}
      >
        <Text bold color={palette.brand.cyan}>
          {icons.arrowRight}
          {"  "}Press{" "}
          <Text bold color={palette.text.primary}>
            [ Enter ]
          </Text>
          {"  "}to initialize agent session
        </Text>
      </Box>

      <Box marginTop={1}>
        <Text color={palette.text.subtle} dimColor>
          Ctrl+C to quit at any time
        </Text>
      </Box>
    </Box>
  );
}
