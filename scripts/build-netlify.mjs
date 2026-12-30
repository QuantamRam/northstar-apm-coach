import { execSync } from "node:child_process";
import { existsSync, renameSync, rmSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const apiDir = path.join(root, "src", "app", "api");
const disabledDir = path.join(root, "src", "_api_export_tmp");

// Remove any leftover temp dir first
if (existsSync(disabledDir)) {
  rmSync(disabledDir, { recursive: true, force: true });
}

let moved = false;
try {
  if (existsSync(apiDir)) {
    renameSync(apiDir, disabledDir);
    moved = true;
  }

  execSync("npx next build", {
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_OUTPUT_EXPORT: "true",
    },
  });
} finally {
  if (moved && existsSync(disabledDir)) {
    renameSync(disabledDir, apiDir);
  }
}
