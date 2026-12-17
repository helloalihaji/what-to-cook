import test from "node:test";
import assert from "node:assert/strict";
import { seed, parse } from "../src/data.ts";
import {
  initial,
  range,
  newList,
  normalize,
  aggregate,
  missing,
  resolve,
  purchase,
  cook,
  readiness,
  date,
} from "../src/model.ts";
import { schedule, validate, alternatives } from "../src/planner.ts";
const start = 21003;
function home() {
  const s = initial(start);
  schedule(s, start);
  return s;
}
const list = (...ids) =>
  newList(
    "",
    [],
    ids.map((id) => ({ id })),
  );
test("21 complete, uniquely identified and photographed approved recipes for two", () => {
  assert.equal(seed.length, 21);
  assert.equal(new Set(seed.map((r) => r.id)).size, 21);
  for (const r of seed)
    assert.ok(
      r.name &&
        r.en &&
        r.photo &&
        r.items.length >= 5 &&
        r.servings === 2 &&
        r.steps &&
        r.items.every((i) => i.q > 0),
    );
});
test("deterministic until regenerated", () => assert.deepEqual(home(), home()));
test("28 days, coverage and rolling constraints across two cycles and 20 start dates", () => {
  for (let n = 0; n < 20; n++) {
    const s = initial(n);
    schedule(s, n);
    assert.equal(Object.keys(s.plan).length, 28);
    schedule(s, n + 28);
    const meals = range(n, 56).map((d) => resolve(s.recipes, s.plan[d]));
    assert.equal(validate(s.recipes, s.plan, range(n, 56)).reason, "");
    for (const offset of [0, 28])
      assert.equal(
        new Set(meals.slice(offset, offset + 28).map((r) => r.id)).size,
        21,
      );
    for (let d = 0; d < 7; d++)
      assert.ok(
        new Set(range(0, 4).map((k) => meals[d + 7 * k].category)).size > 1,
      );
    for (let d = 0; d <= 46; d++)
      assert.ok(meals.slice(d, d + 10).some((r) => r.protein === "ماهی"));
  }
});
test("manual, completed, locked and past survive regeneration", () => {
  const s = home();
  s.plan[start + 2].locked = true;
  s.plan[start + 3].status = "done";
  s.plan[start + 4].manual = true;
  const p = structuredClone(s.plan);
  s.seed++;
  schedule(s, start + 1, true);
  for (const offset of [0, 2, 3, 4])
    assert.deepEqual(s.plan[start + offset], p[start + offset]);
  assert.notDeepEqual(s.plan[start + 8], undefined);
  assert.notDeepEqual(s.plan, p);
});
test("infeasible schedules report open dates", () => {
  const s = home();
  s.recipes.forEach((r) => (r.enabled = r.id === "1"));
  assert.ok(schedule(s, start, true).length);
});
test("enabled custom recipes included, disabled excluded, quantities editable", () => {
  const s = home();
  s.recipes[0].enabled = false;
  s.recipes.push({ ...s.recipes[0], id: "added", enabled: true });
  schedule(s, start, true);
  const ids = Object.values(s.plan).map((e) => e.id);
  assert.ok(ids.includes("added") && !ids.includes("5"));
  s.recipes.at(-1).items[0].q = 999;
  assert.equal(
    aggregate(s.recipes, {}, list("added")).find((i) => i.id === "lentil").q,
    999,
  );
});
for (const n of [3, 4, 7])
  test("shopping range " + n, () => {
    const s = home(),
      d = range(start, n),
      rows = aggregate(seed, s.plan, newList("", d));
    assert.deepEqual(
      rows,
      aggregate(seed, {}, list(...d.map((k) => s.plan[k].id))),
    );
    assert.equal(rows.find((i) => i.id === "salt").q, 3 * n);
  });
