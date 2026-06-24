import { Command } from "commander";
import { providerLabels } from "../config/defaults";
import { loadConfig, setDefaultProvider } from "../config/manager";
import { startChat } from "../ui/chat";
import { configureProvider, ensureProviderSetup } from "../ui/prompts/setup";
import { prefix, theme } from "../ui/theme";
import { enableLogging, log } from "../utils/logger";

export function createProgram(): Command {
  const program = new Command();

  program
    .name("liisa")
    .description("LIISA — Multi-provider agentic CLI harness")
    .version("0.2.0");

  program
    .command("chat", { isDefault: true })
    .description("Start an interactive chat session")
    .option("-p, --provider <id>", "AI provider to use")
    .option("-m, --model <name>", "Model to use")
    .option("-r, --resume <id>", "Resume a specific session")
    .option("--debug", "Enable debug logging")
    .action(async (options) => {
      if (options.debug) {
        enableLogging();
        log("info", "LIISA starting in debug mode");
      }

      const providerId = options.provider ?? (await ensureProviderSetup());
      const config = loadConfig();
      const providerConfig = config.providers[providerId];
      const model = options.model ?? providerConfig?.defaultModel ?? "";

      console.log("");
      console.log(
        `  ${prefix.liisa} ${theme.brand.bold("LIISA")} ${theme.muted("v0.2.0")} — ${providerLabels[providerId] || providerId} / ${model}`,
      );
      console.log(theme.muted("  Type /help for commands, /exit to quit"));
      console.log("");

      await startChat({ providerId, model, resumeSessionId: options.resume });
    });

  program
    .command("resume")
    .description("Resume a previous session")
    .argument("[id]", "Session ID to resume")
    .action(async (id?: string) => {
      const providerId = await ensureProviderSetup();
      await startChat({ providerId, resumeSessionId: id ?? null });
    });

  program
    .command("config")
    .description("Show or update configuration")
    .option("--set-provider <id>", "Set default provider")
    .option("--set-key <provider> <key>", "Set API key for a provider")
    .option("--show", "Show current configuration")
    .action(async (options) => {
      const config = loadConfig();

      if (options.show || Object.keys(options).length === 0) {
        console.log(theme.bold("\n  LIISA Configuration"));
        console.log(theme.muted("  ─────────────────"));
        console.log(`  Default provider: ${config.defaultProvider || "none"}`);
        console.log(`  Last session: ${config.lastSession || "none"}`);
        console.log("");
        console.log(theme.bold("  Providers:"));
        for (const [id, pc] of Object.entries(config.providers)) {
          const label = providerLabels[id] || id;
          const hasKey = pc.apiKey ? "✓" : id === "ollama" ? "✓" : "✗";
          const model = pc.defaultModel || "-";
          console.log(`    ${hasKey} ${label} — ${model}`);
        }
        console.log("");
        return;
      }

      if (options.setProvider) {
        setDefaultProvider(options.setProvider);
        console.log(
          `${prefix.success} Default provider set to ${providerLabels[options.setProvider] || options.setProvider}`,
        );
      }
    });

  program
    .command("providers")
    .description("List and manage configured providers")
    .action(async () => {
      const config = loadConfig();

      console.log(theme.bold("\n  Configured Providers"));
      console.log(theme.muted("  ───────────────────"));
      for (const [id, pc] of Object.entries(config.providers)) {
        const label = providerLabels[id] || id;
        const hasKey = pc.apiKey ? "✓" : id === "ollama" ? "✓" : "✗";
        const model = pc.defaultModel || "-";
        const isDefault =
          config.defaultProvider === id ? theme.success(" (default)") : "";
        console.log(`    ${hasKey} ${label} — ${model}${isDefault}`);
      }
      console.log("");

      await configureProvider();
    });

  return program;
}
