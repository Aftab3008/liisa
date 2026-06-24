import { defineConfig } from "drizzle-kit";
import path from "node:path";
import os from "node:os";

const dbPath = path.join(os.homedir(), ".liisa", "sessions.db");

export default defineConfig({
  out: "./drizzle",
  schema: "./src/db/schema.ts",
  dialect: "sqlite",
  dbCredentials: {
    url: dbPath,
  },
});
