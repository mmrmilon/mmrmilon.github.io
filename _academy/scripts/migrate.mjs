import { Client } from "pg";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";

export async function migrate(db) {
  await db.query("begin");
  try {
    await db.query("select pg_advisory_xact_lock(19203713)");
    await db.query("create schema if not exists academy_private");
    await db.query(
      "create table if not exists academy_private.migrations (name text primary key, checksum text not null, applied_at timestamptz default now())",
    );
    const applied = new Map(
      (
        await db.query("select name, checksum from academy_private.migrations")
      ).rows.map((r) => [r.name, r.checksum]),
    );
    const files = readdirSync("supabase/migrations")
      .filter((f) => f.endsWith(".sql"))
      .sort();
    for (const name of applied.keys())
      if (!files.includes(name)) throw Error("Missing migration");
    for (const name of files) {
      const sql = readFileSync(
        "supabase/migrations/" + name,
        "utf8",
      ).replaceAll("\r\n", "\n");
      const checksum = createHash("sha256").update(sql).digest("hex");
      if (applied.has(name)) {
        if (applied.get(name) !== checksum)
          throw Error("Applied migration changed");
        continue;
      }
      // The original migration is also usable standalone in Supabase SQL Editor.
      const body = sql.replace(/^begin;\s*/i, "").replace(/commit;\s*$/i, "");
      await db.query(body);
      await db.query(
        "insert into academy_private.migrations(name,checksum) values ($1,$2)",
        [name, checksum],
      );
      console.log("Applied", name);
    }
    await db.query("commit");
  } catch (err) {
    await db.query("rollback");
    throw err;
  }
}

async function production() {
  const url = new URL(process.env.DATABASE_URL);
  if (!["postgresql:", "postgres:"].includes(url.protocol) || url.search)
    throw Error("Invalid connection string");
  const db = new Client({
    connectionString: url.href,
    ssl: {
      rejectUnauthorized: true,
      ca: process.env.SUPABASE_DB_CA || undefined,
    },
    connectionTimeoutMillis: 15000,
  });
  try {
    await db.connect();
    await migrate(db);
    const owner = await db.query(
      "select exists(select from academy_private.admins) as configured",
    );
    console.log(
      owner.rows[0].configured
        ? "Academy administrator configured"
        : "::warning::No confirmed academy owner matched. Assign the verified account in Supabase.",
    );
  } finally {
    await db.end();
  }
}
if (import.meta.url === pathToFileURL(process.argv[1]).href)
  production().catch((e) => {
    console.error(
      "Migration failed. Check TLS, database access and migration history.",
      String(e.code || "").match(/^[A-Z0-9_]+$/)?.[0] || "",
    );
    process.exitCode = 1;
  });
