import { useState } from "react";
import {
  Plus,
  Copy,
  Share2,
  Trash2,
  Check,
  ShoppingBasket,
  ChevronDown,
} from "lucide-react";
import { groups, units, type Item, type Recipe } from "./data.ts";
import {
  aggregate,
  fa,
  date,
  range,
  qty,
  today,
  resolve,
  newList,
  purchase,
  missing,
  type State,
  type Entry,
  type List,
  type Row,
} from "./model.ts";
import { Num, Counter, Photo, Sheet } from "./ui.tsx";
import { blank, ItemFields } from "./editor.tsx";
export type Props = {
  s: State;
  change: (fn: (s: State) => void, label?: string) => void;
  tell: (m: string) => void;
};
export function Picker({
  s,
  save,
  close,
}: {
  s: State;
  save: (l: List) => void;
  close: () => void;
}) {
  const [type, mode] = useState(0),
    [start, from] = useState(today()),
    [end, to] = useState(today() + 2),
    [dates, pick] = useState<number[]>([]),
    [custom, choose] = useState<Entry[]>([]),
    [name, title] = useState("");
  const days = range(today(), 28),
    selected =
      type === 0 ? range(start, end - start + 1) : type === 1 ? dates : [];
  function patch(r: Recipe, p: Partial<Entry>) {
    choose(custom.map((e) => (e.id === r.id ? { ...e, ...p } : e)));
  }
  const choices = days.map((d) => (
    <option key={d} value={d}>
      {date(d)}
    </option>
  ));
  return (
    <Sheet title="لیست خرید جدید" close={close}>
      <input
        className="wide"
        placeholder="نام لیست (دلخواه)"
        value={name}
        onChange={(e) => title(e.target.value)}
      />
      <div className="tabs">
        {["بازه زمانی", "از برنامه", "از غذاها"].map((x, i) => (
          <button
            key={x}
            className={type === i ? "on" : ""}
            onClick={() => mode(i)}
          >
            {x}
          </button>
        ))}
      </div>
      {type === 0 ? (
        <>
          <div className="wrap">
            {[1, 3, 4, 7].map((n) => (
              <button
                key={n}
                className={
                  start === today() && selected.length === n
                    ? "soft"
                    : "outline"
                }
                onClick={() => {
                  from(today());
                  to(today() + n - 1);
                }}
              >
                {n === 1 ? "امروز" : fa(n) + " روز آینده"}
              </button>
            ))}
          </div>
          <h3>بازه دلخواه</h3>
          <div className="wrap">
            از
            <select
              value={start}
              onChange={(e) => {
                from(+e.target.value);
                to(Math.max(end, +e.target.value));
              }}
            >
              {choices}
            </select>
            تا
            <select value={end} onChange={(e) => to(+e.target.value)}>
              {choices.slice(start - today())}
            </select>
          </div>
          {selected.map((d) => (
            <div className="line" key={d}>
              {date(d)} •{" "}
              {s.plan[d] && !s.plan[d].status
                ? resolve(s.recipes, s.plan[d])?.name
                : "بدون خرید"}
            </div>
          ))}
        </>
      ) : type === 1 ? (
        days.map((d) => {
          const e = s.plan[d];
          return (
            e &&
            !e.status && (
              <label className="line" key={d}>
                <input
                  type="checkbox"
                  checked={dates.includes(d)}
                  onChange={() =>
                    pick(
                      dates.includes(d)
                        ? dates.filter((x) => x !== d)
                        : [...dates, d],
                    )
                  }
                />
                {date(d)} • {resolve(s.recipes, e)?.name}
              </label>
            )
          );
        })
      ) : (
        s.recipes.map((r) => {
          const e = custom.find((e) => e.id === r.id);
          return (
            <div key={r.id} className="line wrap">
              <label className="row">
                <input
                  type="checkbox"
                  checked={!!e}
                  onChange={() =>
                    choose(
                      e
                        ? custom.filter((x) => x !== e)
                        : [...custom, { id: r.id, n: r.servings }],
                    )
                  }
                />
                <Photo r={r} />
                {r.name}
              </label>
              {e && (
                <>
                  <Counter n={e.n!} set={(n) => patch(r, { n })} />
                  {r.variants.length > 0 && (
                    <select
                      value={e.v ?? r.variation}
                      onChange={(ev) => patch(r, { v: +ev.target.value })}
                    >
                      {r.variants.map((v, i) => (
                        <option key={i} value={i}>
                          {v.name}
                        </option>
                      ))}
                    </select>
                  )}
                </>
              )}
            </div>
          );
        })
      )}
      <button
        className="primary wide sticky"
        disabled={!selected.length && !(type === 2 && custom.length)}
        onClick={() =>
          save(
            newList(
              name || "خرید " + fa(s.lists.length + 1),
              selected,
              type === 2 ? custom : [],
            ),
          )
        }
      >
        ساخت لیست خرید
      </button>
    </Sheet>
  );
}
export function StockField({ row, s, change }: Props & { row: Row }) {
  const { key: k, q, u } = row,
    h = s.stock[k];
  const write = (n?: number) =>
    change((a) => {
      if (n == null) delete a.stock[k];
      else a.stock[k] = n;
    }, "موجودی به‌روز شد");
  return (
    <div className="stock">
      <span>
        نیاز<b>{qty(q, u)}</b>
      </span>
      <span>
        در خانه
        <label>
          <Num n={h} set={write} placeholder="؟" /> {units[u]}
        </label>
      </span>
      <span>
        خرید<b>{qty(missing(q, h), u)}</b>
      </span>
      <div className="wrap">
        {["موجود داریم", "مقداری داریم", "نداریم", "بررسی نشده"].map((x, i) => (
          <button
            key={x}
            className={
              (h == null ? 3 : h === 0 ? 2 : h >= q ? 0 : 1) === i ? "soft" : ""
            }
            onClick={(e) => {
              if (i === 1) {
                e.currentTarget
                  .closest(".stock")
                  ?.querySelector("input")
                  ?.focus();
              } else write([q, 0, 0, undefined][i]);
            }}
          >
            {x}
          </button>
        ))}
      </div>
    </div>
  );
}
export function Shop(
  props: Props & { index: number; select: (i: number) => void },
) {
  const { s, change, tell, index, select } = props;
  const [dialog, open] = useState(""),
    [shopping, shop] = useState(false),
    [hide, toggle] = useState(false),
    [extra, write] = useState<Item>(blank()),
    [showRemoved, removed] = useState(false);
  const l = s.lists[index] || s.lists[0];
  const update = (fn: (l: List) => void) =>
    change((a) => fn(a.lists[index] || a.lists[0]));
  const rows = aggregate(s.recipes, s.plan, l);
  const need = (r: Row) => missing(r.q, s.stock[r.key]);
  const amount = (r: Row) => l.adjust[r.key] ?? need(r);
  const done = (r: Row) => !!l.bought[r.key] && !need(r);
  const active = rows.filter((r) => !l.hidden[r.key] && (need(r) || done(r)));
  const count = active.filter(done).length;
  const shown = rows.filter((r) =>
    l.hidden[r.key]
      ? showRemoved
      : (!shopping || active.includes(r)) && !(hide && done(r)),
  );
  const plain = [
    l.name,
    ...active
      .filter((r) => !done(r))
      .map((r) => r.name + " " + qty(amount(r), r.u)),
  ].join("\n");
  async function send(share = false) {
    try {
      if (share && navigator.share) await navigator.share({ text: plain });
      else {
        await navigator.clipboard.writeText(plain);
        tell("لیست کپی شد");
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") open("text");
    }
  }
  return (
    <>
      <div className="between">
        <h2>لیست خرید</h2>
        <button className="soft" onClick={() => open("picker")}>
          <Plus />
          لیست جدید
        </button>
      </div>
      <div className="box">
        <div className="between">
          <select
            value={s.lists.indexOf(l)}
            onChange={(e) => select(+e.target.value)}
          >
            {s.lists.map((l, i) => (
              <option key={i} value={i}>
                {l.name}
              </option>
            ))}
          </select>
          <div className="row">
            <button aria-label="کپی" onClick={() => send()}>
              <Copy />
            </button>
            <button aria-label="اشتراک" onClick={() => send(true)}>
              <Share2 />
            </button>
          </div>
        </div>
        <p>
          {[
            ...l.dates.map((d) => date(d)),
            ...l.custom.map(
              (e) =>
                resolve(s.recipes, e)?.name + " (" + fa(e.n || 2) + " نفر)",
            ),
          ].join("، ")}
        </p>
        <div className="tabs">
          <button
            className={!shopping ? "on" : ""}
            onClick={() => {
              shop(false);
              toggle(false);
            }}
          >
            بررسی موجودی
          </button>
          <button className={shopping ? "on" : ""} onClick={() => shop(true)}>
            <ShoppingBasket />
            حالت خرید
          </button>
        </div>
        {shopping ? (
          <>
            <progress className="wide" max={active.length || 1} value={count} />
            <div className="between">
              {fa(count)} از {fa(active.length)} خریداری شده
              <label>
                <input
                  type="checkbox"
                  checked={hide}
                  onChange={() => toggle(!hide)}
                />{" "}
                پنهان کردن خریده‌ها
              </label>
            </div>
          </>
        ) : (
          <>
            <p>
              مقدارهای خانه بین لیست‌ها مشترک‌اند. «؟» یعنی هنوز بررسی
              نکرده‌اید.
            </p>
            <label>
              <input
                type="checkbox"
                checked={l.optional}
                onChange={() => update((x) => (x.optional = !x.optional))}
              />{" "}
              مواد اختیاری هم حساب شود
            </label>
          </>
        )}
      </div>
      <div className="between">
        <button className="soft" onClick={() => open("item")}>
          <Plus />
          کالای دیگر
        </button>
        {Object.values(l.hidden).some(Boolean) && (
          <button onClick={() => removed(!showRemoved)}>
            {showRemoved ? "پنهان کردن" : "نمایش حذف‌شده‌ها"}
          </button>
        )}
      </div>
      {!shown.length && (
        <div className="box">
          {shopping ? "خریدی باقی نمانده" : "برای این لیست ماده‌ای لازم نیست."}
        </div>
      )}
      <div className="groceries">
        {groups.map(
          (g, i) =>
            shown.some((r) => r.g === i) && (
              <section key={g}>
                <h3>{g}</h3>
                <div className="box">
                  {shown
                    .filter((r) => r.g === i)
                    .map((r) => {
                      const k = r.key,
                        b = l.bought[k] || 0,
                        pack = r.pack,
                        amt = amount(r);
                      return (
                        <div key={k} className="grocery">
                          {l.hidden[k] ? (
                            <button
                              onClick={() => update((x) => delete x.hidden[k])}
                            >
                              بازگردانی {r.name}
                            </button>
                          ) : (
                            <>
                              <div className="between">
                                {shopping && (
                                  <button
                                    role="checkbox"
                                    aria-checked={done(r)}
                                    aria-label={r.name}
                                    className={
                                      "tick " + (done(r) ? "checked" : "")
                                    }
                                    onClick={() =>
                                      change(
                                        (a) =>
                                          purchase(
                                            a.stock,
                                            a.lists[index] || a.lists[0],
                                            k,
                                            done(r) ? 0 : b + amt,
                                          ),
                                        done(r)
                                          ? "خرید لغو شد"
                                          : "به موجودی اضافه شد",
                                      )
                                    }
                                  >
                                    {done(r) && <Check />}
                                  </button>
                                )}
                                <b className="grow">
                                  {r.name}
                                  {r.cooked ? " (پخته)" : ""}
                                </b>
                                {shopping && (
                                  <strong>{qty(done(r) ? b : amt, r.u)}</strong>
                                )}
                                <button
                                  aria-label="حذف"
                                  onClick={() =>
                                    update((x) => (x.hidden[k] = true))
                                  }
                                >
                                  <Trash2 />
                                </button>
                              </div>
                              {!shopping && <StockField {...props} row={r} />}
                              {pack && need(r) > 0 ? (
                                <p>
                                  {fa(Math.ceil(need(r) / pack))} بسته{" "}
                                  {qty(pack, r.u)} • اضافه{" "}
                                  {qty(
                                    Math.ceil(need(r) / pack) * pack - need(r),
                                    r.u,
                                  )}
                                </p>
                              ) : null}
                              <details>
                                <summary>
                                  جزئیات {shopping ? "و ویرایش مقدار" : ""}
                                  <ChevronDown />
                                </summary>
                                {r.parts.map((p, j) => (
                                  <p key={j}>
                                    {p.name} • {qty(p.q, r.u)}
                                  </p>
                                ))}
                                {shopping && (
                                  <>
                                    <p>
                                      نیاز {qty(r.q, r.u)} • موجودی{" "}
                                      {s.stock[k] == null
                                        ? "بررسی نشده"
                                        : qty(s.stock[k], r.u)}
                                    </p>
                                    {!done(r) && (
                                      <label>
                                        مقدار خرید{" "}
                                        <Num
                                          n={amt}
                                          positive
                                          set={(n) =>
                                            update((x) => (x.adjust[k] = n))
                                          }
                                        />{" "}
                                        {units[r.u]}
                                      </label>
                                    )}
                                  </>
                                )}
                                {!!b && (
                                  <button
                                    onClick={() =>
                                      change((a) =>
                                        purchase(
                                          a.stock,
                                          a.lists[index] || a.lists[0],
                                          k,
                                          0,
                                        ),
                                      )
                                    }
                                  >
                                    لغو خرید {qty(b, r.u)}
                                  </button>
                                )}
                              </details>
                            </>
                          )}
                        </div>
                      );
                    })}
                </div>
              </section>
            ),
        )}
      </div>
      {dialog === "picker" && (
        <Picker
          s={s}
          close={() => open("")}
          save={(list) => {
            change((a) => a.lists.push(list));
            select(s.lists.length);
            open("");
            shop(false);
            toggle(false);
          }}
        />
      )}
      {dialog === "item" && (
        <Sheet title="کالای دیگر" close={() => open("")}>
          <ItemFields
            i={extra}
            write={write}
            all={s.recipes.flatMap((r) => r.items)}
          />
          <button
            className="primary wide"
            disabled={!extra.name.trim()}
            onClick={() => {
              update((x) => {
                x.extra.push(extra);
              });
              write(blank());
              open("");
            }}
          >
            افزودن
          </button>
        </Sheet>
      )}
      {dialog === "text" && (
        <Sheet title="متن خرید" close={() => open("")}>
          <textarea readOnly onFocus={(e) => e.target.select()} value={plain} />
        </Sheet>
      )}
    </>
  );
}
