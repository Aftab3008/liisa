import { Box, Text } from "ink";
import { useTuiContext } from "../context";
import { providerLabels } from "../../../config/defaults";
import { icons } from "../lib/icons";
import { palette, statusColors } from "../lib/theme";

export function StatusBar() {
  const { state } = useTuiContext();
  const providerLabel = providerLabels[state.providerId] || state.providerId;

  const statusCfg =
    statusColors[state.status as keyof typeof statusColors] ||
    statusColors.idle;

  const tokenInfo = state.tokenUsage
    ? `IN: ${(state.tokenUsage.input / 1000).toFixed(1)}K  OUT: ${(state.tokenUsage.output / 1000).toFixed(1)}K`
    : null;

  return (
    <Box
      flexDirection="row"
      justifyContent="space-between"
      alignItems="center"
      backgroundColor={palette.bg.surface}
      paddingX={1}
      height={1}
      width="100%"
      marginTop={0}
    >
      <Box flexDirection="row" alignItems="center">
        <Box backgroundColor={palette.brand.amber} paddingX={1} marginRight={1}>
          <Text bold color={palette.bg.base}>
            {icons.lozenge} LIISA
          </Text>
        </Box>
        <Text color={palette.text.ghost}>{icons.lineVertical}</Text>
        <Text color={palette.text.muted} bold>
          {"  "}
          {providerLabel.toUpperCase()}
        </Text>
        <Text color={palette.text.ghost}>
          {"  "}
          {icons.bullet}
          {"  "}
        </Text>
        <Text color={palette.text.secondary}>{state.model}</Text>

        {tokenInfo && (
          <>
            <Text color={palette.text.ghost}>
              {"  "}
              {icons.lineVertical}
              {"  "}
            </Text>
            <Text color={palette.text.subtle}>{tokenInfo}</Text>
          </>
        )}
      </Box>

      <Box flexDirection="row" alignItems="center">
        <Text color={palette.text.subtle} dimColor>
          {state.statusText || "Ready"}
          {"  "}
        </Text>
        <Box backgroundColor={statusCfg.bg} paddingX={1}>
          <Text bold color={statusCfg.text}>
            {statusCfg.label}
          </Text>
        </Box>
      </Box>
    </Box>
  );
}
