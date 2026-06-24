import { select, input, password } from "@inquirer/prompts";
import {
  loadConfig,
  saveConfig,
  setDefaultProvider,
  setProviderConfig,
} from "../../config/manager";
import {
  providerLabels,
  defaultModels,
  allProviderIds,
} from "../../config/defaults";
import type { LiisaConfig } from "../../config/schema";
import { theme, prefix } from "../theme";
import { getProviderConfig } from "../../config/manager";
import { log } from "../../utils/logger";

export async function runSetupWizard(): Promise<void> {
  console.log("");
  console.log(theme.brand.bold("  Welcome to LIISA!"));
  console.log(theme.muted("  Multi-provider agentic CLI harness"));
  console.log("");

  const config = loadConfig();

  if (Object.keys(config.providers).length > 0) {
    const configured = Object.keys(config.providers)
      .map((id) => `  ${prefix.success} ${providerLabels[id] || id}`)
      .join("\n");
    console.log(theme.muted("  Configured providers:"));
    console.log(configured);
    console.log("");

    const addMore = await select({
      message: "What would you like to do?",
      choices: [
        { name: "Add another provider", value: "add" },
        { name: "Start using current config", value: "start" },
      ],
    });

    if (addMore === "start") return;
  }

  await configureProvider(config);
}

export async function configureProvider(
  config?: LiisaConfig,
  preselectedProvider?: string,
): Promise<string> {
  const cfg = config ?? loadConfig();

  const providerId =
    preselectedProvider ??
    (await select({
      message: "Select an AI provider:",
      choices: allProviderIds.map((id) => ({
        name: providerLabels[id] || id,
        value: id,
      })),
    }));

  console.log("");
  console.log(theme.muted(`  Configuring ${providerLabels[providerId]}...`));
  console.log("");

  if (providerId === "ollama") {
    const baseUrl = await input({
      message: "Ollama base URL:",
      default: "http://localhost:11434",
    });

    const model = await input({
      message: "Model name:",
      default: defaultModels[providerId],
    });

    setProviderConfig(providerId, {
      apiBase: baseUrl,
      defaultModel: model,
    });

    log("info", "Ollama provider configured", { baseUrl, model });
  } else {
    const apiKey = await password({
      message: `Enter your ${providerLabels[providerId]} API key:`,
      mask: true,
    });

    if (!apiKey.trim()) {
      console.log(prefix.error + " API key is required.");
      return configureProvider(cfg, preselectedProvider);
    }

    const model = await input({
      message: "Default model:",
      default: defaultModels[providerId] || "",
    });

    setProviderConfig(providerId, {
      apiKey: apiKey.trim(),
      defaultModel: model || defaultModels[providerId],
    });

    log("info", `${providerId} provider configured`, { model });
  }

  if (!cfg.defaultProvider) {
    setDefaultProvider(providerId);
  }

  console.log("");
  console.log(
    prefix.success +
      theme.success(` ${providerLabels[providerId]} configured successfully!`),
  );
  console.log(theme.muted(`  Default model: ${defaultModels[providerId]}`));
  console.log("");

  return providerId;
}

export async function ensureProviderSetup(): Promise<string> {
  const config = loadConfig();
  let providerId = config.defaultProvider;

  if (!providerId || !getProviderConfig(providerId)) {
    await runSetupWizard();
    const updated = loadConfig();
    providerId = updated.defaultProvider;

    if (!providerId) {
      providerId = await configureProvider(updated);
      setDefaultProvider(providerId);
    }
  }

  return providerId!;
}
