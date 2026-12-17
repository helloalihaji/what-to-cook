import { seed, units, type Item, type Recipe } from "./data.ts";
export type Entry = {
  id: string;
  n?: number;
  v?: number;
  locked?: boolean;
  consumed?: Stock;
  manual?: boolean;
  status?: "done" | "skip" | "out";
};
export type Plan = Record<number, Entry>;
export type List = {
  name: string;
  dates: number[];
  custom: Entry[];
  extra: Item[];
  optional: boolean;
  bought: Record<string, number>;
  adjust: Record<string, number>;
  hidden: Record<string, boolean>;
};
export type Stock = Record<string, number>;
export const newList = (
  name: string,
  dates: number[] = [],
  custom: Entry[] = [],
): List => ({
  name,
  dates,
  custom,
  extra: [],
  optional: false,
  bought: {},
  adjust: {},
  hidden: {},
});
export const range = (start: number, len: number) =>
  Array.from({ length: len }, (_, i) => start + i);
export const today = () => Math.floor((Date.now() + 4 * 3600000) / 86400000);
export const date = (day: number, withYear = false) =>
  new Date(day * 86400000).toLocaleDateString("fa-IR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: withYear ? "numeric" : undefined,
    timeZone: "UTC",
  });
export const fa = (n: number) =>
  n.toLocaleString("fa-IR", { maximumFractionDigits: 4 });
export function resolve(recipes: Recipe[], e: Entry) {
  const r = recipes.find((x) => x.id === e?.id);
  if (!r) return;
  const v = r.variants[e.v ?? r.variation];
  return {
    ...r,
    servings: e.n ?? r.servings,
    photo: v?.photo ?? r.photo,
    side: v?.name ?? r.side,
    steps: r.steps + " " + (v?.steps || ""),
    items: [...r.items, ...(v?.items || [])],
  };
}
export function normalize(i: Item) {
  const k = i.u === 1 || i.u === 3;
  const u = k ? i.u - 1 : i.u;
  return {
    ...i,
    u,
    q: i.q * (k ? 1000 : 1),
    pack: i.pack && i.pack * (k ? 1000 : 1),
    key: [i.id, u, i.cooked ? 1 : 0].join("/"),
  };
}
export const qty = (q: number, u: number) =>
  q >= 1000 && [0, 2].includes(u)
    ? fa(q / 1000) + " " + units[u + 1]
    : fa(q) + " " + units[u];
export const missing = (q: number, have?: number) =>
  Math.max(0, +(q - (have ?? 0)).toFixed(5));
export type Row = ReturnType<typeof normalize> & {
  parts: { name: string; q: number }[];
};
export function aggregate(rs: Recipe[], plan: Plan, l: List) {
  const rows = new Map<string, Row>();
  function add(item: Item, name: string, factor: number) {
    const i = normalize(item);
    const row = rows.get(i.key) ?? ({ ...i, q: 0, parts: [] } as Row);
    row.q += i.q * factor;
    if (!row.pack && i.pack) row.pack = i.pack;
    row.parts.push({ name, q: i.q * factor });
    rows.set(i.key, row);
  }
  for (const e of [...l.dates.map((d) => plan[d]), ...l.custom]) {
    if (!e || e.status) continue;
    const r = resolve(rs, e);
    if (r)
      for (const i of r.items)
        if (!i.opt || l.optional) add(i, r.name, r.servings / 2);
  }
  l.extra.forEach((i) => add(i, "خرید دیگر", 1));
  return [...rows.values()].sort((a, b) => a.g - b.g);
}
export function readiness(r: Recipe, stock: Stock) {
  const rows = aggregate(
    [r],
    {},
    newList("", [], [{ id: r.id, n: r.servings, v: -1 }]),
  );
  const known = rows.filter((i) => stock[i.key] != null).length;
  const full = rows.filter((i) => !missing(i.q, stock[i.key])).length;
  return {
    text:
      full === rows.length
        ? "مواد آماده است"
        : known
          ? fa(full) + " از " + fa(rows.length) + " موجود"
          : "بررسی نشده",
    score: rows.length ? (full * 2 - known) / rows.length : 0,
    full,
    total: rows.length,
  };
}
export function changeStock(stock: Stock, k: string, amount: number) {
  stock[k] = Math.max(0, +((stock[k] || 0) + amount).toFixed(5));
}
export function cook(s: State, d: number) {
  const e = s.plan[d];
  if (!e || e.status) return;
  e.consumed = {};
  for (const row of aggregate(s.recipes, s.plan, newList("", [d]))) {
    if (s.stock[row.key] != null) {
      e.consumed[row.key] = Math.min(row.q, s.stock[row.key]);
      changeStock(s.stock, row.key, -row.q);
    }
  }
  e.status = "done";
}
export function purchase(stock: Stock, l: List, k: string, amount: number) {
  changeStock(stock, k, amount - (l.bought[k] || 0));
  if (amount) l.bought[k] = amount;
  else delete l.bought[k];
  delete l.adjust[k];
}
export type State = {
  recipes: Recipe[];
  plan: Plan;
  anchor: number;
  seed: number;
  stock: Stock;
  lists: List[];
  people: number;
  fishGap: number;
};
export function initial(day: number): State {
  return {
    recipes: structuredClone(seed),
    plan: {},
    anchor: day,
    seed: 1,
    stock: {},
    lists: [newList("خرید خانه", range(day, 3))],
    people: 2,
    fishGap: 9,
  };
}

export function reopen(s: State, d: number) {
  const e = s.plan[d];
  if (e?.status === "done")
    for (const [k, n] of Object.entries(e.consumed || {}))
      changeStock(s.stock, k, n);
  if (e) {
    delete e.status;
    delete e.consumed;
  }
}
