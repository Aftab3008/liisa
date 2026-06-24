import { select } from "@inquirer/prompts";
import { listSessions, deleteSession } from "../../session/manager";
import { providerLabels } from "../../config/defaults";
import { theme, prefix } from "../theme";
import { icons } from "../tui/utils/icons";

export async function pickSession(
  action: "resume" | "delete" = "resume",
): Promise<string | null> {
  const sessions = listSessions(20);

  if (sessions.length === 0) {
    console.log(theme.muted(`  No saved sessions found.`));
    return null;
  }

  console.log("");
  console.log(theme.bold("  Saved Sessions"));
  console.log(theme.muted(`  ${icons.dash.repeat(14)}`));

  for (const s of sessions) {
    const date = new Date(s.createdAt).toLocaleDateString();
    const time = new Date(s.createdAt).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const provider = providerLabels[s.provider] || s.provider;
    console.log(`  ${theme.brand(s.id.slice(0, 8))}  ${s.name.slice(0, 60)}`);
    console.log(theme.muted(`       ${provider} · ${date} ${time}`));
  }
  console.log("");

  const choices = sessions.map((s) => ({
    name: `${s.name.slice(0, 60)} (${providerLabels[s.provider] || s.provider})`,
    value: s.id,
  }));

  choices.push({
    name: theme.muted("Cancel"),
    value: "__cancel__",
  });

  const selected = await select({
    message:
      action === "delete"
        ? "Select session to delete:"
        : "Select session to resume:",
    choices,
  });

  if (selected === "__cancel__") return null;

  if (action === "delete") {
    deleteSession(selected!);
    console.log(`${prefix.success} Session deleted.`);
    return null;
  }

  return selected!;
}
