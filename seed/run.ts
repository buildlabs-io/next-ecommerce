import "dotenv/config";
import dotenv from "dotenv";
dotenv.config();
import SeedService from "./index";

// pnpm tsx  seed/run.ts
export const resetDb = async () => {
  const { execSync } = await import("node:child_process");

  execSync("yes | payload migrate:fresh", {
    stdio: "inherit",
    env: process.env,
    shell: process.platform === "win32" ? "cmd.exe" : "/bin/sh",
  });
};

// Next's data cache (unstable_cache) still holds the old rows and their IDs. The seed runs outside
// the server, so revalidateTag cannot reach it: the cache folders go instead. A server that is
// running keeps them in memory too, so it needs a restart.
const clearNextDataCache = async () => {
  const { rm } = await import("node:fs/promises");
  const { join } = await import("node:path");

  await Promise.all(
    [".next/cache/fetch-cache", ".next/dev/cache/fetch-cache"].map((dir) =>
      rm(join(process.cwd(), dir), { recursive: true, force: true }),
    ),
  );
  console.log("Next data cache cleared. Restart the server if it is running.");
};

async function run() {
  await resetDb();
  await new SeedService("seed").run();
  await clearNextDataCache();

  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
