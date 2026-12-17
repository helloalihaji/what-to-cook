import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { initial } from "../src/model.ts";
import { schedule } from "../src/planner.ts";
import { test, after } from "node:test";
import assert from "node:assert/strict";
const db = new PGlite();
const [a, b, c] = Array.from({ length: 3 }, () => crypto.randomUUID());
await db.exec(`create role anon;create role authenticated;create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('test.uid',true),'')::uuid $$;
insert into auth.users values('${a}'),('${b}'),('${c}');`);
await db.exec(readFileSync("supabase/migrations/0001_households.sql", "utf8"));
async function run(uid, action = "get", payload = {}) {
  await db.exec(
    `reset role;set role ${uid ? "authenticated" : "anon"};set test.uid='${uid || ""}'`,
  );
  return (
    await db.query("select public.lunch($1,$2) as r", [
      action,
      JSON.stringify(payload),
    ])
  ).rows[0].r;
}
after(() => db.close());
test("anonymous and direct reads denied", async () => {
  await assert.rejects(run(null), /permission denied/);
  await run(a);
  await assert.rejects(
    db.query("select * from lunch_private.homes"),
    /permission denied/,
  );
});
test("two devices: seed, join, change, reject stale writes, revoke", async () => {
  const data = initial(21000);
  schedule(data, 21000);
  for (const uid of [a, b, c])
    await run(uid, "save", { ...(await run(uid)), data });
  const { code } = await run(a, "invite");
  await run(b, "join", { code });
  await assert.rejects(run(c, "join", { code }), /Forbidden/);
  const device = await run(b);
  assert.equal(device.house, a);
  device.data.stock.rice = 400;
  await run(b, "save", device);
  await assert.rejects(run(a, "save", device), /Reload/);
  assert.equal((await run(a)).data.stock.rice, 400);
  assert.equal((await run(c)).data.stock.rice, undefined);
  await assert.rejects(run(c, "save", device), /Membership/);
  await run(a, "revoke");
  assert.equal((await run(b)).house, b);
  await assert.rejects(run(b, "save", device), /Membership/);
});
