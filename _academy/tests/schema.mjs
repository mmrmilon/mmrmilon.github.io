import { test } from "node:test";
import assert from "node:assert/strict";
import { progress } from "../lib/schema.ts";
test("imports legacy version 1 backups and rejects malformed progress", () => {
  const legacy = {
    theme: "dark",
    version: 1,
    grades: Array(6).fill(0),
    weeks: Array.from({ length: 16 }, () => ({
      score: 0,
      done: Array(5).fill(false),
      skill: 1,
      hours: 1.25,
      notes: "prior work",
    })),
  };
  assert.deepEqual(progress.parse(legacy), legacy);
  for (const patch of [
    { weeks: [] },
    { lastWeek: 16 },
    { version: 2 },
    { theme: "system" },
    { owner: "someone else" },
  ])
    assert.equal(progress.safeParse({ ...legacy, ...patch }).success, false);
  legacy.weeks[0].hours = -1;
  assert.equal(progress.safeParse(legacy).success, false);
});
