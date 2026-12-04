import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { setTimeout } from "node:timers/promises";

// No external database URL, published port, persistent volume, or real secrets.
const container = `dusker-access-test-${randomUUID()}`;
function docker(args, input) {
  const result = spawnSync("docker", args, { input, encoding: "utf8", timeout: 60_000 });
  if (result.error || result.status !== 0) {
    throw new Error(result.error?.message ?? result.stderr ?? "Docker command failed");
  }
  return result.stdout;
}
function sql(source) {
  return docker(["exec", "-i", container, "psql", "-U", "postgres", "-v", "ON_ERROR_STOP=1"], source);
}

try {
  docker(["run", "--detach", "--rm", "--pull=never", "--name", container,
    "--network=none", "-e", "POSTGRES_HOST_AUTH_METHOD=trust", "postgres:17"]);
  let ready = false;
  for (let attempt = 0; attempt < 120; attempt++) {
    // The image starts a temporary socket-only server during initialization.
    // Wait for the final TCP listener rather than racing that server's shutdown.
    const check = spawnSync("docker", ["exec", container, "pg_isready", "-h", "127.0.0.1", "-U", "postgres"], { timeout: 5000 });
    if (check.status === 0) { ready = true; break; }
    await setTimeout(500);
  }
  if (!ready) throw new Error(`Isolated PostgreSQL did not become ready:\n${docker(["logs", container])}`);
  sql(readFileSync(new URL("../tests/database/bootstrap.sql", import.meta.url), "utf8"));
  const directory = new URL("../supabase/migrations/", import.meta.url);
  for (const file of readdirSync(directory).filter((file) => file.endsWith(".sql")).sort()) {
    sql(readFileSync(new URL(file, directory), "utf8"));
    console.log(`Applied ${file}`);
  }
  sql(readFileSync(new URL("../tests/database/access-boundaries.sql", import.meta.url), "utf8"));
  console.log("Access boundary assertions passed on isolated PostgreSQL.");
  sql(readFileSync(new URL("../tests/database/submission.sql", import.meta.url), "utf8"));
  console.log("Atomic submission and historical snapshot assertions passed.");
  // SQL Editor setup may be partial: the OTP migration must also be rerunnable.
  sql(readFileSync(new URL("../supabase/migrations/0016_whatsapp_otp.sql", import.meta.url), "utf8"));
  sql(readFileSync(new URL("../tests/database/whatsapp-otp.sql", import.meta.url), "utf8"));
  console.log("WhatsApp OTP isolation, expiry, consumption and rate-limit assertions passed.");
} finally {
  spawnSync("docker", ["rm", "--force", container], { stdio: "ignore", timeout: 10_000 });
}
