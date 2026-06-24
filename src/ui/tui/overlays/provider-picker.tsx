import { Box, Text, useInput } from "ink";
import TextInput from "ink-text-input";
import { useCallback, useState } from "react";
import { defaultModels, providerLabels } from "../../../config/defaults";
import {
  loadConfig,
  setDefaultProvider,
  setProviderConfig,
} from "../../../config/manager";
import { useTuiContext } from "../context";
import { icons } from "../lib/icons";
import { palette } from "../lib/theme";

interface ProviderPickerProps {
  onClose: () => void;
}

export function ProviderPicker({ onClose }: ProviderPickerProps) {
  const { state, dispatch } = useTuiContext();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [needsKeyProvider, setNeedsKeyProvider] = useState<string | null>(null);
  const config = loadConfig();

  const providers = Object.keys(providerLabels).map((id) => ({
    id,
    label: providerLabels[id] || id,
    configured: !!config.providers[id]?.apiKey || id === "ollama",
    isDefault: config.defaultProvider === id,
  }));

  useInput(
    (_input, key) => {
      if (showKeyInput) return;

      if (key.upArrow) {
        setSelectedIndex((prev) =>
          prev > 0 ? prev - 1 : providers.length - 1,
        );
      } else if (key.downArrow) {
        setSelectedIndex((prev) =>
          prev < providers.length - 1 ? prev + 1 : 0,
        );
      } else if (key.return) {
        const selected = providers[selectedIndex];
        if (!selected) return;

        if (selected.configured) {
          setDefaultProvider(selected.id);
          const existing = config.providers[selected.id];
          dispatch({
            type: "SET_PROVIDER",
            providerId: selected.id,
            model: existing?.defaultModel || defaultModels[selected.id] || "",
          });
          onClose();
        } else {
          setNeedsKeyProvider(selected.id);
          setShowKeyInput(true);
          setApiKey("");
        }
      }
    },
    { isActive: true },
  );

  const handleKeySubmit = useCallback(
    (key: string) => {
      if (!needsKeyProvider || !key.trim()) return;
      setProviderConfig(needsKeyProvider, {
        apiKey: key.trim(),
        defaultModel: defaultModels[needsKeyProvider],
      });
      setDefaultProvider(needsKeyProvider);
      dispatch({
        type: "SET_PROVIDER",
        providerId: needsKeyProvider,
        model: defaultModels[needsKeyProvider] || "",
      });
      setShowKeyInput(false);
      onClose();
    },
    [needsKeyProvider, dispatch, onClose],
  );

  if (showKeyInput && needsKeyProvider) {
    return (
      <Box
        borderStyle="round"
        borderColor={palette.brand.amber}
        flexDirection="column"
        paddingX={1}
        width="100%"
        backgroundColor={palette.bg.overlay}
      >
        <Box backgroundColor="#78350F" paddingX={1} marginBottom={1}>
          <Text bold color={palette.brand.amber}>
            {icons.warning}
            {"  "}API KEY REQUIRED — {providerLabels[needsKeyProvider]}
          </Text>
        </Box>
        <Text color={palette.text.secondary}>
          Paste your API key below (input is masked):
        </Text>
        <Box
          marginTop={1}
          borderStyle="single"
          borderColor={palette.border.muted}
          paddingX={1}
        >
          <Text color={palette.brand.amber} bold>
            {icons.squareSmallFilled}
            {"  "}
          </Text>
          <TextInput
            value={apiKey}
            onChange={setApiKey}
            onSubmit={handleKeySubmit}
            mask="•"
          />
        </Box>
        <Text color={palette.text.subtle} dimColor>
          {"  "}Press Enter to save{"  "}
          {icons.bullet}
          {"  "}Esc to cancel
        </Text>
      </Box>
    );
  }

  return (
    <Box
      borderStyle="round"
      borderColor={palette.brand.amber}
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
        <Text bold color={palette.brand.amber}>
          {icons.squareSmallFilled}
          {"  "}SWITCH PROVIDER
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

      {providers.map((p, i) => {
        const isSelected = i === selectedIndex;
        const keyStatus = p.configured
          ? `${icons.tick} Ready`
          : `${icons.warning} Needs API Key`;
        const keyColor = p.configured
          ? palette.brand.emerald
          : palette.brand.gold;

        return (
          <Box
            key={p.id}
            paddingY={0}
            paddingX={1}
            backgroundColor={isSelected ? palette.bg.elevated : undefined}
            flexDirection="row"
            alignItems="center"
          >
            <Text color={isSelected ? palette.brand.amber : palette.text.ghost}>
              {isSelected ? `${icons.pointer} ` : "  "}
            </Text>
            <Text
              color={isSelected ? palette.brand.amber : palette.text.secondary}
              bold={isSelected}
            >
              {p.label}
            </Text>
            {p.isDefault && (
              <Box
                backgroundColor={palette.brand.amber}
                paddingX={1}
                marginLeft={1}
              >
                <Text color={palette.bg.base} bold>
                  DEFAULT
                </Text>
              </Box>
            )}
            <Text color={palette.text.ghost}>
              {"  "}
              {icons.lineVertical}
              {"  "}
            </Text>
            <Text color={keyColor} dimColor={!isSelected}>
              {keyStatus}
            </Text>
          </Box>
        );
      })}
    </Box>
  );
}