test("nonconsecutive selection excludes middle", () => {
  const s = home();
  const rows = aggregate(seed, s.plan, newList("", [start, start + 2]));
  assert.deepEqual(
    rows,
    aggregate(seed, {}, list(s.plan[start].id, s.plan[start + 2].id)),
  );
});
test("library independent, canonical totals, cuts and contribution breakdown", () => {
  const rows = aggregate(seed, {}, list("3", "1", "2")),
    get = (id) => rows.find((r) => r.id === id);
  assert.equal(get("rice").q, 380);
  assert.equal(get("rice").parts.length, 2);
  assert.equal(get("beef").q, 250);
  assert.equal(get("mince").q, 250);
  assert.equal(get("leg").q, 500);
});
test("grams, kg, ml, L, forms, incompatible units", () => {
  const l = newList("");
  l.extra = parse("rice1 rice500 milk1 milk250 rice3 rice8");
  l.extra[0].u = 1;
  l.extra[2].u = 3;
  l.extra[4].u = 6;
  l.extra[5].cooked = true;
  const rows = aggregate(seed, {}, l);
  assert.deepEqual(
    rows.map((r) => r.q).sort((x, y) => x - y),
    [3, 8, 1250, 1500],
  );
});
test("unknown inventory, zero and surplus", () => {
  assert.equal(missing(400), 400);
  assert.equal(missing(400, 0), 400);
  assert.equal(missing(800, 300), 500);
  assert.equal(missing(100, 800), 0);
});
test("serving scale and side choice", () => {
  const l = list("18");
  l.custom[0].n = 4;
  l.custom[0].v = 1;
  const rows = aggregate(seed, {}, l);
  assert.equal(rows.find((i) => i.id === "mush").q, 400);
  assert.ok(!rows.some((i) => i.id === "potato"));
});
test("swap recalculates shopping and prioritizes known stock", () => {
  const s = home(),
    l = newList("", [start]),
    before = aggregate(seed, s.plan, l);
  const t = alternatives(s, start)[0].t;
  for (const row of aggregate(seed, s.plan, newList("", [t])))
    s.stock[row.key] = row.q;
  assert.equal(alternatives(s, start)[0].t, t);
  [s.plan[start], s.plan[t]] = [s.plan[t], s.plan[start]];
  assert.notDeepEqual(aggregate(seed, s.plan, l), before);
  assert.equal(readiness(resolve(seed, s.plan[start]), s.stock).score, 1);
});
test("overlapping lists, reload, undo, confirmed cooking only once", () => {
  const s = home(),
    l = s.lists[0],
    k = "rice/0/0",
    second = newList("", [start]);
  purchase(s.stock, l, k, 500);
  purchase(s.stock, l, k, 500);
  assert.equal(JSON.parse(JSON.stringify(s)).lists[0].bought[k], 500);
  const needs = () =>
    aggregate(seed, s.plan, second).find((r) => r.key === k).q;
  assert.equal(missing(needs(), s.stock[k]), 0);
  assert.equal(s.stock[k], 500);
  purchase(s.stock, l, k, 0);
  assert.equal(s.stock[k], 0);
  purchase(s.stock, l, k, 500);
  cook(s, start);
  cook(s, start);
  assert.equal(s.stock[k], 300);
  assert.equal(aggregate(seed, s.plan, second).length, 0);
});
test("Persian dates and numerals", () => assert.match(date(start), /[۰-۹]/));
test("reopen restores only the amount actually deducted and is idempotent", async () => {
  const { reopen } = await import("../src/model.ts");
  const s = home(),
    k = "rice/0/0";
  s.stock[k] = 100;
  cook(s, start);
  assert.equal(s.stock[k], 0);
  reopen(s, start);
  reopen(s, start);
  assert.equal(s.stock[k], 100);
});
test("migrate snapshot and reject invalid files", async () => {
  const { restore } = await import("../src/backup.ts");
  const { today } = await import("../src/model.ts");
  const s = initial(today());
  schedule(s, today());
  assert.deepEqual(restore(JSON.stringify(s)), s);
  assert.throws(() => restore("{}"));
  assert.throws(() => restore('{"__proto__":true}'));
});
