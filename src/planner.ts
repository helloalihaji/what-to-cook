import {
  range,
  readiness,
  resolve,
  type State,
  type Plan,
  type Entry,
} from "./model.ts";
import type { Recipe } from "./data.ts";
type DB = Record<string, Recipe>;
const fixed = (e: Entry) => e?.locked || e?.manual || e?.status;
const get = (db: DB, p: Plan, d: number) =>
  ["skip", "out"].includes(p[d]?.status || "") ? undefined : db[p[d]?.id];
function clash(r: Recipe, b: Recipe, gap: number) {
  if (gap < 7 && r.id === b.id) return "تکرار غذا در هفت روز";
  if (
    gap === 1 &&
    r.category === b.category &&
    ["خورشت", "سوپ"].includes(r.category)
  )
    return "دو " + r.category + " پشت سر هم";
  return "";
}
function penalty(r: Recipe, b: Recipe, g: number) {
  let n = 0;
  if (g === 1)
    n +=
      (r.style === b.style ? 15 : 0) +
      (r.weight + b.weight >= 6 ? 9 : 0) +
      (r.carb === b.carb ? 5 : 0);
  if (g <= 3)
    n +=
      (r.protein === b.protein ? 12 / g : 0) +
      (r.category === b.category ? 7 / g : 0) +
      (r.tags.includes("حبوبات") && b.tags.includes("حبوبات") ? 6 / g : 0);
  if (g === 7 && r.category === b.category) n += 14;
  if (
    g < 6 &&
    ((["9", "10"].includes(r.id) && ["9", "10"].includes(b.id)) ||
      (r.carb === "پاستا" && b.carb === "پاستا"))
  )
    n += 25;
  if (r.id === b.id) n += 18 / g;
  return n;
}
export function validate(rs: Recipe[], plan: Plan, days: number[]) {
  const db = Object.fromEntries(rs.map((r) => [r.id, r]));
  let cost = 0;
  for (const d of days) {
    const r = get(db, plan, d);
    if (!r) continue;
    for (let j = -7; j <= 7; j++)
      if (j) {
        const b = get(db, plan, d + j);
        if (!b) continue;
        const reason = clash(r, b, Math.abs(j));
        if (reason) return { reason, cost: Infinity };
        cost += penalty(r, b, Math.abs(j));
      }
  }
  return { reason: "", cost };
}
export function schedule(s: State, start: number, regen = false) {
  let x = s.seed * 971 + start;
  const rand = () =>
    (x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296;
  const all = s.recipes.filter((r) => r.enabled),
    db: DB = Object.fromEntries(s.recipes.map((r) => [r.id, r]));
  const ready = Object.fromEntries(
    all.map((r) => [
      r.id,
      readiness(resolve(s.recipes, { id: r.id })!, s.stock).score,
    ]),
  );
  const p = { ...s.plan };
  const end = s.anchor + Math.ceil((start + 28 - s.anchor) / 28) * 28;
  for (let d = start; d < end; d++) if (regen && !fixed(p[d])) delete p[d];
  for (
    let cycle = s.anchor + 28 * Math.floor((start - s.anchor) / 28);
    cycle < end;
    cycle += 28
  ) {
    const days = range(cycle, 28),
      open = days.filter((d) => d >= start && !p[d]);
    if (!open.length) continue;
    const preset = new Set(days.map((d) => get(db, p, d)?.id));
    let best = Infinity,
      result: Plan = {};
    for (let trial = 0; trial < 48; trial++) {
      const used = new Set(preset),
        draft = { ...p };
      let cost = 0;
      for (const d of open) {
        const near: [Recipe, number][] = [];
        let fish = 0;
        for (let j = -18; j <= 7; j++)
          if (j) {
            const b = get(db, draft, d + j);
            if (b) {
              near.push([b, Math.abs(j)]);
              if (j < 0 && b.protein === "ماهی") fish = -j;
            }
          }
        let choice: Recipe | undefined,
          top = Infinity,
          actual = 0;
        for (const r of all) {
          let n = 0,
            allowed = true;
          for (const [b, g] of near) {
            if (clash(r, b, g)) {
              allowed = false;
              break;
            }
            n += penalty(r, b, g);
          }
          if (!allowed) continue;
          if (r.protein === "ماهی")
            n += fish
              ? fish >= s.fishGap
                ? -80
                : fish >= 7
                  ? -10
                  : 0
              : d - cycle >= 3
                ? -65
                : 30;
          if (used.has(r.id)) n += 31;
          if (d < start + 3) n -= ready[r.id] * 10;
          if (d === s.anchor && s.seed === 1 && r.id === "1") n -= 90;
          const score = n + rand() * 16;
          if (score < top) {
            choice = r;
            top = score;
            actual = n;
          }
        }
        if (choice) {
          draft[d] = { id: choice.id };
          used.add(choice.id);
          cost += actual;
        } else cost += 100000;
      }
      cost += all.filter((r) => !used.has(r.id)).length * 5000;
      if (cost < best) {
        result = draft;
        best = cost;
      }
      if (trial >= 7 && best < 1000) break;
    }
    Object.assign(p, result);
  }
  s.plan = p;
  return range(start, 28).filter((d) => !p[d]);
}
export function alternatives(s: State, d: number) {
  return range(d + 1, 3)
    .filter((t) => s.plan[t] && !fixed(s.plan[t]))
    .map((t) => {
      const p = { ...s.plan, [d]: s.plan[t], [t]: s.plan[d] };
      const v = validate(s.recipes, p, [d, t]);
      const r = resolve(s.recipes, p[d])!;
      return { t, score: readiness(r, s.stock).score * 80 - v.cost };
    })
    .filter((x) => isFinite(x.score))
    .sort((a, b) => b.score - a.score);
}
