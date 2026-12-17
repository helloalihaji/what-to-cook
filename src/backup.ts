import { type State, type Entry, aggregate, today } from "./model.ts";
import type { Item } from "./data.ts";
import { schedule } from "./planner.ts";
export function restore(raw: string): State {
  if (raw.length > 900000) throw Error("size");
  const x: State = JSON.parse(raw, (key, value) => {
    if (["__proto__", "prototype", "constructor"].includes(key))
      throw Error("key");
    return value;
  });
  function map(m: unknown) {
    return !!m && typeof m === "object" && !Array.isArray(m);
  }
  const validItem = (i: Item) =>
    typeof i.id === "string" &&
    typeof i.name === "string" &&
    Number.isFinite(i.q) &&
    i.q > 0 &&
    Number.isInteger(i.g) &&
    Number.isInteger(i.u);
  const validEntry = (e: Entry) => x.recipes.some((r) => e.id === r.id);
  if (
    !Number.isInteger(x.anchor) ||
    x.anchor > today() + 1 ||
    !Number.isInteger(x.seed) ||
    !(x.people > 0) ||
    !(x.fishGap >= 7) ||
    !map(x.plan) ||
    !map(x.stock) ||
    !x.recipes.length ||
    !x.lists.length
  )
    throw Error("state");
  for (const r of x.recipes) {
    if (
      !r.id ||
      typeof r.name !== "string" ||
      typeof r.en !== "string" ||
      !Array.isArray(r.tags) ||
      !r.items.length ||
      !r.items.every(validItem) ||
      !r.variants.every((v) => v.items.every(validItem)) ||
      !Number.isInteger(r.photo) ||
      !Number.isFinite(r.servings) ||
      !Number.isFinite(r.kcal) ||
      !Number.isFinite(r.grams) ||
      !Number.isFinite(r.prep) ||
      !Number.isFinite(r.cook)
    )
      throw Error("recipe");
  }
  if (
    !Object.values(x.plan).every(validEntry) ||
    !Object.values(x.stock).every(Number.isFinite)
  )
    throw Error("plan");
  for (const l of x.lists) {
    if (
      !map(l.hidden) ||
      !map(l.adjust) ||
      !map(l.bought) ||
      !l.dates.every(Number.isInteger) ||
      !l.custom.every(validEntry) ||
      !l.extra.every(validItem)
    )
      throw Error("list");
    aggregate(x.recipes, x.plan, l);
  }
  schedule(x, today());
  return x;
}
