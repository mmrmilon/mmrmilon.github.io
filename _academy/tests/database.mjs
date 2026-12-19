import { PGlite } from "@electric-sql/pglite";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
test("PostgreSQL enforces free enrollment, owner isolation, revisions and revocation", async () => {
  const db = new PGlite();
  const alice = "11111111-1111-4111-8111-111111111111",
    bob = "22222222-2222-4222-8222-222222222222";
  await db.exec(`
create schema auth;
create role anon;
create role authenticated;
grant usage on schema auth to authenticated;
create table auth.users(id uuid primary key);
insert into auth.users values ('${alice}'),('${bob}');
create function auth.uid() returns uuid language sql stable as $$ select current_setting('test.uid')::uuid $$;
`);
  await db.exec(readFileSync("supabase/migrations/001_academy.sql", "utf8"));
  await db.exec(`insert into courses values ('paid','premium',false,true);
 set role anon`);
  await assert.rejects(db.query("select * from enrollments"));
  await db.exec(`set role authenticated; set test.uid='${alice}'`);
  await assert.rejects(
    db.query("insert into enrollments(course) values ('paid')"),
  );
  await db.query("insert into enrollments(course) values ('fde')");
  await assert.rejects(db.query("update enrollments set active=false"));
  const write =
    "update enrollments set progress='{}' where revision=0 returning revision";
  assert.deepEqual((await db.query(write)).rows, [{ revision: 1 }]);
  assert.equal((await db.query(write)).rows.length, 0);
  await db.exec(`set test.uid='${bob}'`);
  assert.equal((await db.query("select * from enrollments")).rows.length, 0);
  assert.equal(
    (await db.query("update enrollments set progress='{}'")).affectedRows,
    0,
  );
  await db.exec(
    `insert into enrollments(course) values ('fde'); reset role; update enrollments set active=false where learner='${bob}'; set role authenticated`,
  );
  assert.equal((await db.query("select * from enrollments")).rows.length, 0);
  await db.close();
});
