import { test } from "node:test";
import assert from "node:assert/strict";
import { sync } from "../scripts/sync-runtime.mjs";
import { migrate } from "../scripts/migrate.mjs";
import { Client } from "pg";

test("only allowed runtime values reach Netlify and only for the intended site", async () => {
  const env = {
    NETLIFY_AUTH_TOKEN: "fixture",
    NETLIFY_SITE_ID: "site",
    PUBLIC_APP_URL: "https://portfolio.example",
    SUPABASE_URL: "https://project.supabase.co",
    SUPABASE_PUBLISHABLE_KEY: "sb_publishable_fixture",
    DATABASE_URL: "private",
  };
  const writes = [];
  const request = async (path, options) => {
    if (options.method === "GET")
      return Response.json(
        path.includes("/sites/")
          ? { account_slug: "team", ssl_url: env.PUBLIC_APP_URL }
          : [{ key: "SITE_URL" }],
      );
    writes.push(options);
    return new Response(null, { status: 204 });
  };
  await assert.rejects(
    sync({ ...env, PUBLIC_APP_URL: "https://wrong.example" }, request),
  );
  await assert.rejects(
    sync({ ...env, SUPABASE_PUBLISHABLE_KEY: "sb_secret_test" }, request),
  );
  assert.equal(writes.length, 0);
  await sync(env, request);
  assert.deepEqual(
    writes.map((w) => w.method),
    ["PATCH", "POST", "POST"],
  );
  assert.ok(
    writes.every(
      (w) => w.body.includes("production") && !w.body.includes("private"),
    ),
  );
});

test(
  "Postgres 17 applies migrations once and checks RLS with real roles",
  { skip: !process.env.CI_PG_URL },
  async () => {
    const url = new URL(process.env.CI_PG_URL);
    assert.equal(url.hostname, "127.0.0.1");
    const db = new Client({ connectionString: url.href });
    await db.connect();
    try {
      await db.query(`create schema auth;
 create role anon; create role authenticated;
 grant usage on schema auth to authenticated;
 create table auth.users(id uuid primary key);
 insert into auth.users values ('11111111-1111-4111-8111-111111111111'),('22222222-2222-4222-8222-222222222222');
 create function auth.uid() returns uuid language sql stable as $$ select current_setting('test.uid')::uuid $$;`);
      await migrate(db);
      await migrate(db);
      assert.equal(
        (await db.query("select * from academy_private.migrations")).rowCount,
        1,
      );
      await db.query(
        "set role authenticated; set test.uid='11111111-1111-4111-8111-111111111111'; insert into enrollments(course) values ('fde')",
      );
      assert.equal(
        (
          await db.query(
            "update enrollments set progress='{}' returning revision",
          )
        ).rows[0].revision,
        1,
      );
      await db.query("set test.uid='22222222-2222-4222-8222-222222222222'");
      assert.equal((await db.query("select * from enrollments")).rowCount, 0);
    } finally {
      await db.end();
    }
  },
);
