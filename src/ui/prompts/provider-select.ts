import { select, input, password } from "@inquirer/prompts";
import {
  getProviderConfig,
  setProviderConfig,
  setDefaultProvider,
  loadConfig,
} from "../../config/manager";
import {
  providerLabels,
  defaultModels,
  allProviderIds,
} from "../../config/defaults";
import { theme, prefix } from "../theme";
import { icons } from "../tui/utils/icons";

export async function selectProvider(): Promise<string | null> {
  const config = loadConfig();

  const configuredIds = Object.keys(config.providers);
  const unconfiguredIds = allProviderIds.filter(
    (id) => !configuredIds.includes(id),
  );

  const choices = allProviderIds.map((id) => {
    const hasKey = config.providers[id]?.apiKey || id === "ollama";
    const isDefault = config.defaultProvider === id;
    const label = providerLabels[id] || id;
    const marker = isDefault
      ? theme.success(" (default)")
      : hasKey
        ? ` ${icons.tick}`
        : ` ${icons.warning}`;
    return { name: `${label}${marker}`, value: id };
  });

  const providerId = await select({
    message: "Select AI provider:",
    choices: [...choices, { name: theme.muted("Cancel"), value: "__cancel__" }],
  });

  if (providerId === "__cancel__") return null;

  if (!getProviderConfig(providerId)) {
    console.log("");
    console.log(theme.muted(`  Setting up ${providerLabels[providerId]}...`));

    if (providerId === "ollama") {
      const baseUrl = await input({
        message: "Ollama base URL:",
        default: "http://localhost:11434",
      });
      const model = await input({
        message: "Model name:",
        default: defaultModels[providerId],
      });
      setProviderConfig(providerId, { apiBase: baseUrl, defaultModel: model });
    } else {
      const apiKey = await password({
        message: `Enter ${providerLabels[providerId]} API key:`,
        mask: true,
      });
      if (!apiKey.trim()) {
        console.log(prefix.error + " API key required.");
        return null;
      }
      setProviderConfig(providerId, {
        apiKey: apiKey.trim(),
        defaultModel: defaultModels[providerId],
      });
    }

    console.log(`${prefix.success} ${providerLabels[providerId]} configured.`);
  }

  setDefaultProvider(providerId);
  console.log(`${prefix.success} Switched to ${providerLabels[providerId]}.`);

  return providerId;
}
