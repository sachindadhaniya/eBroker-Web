const { spawn } = require("child_process");
const path = require("path");

const env = { ...process.env };
const existingNodeOptions = env.NODE_OPTIONS ? env.NODE_OPTIONS.trim() : "";

if (
  process.allowedNodeEnvironmentFlags?.has("--use-system-ca") &&
  !existingNodeOptions.split(/\s+/).includes("--use-system-ca")
) {
  env.NODE_OPTIONS = existingNodeOptions
    ? `${existingNodeOptions} --use-system-ca`
    : "--use-system-ca";
}

const nextBin = require.resolve("next/dist/bin/next", {
  paths: [path.resolve(__dirname, "..")],
});

const child = spawn(
  process.execPath,
  [nextBin, "dev", ...process.argv.slice(2)],
  {
    stdio: "inherit",
    env,
  }
);

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    if (!child.killed) {
      child.kill(signal);
    }
  });
}

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
