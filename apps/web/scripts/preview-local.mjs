// Run the full application on loopback with a fresh guest session and no provider access.
import { randomBytes } from "node:crypto";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";

const require = createRequire(import.meta.url);
const child = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "start", "--hostname", "127.0.0.1", "--port", "3000"], {
  stdio: "inherit",
  env: {
    ...process.env,
    RESEARCH_APP_ORIGIN: "http://127.0.0.1:3000",
    REVIEW_ACCESS_MODE: "open",
    REVIEW_ACCESS_DEADLINE: new Date(Date.now() + 86400000).toISOString(),
    RESEARCH_DEMO_TOKEN: randomBytes(24).toString("hex"),
    REVIEW_SESSION_SECRET: randomBytes(32).toString("hex"),
    DEEPSEEK_API_KEY: "",
    OPENAI_API_KEY: "",
  },
});
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => child.kill(signal));
child.on("exit", (code, signal) => { process.exitCode = code ?? (signal === "SIGINT" ? 130 : 143); });
