import { spawn, spawnSync } from "node:child_process";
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

function concurrentSql(source) {
  return new Promise((resolve, reject) => {
    const child = spawn("docker", ["exec", "-i", container, "psql", "-U", "postgres", "-v", "ON_ERROR_STOP=1"], { timeout: 60_000 });
    let stderr = "";
    child.stdout.resume();
    child.stderr.on("data", (chunk) => { stderr += chunk; });
    child.on("error", reject);
    child.on("close", (code) => code === 0 ? resolve() : reject(new Error(stderr || "Concurrent SQL failed")));
    child.stdin.end(source);
  });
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
  const member = "'00000000-0000-0000-0000-000000000020'";
  const verify = `do $$ begin
    if public.check_whatsapp_otp(${member}, '+919876543210', repeat('a',64)) <> 'verified' then
      raise exception 'Expected OTP verification'; end if; end $$;`;
  const edit = `do $$ begin
    if not public.update_personal_info(${member}, 'Test member', '+919876543211', null, true) then
      raise exception 'Expected personal-info update'; end if; end $$;`;
  for (const verifyFirst of [true, false]) {
    sql(`delete from public.otp_rate_limits;
      select public.reserve_whatsapp_otp(${member}, '+919876543210', gen_random_uuid(), repeat('a',64));
      update public.whatsapp_otp_challenges set ready = true where user_id = ${member};`);
    // The advisory lock signals that the first writer holds the profile row.
    // Commit only once PostgreSQL observes the second writer actually blocked.
    await Promise.all([
      concurrentSql(`begin; set local statement_timeout = '10s'; set local role service_role;
        ${verifyFirst ? verify : edit}
        select pg_advisory_xact_lock(2020);
        do $$ begin while not exists (select from pg_locks where not granted
          and pg_backend_pid() = any(pg_blocking_pids(pid))) loop perform pg_sleep(0.01); end loop; end $$;
        commit;`),
      concurrentSql(`begin; set local statement_timeout = '10s'; set local role service_role;
        do $$ begin while not exists (select from pg_locks where locktype = 'advisory'
          and classid = 0 and objid = 2020 and granted) loop perform pg_sleep(0.01); end loop; end $$;
        ${verifyFirst ? edit : verify} commit;`),
    ]);
    const final = verifyFirst ? "phone = '+919876543211' and phone_verified_at is null" : "phone = '+919876543210' and phone_verified_at is not null";
    sql(`do $$ begin if not exists (select from public.profiles where id = ${member} and ${final}) then
      raise exception 'Phone and verification disagree after competing writes'; end if; end $$;`);
  }
  console.log("Personal info and OTP verification preserve phone integrity in both lock orders.");
  sql(readFileSync(new URL("../tests/database/operations.sql", import.meta.url), "utf8"));
  console.log("Delivery leases, retries, publish deduplication, cleanup and >1,000-row pagination assertions passed.");
  const publish = `begin;
    set local request.jwt.claim.role = 'service_role';
    select public.transition_opportunity('00000000-0000-0000-0000-000000000002','82000000-0000-0000-0000-000000000002','published');
    select pg_sleep(0.2); commit;`;
  await Promise.all([concurrentSql(publish), concurrentSql(publish)]);
  sql(`do $$ begin
    if (select count(*) <> count(distinct user_id) from public.notifications where link = '/jobs/concurrent-publish')
      or (select count(*) from public.notifications where link = '/jobs/concurrent-publish') < 1105 then
      raise exception 'Concurrent publish duplicated or truncated fanout';
    end if;
  end $$;`);
  const review = `begin;
    set local request.jwt.claim.role = 'service_role';
    select public.review_application('00000000-0000-0000-0000-000000000002','83000000-0000-0000-0000-000000000001','accepted','in_review','Concurrent review');
    select pg_sleep(0.2); commit;`;
  await Promise.all([concurrentSql(review), concurrentSql(review)]);
  sql(`do $$ begin
    if (select count(*) from public.delivery_outbox where dedupe_key = 'application/83000000-0000-0000-0000-000000000001/accepted') <> 1
      or (select count(*) from public.notifications where kind = 'application_accepted' and link = '/applications/83000000-0000-0000-0000-000000000001') <> 1 then
      raise exception 'Concurrent review duplicated delivery';
    end if;
  end $$;`);
  console.log("Overlapping publish and review transactions are idempotent.");
  const claim = `begin;
    select * from public.claim_delivery((select id from public.delivery_outbox where dedupe_key = 'test/concurrent-claim'));
    select pg_sleep(0.2); commit;`;
  await Promise.all([concurrentSql(claim), concurrentSql(claim)]);
  sql(`do $$ begin
    if (select attempts from public.delivery_outbox where dedupe_key = 'test/concurrent-claim') <> 1 then
      raise exception 'Concurrent workers claimed one job twice';
    end if;
  end $$;`);
  console.log("Overlapping workers claim each delivery exclusively.");
  sql(readFileSync(new URL("../tests/database/resume-limit.sql", import.meta.url), "utf8"));
  console.log("4 MiB resume boundary, bucket limit and legacy file retention assertions passed.");
  sql(readFileSync(new URL("../tests/database/cron-stubs.sql", import.meta.url), "utf8"));
  const cronInstaller = readFileSync(new URL("../supabase/operations/enable-cron.sql", import.meta.url), "utf8");
  sql(cronInstaller);
  sql(cronInstaller);
  sql(readFileSync(new URL("../tests/database/cron.sql", import.meta.url), "utf8"));
  console.log("Supabase Cron installer wiring, repeat installation and private Vault configuration assertions passed (extension test doubles; no HTTP).");
} finally {
  spawnSync("docker", ["rm", "--force", container], { stdio: "ignore", timeout: 10_000 });
}
