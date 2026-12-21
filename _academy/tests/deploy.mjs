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
 create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);
 insert into auth.users(id) values ('11111111-1111-4111-8111-111111111111'),('22222222-2222-4222-8222-222222222222');
 update auth.users set email='mr.milonku@gmail.com',email_confirmed_at=now() where id='22222222-2222-4222-8222-222222222222';
 create function auth.uid() returns uuid language sql stable as $$ select current_setting('test.uid')::uuid $$;`);
      await migrate(db);
      await migrate(db);
      assert.equal(
        (await db.query("select * from academy_private.migrations")).rowCount,
        2,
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
      await assert.rejects(db.query("select public.academy_roster()"));
      await assert.rejects(
        db.query("select public.academy_manage('coffee',null,'hijack')"),
      );
      await assert.rejects(db.query("select public.academy_issue('Test')"));
      const snapshot = {
        weeks: Array.from({ length: 16 }, () => ({
          done: Array(5).fill(true),
          notes: "sensitive text",
        })),
      };
      await db.query("update enrollments set progress=$1", [snapshot]);
      const ticket = (
        await db.query("select public.academy_issue('Test') as code")
      ).rows[0].code;
      assert.equal(
        (await db.query("select public.academy_issue('Test') as code")).rows[0]
          .code,
        ticket,
      );
      const verify = async () =>
        (await db.query("select public.academy_verify($1) as result", [ticket]))
          .rows[0].result;
      await db.query("set role anon");
      assert.equal((await verify()).recipient, "Test");
      await assert.rejects(
        db.query("select * from academy_private.certificates"),
      );
      await db.query("set role authenticated");
      await db.query("set test.uid='22222222-2222-4222-8222-222222222222'");
      assert.equal((await db.query("select * from enrollments")).rowCount, 0);
      const roster = (
        await db.query("select public.academy_roster() as report")
      ).rows[0].report;
      assert.equal(roster[0].done, 80);
      assert.equal(roster[0].weeks.length, 16);
      assert.ok(!JSON.stringify(roster).includes("sensitive text"));
      const manage = (op) =>
        db.query(
          "select public.academy_manage($1,'11111111-1111-4111-8111-111111111111',null)",
          [op],
        );
      await manage("pause");
      assert.equal(await verify(), null);
      await manage("resume");
      assert.equal((await verify()).recipient, "Test");
      await manage("revoke");
      assert.equal(await verify(), null);
      await manage("reinstate");
      await db.query("select public.academy_manage('coffee',null,'test')");
      assert.equal(
        (await db.query("select public.academy_info() as info")).rows[0].info
          .coffee,
        "test",
      );
      await db.query(
        "set test.uid='11111111-1111-4111-8111-111111111111'; select public.academy_unpublish()",
      );
      assert.equal(await verify(), null);
    } finally {
      await db.end();
    }
  },
);
