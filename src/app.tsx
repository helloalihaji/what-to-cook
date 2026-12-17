import { restore } from "./backup.ts";
import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  House,
  CalendarDays,
  ShoppingBasket,
  BookOpen,
  Settings2,
  CalendarRange,
  Sun,
  Check,
  ArrowRightLeft,
  Ellipsis,
  Clock3,
  ShoppingCart,
  ChevronLeft,
  Lock,
  RefreshCw,
  Plus,
  Leaf,
  History,
  Users,
  Download,
  PenLine,
  Utensils,
  CalendarSync,
  RotateCcw,
  SkipForward,
  LockOpen,
  Salad,
  Search,
  CookingPot,
  ClipboardList,
  ChevronDown,
} from "lucide-react";
import "@fontsource-variable/vazirmatn";
import "./style.css";
import { Gate, client, cacheKey, request } from "./backend.tsx";
import { useHome } from "./sync.ts";
import { type Recipe } from "./data.ts";
import {
  date,
  fa,
  today,
  range,
  resolve,
  readiness,
  newList,
  aggregate,
  cook,
  reopen,
  qty,
  type Plan,
  type Entry,
  type State,
} from "./model.ts";
import { alternatives, validate, schedule } from "./planner.ts";
import { Feedback, Sheet, Counter, Photo, Meta } from "./ui.tsx";
import { Editor } from "./editor.tsx";
import { Shop, StockField } from "./shop.tsx";
const nav = ["امروز", "برنامه غذایی", "لیست خرید", "غذاها"];
const icons = [House, CalendarDays, ShoppingBasket, BookOpen];
const statuses = { done: "پخته شد", skip: "حذف وعده", out: "غذا بیرون" };
function App() {
  const { view, change, busy, msg, tell, offline, back } = useHome();
  const [tab, go] = useState(0),
    [modal, open] = useState(""),
    [day, setDay] = useState(today),
    [selected, select] = useState<number[]>([]),
    [length, len] = useState(7),
    [id, pick] = useState(""),
    [query, search] = useState(""),
    [index, setIndex] = useState(() =>
      Number(localStorage.getItem("activeList") || 0),
    ),
    [target, move] = useState(today),
    [invite, code] = useState(""),
    [now, reset] = useState(today);
  useEffect(() => localStorage.setItem("activeList", String(index)), [index]);
  const [pending, hold] = useState<{ patch: Plan; reason: string }>();
  useEffect(() => {
    const t = setInterval(() => reset(today()), 30000);
    return () => clearInterval(t);
  }, []);
  if (!view)
    return (
      <main className="loading">
        <img src={import.meta.env.BASE_URL + "pot.svg"} />
        <h2>
          {msg || (offline ? "اتصال به خانه برقرار نشد" : "در حال آماده‌سازی…")}
        </h2>
        {(offline || msg) && (
          <button onClick={() => location.reload()}>تلاش دوباره</button>
        )}
      </main>
    );
  const s = view.data,
    rs = s.recipes,
    plan = s.plan,
    days = range(now, 28),
    entry = plan[day],
    current = plan[now];
  const at = (d: number) => resolve(rs, plan[d]);
  const r = id
      ? modal === "edit"
        ? rs.find((r) => r.id === id)
        : resolve(rs, { id })
      : at(day),
    meal = at(now);
  const ready = (r: Recipe) => readiness(r, s.stock);
  const close = () => open("");
  function navTo(n: number) {
    go(n);
    close();
    window.scrollTo(0, 0);
  }
  function show(d: number, page = "detail") {
    setDay(d);
    pick("");
    open(page);
    move(d === now ? now + 1 : now);
  }
  function library(r: Recipe, page = "detail") {
    pick(r.id);
    open(page);
  }
  function save(fn: (a: State) => void, label?: string) {
    change(fn, label);
    close();
  }
  function patch(p: Plan, force = false) {
    const changed = Object.keys(p).map(Number);
    const reason = validate(rs, { ...plan, ...p }, changed).reason;
    if (reason && !force) {
      hold({ patch: p, reason });
      open("conflict");
      return;
    }
    save((a) => Object.assign(a.plan, p), "برنامه به‌روز شد");
  }
  function swap(t: number, onlyMove = false) {
    if (plan[t]?.status === "done") {
      tell("وعده مقصد پخته شده است. روز دیگری را انتخاب کنید.");
      return;
    }
    if (plan[t]?.locked) {
      tell("ابتدا قفل وعده مقصد را باز کنید.");
      return;
    }
    patch({
      [day]:
        onlyMove || !plan[t]
          ? { ...entry, status: "skip", manual: true }
          : { ...plan[t], manual: true },
      [t]: { ...entry, manual: true },
    });
  }
  function list(dates: number[], custom: Entry[] = [], append = false) {
    change((a) => {
      if (append) {
        const l = a.lists[index] || a.lists[0];
        l.dates = [...new Set([...l.dates, ...dates])];
        l.custom.push(...custom);
      } else
        a.lists.push(newList("خرید " + fa(a.lists.length + 1), dates, custom));
    }, "لیست خرید به‌روز شد");
    if (!append) setIndex(s.lists.length);
    select([]);
    navTo(2);
  }
  function saveRecipe(value: Recipe) {
    save((a) => {
      if (!a.recipes.some((b) => b.id === value.id)) a.recipes.push(value);
      else a.recipes = a.recipes.map((b) => (b.id === value.id ? value : b));
      if (!value.enabled)
        for (const d of Object.keys(a.plan)
          .map(Number)
          .filter((d) => d >= now)) {
          const e = a.plan[d];
          if (e?.id === value.id && !e.locked && !e.status && !e.manual)
            delete a.plan[d];
        }
      schedule(a, now);
    });
  }
  function card(d: number, mini = false) {
    const b = at(d),
      e = plan[d];
    if (!b)
      return (
        <button key={d} className="box" onClick={() => show(d, "replace")}>
          {date(d)} • انتخاب غذا
        </button>
      );
    const status = e.status ? statuses[e.status] : ready(b).text;
    return (
      <div key={d} className={"card " + (mini ? "mini" : "")}>
        {!mini && !e.status && (
          <input
            type="checkbox"
            aria-label={date(d)}
            checked={selected.includes(d)}
            onChange={() =>
              select(
                selected.includes(d)
                  ? selected.filter((x) => x !== d)
                  : [...selected, d],
              )
            }
          />
        )}
        <button onClick={() => show(d)}>
          <Photo r={b} />
          <div className="grow">
            <small>
              {d === now + 1
                ? "فردا"
                : d === now
                  ? "امروز"
                  : date(d).split(" ")[0]}
              {!mini && " • " + date(d).split(" ").slice(1).join(" ")}
              {e.locked && <Lock size={14} />}
            </small>
            <b>{b.name}</b>
            <span className="sub">
              <Clock3 />
              {fa(mini ? b.prep + b.cook : b.prep)} دقیقه
              {!mini
                ? " آماده‌سازی • " + b.category
                : e.status
                  ? " • " + status
                  : ""}
            </span>
            {!mini && (
              <small>
                {e.status ? "✓ " : ""}
                {status}
              </small>
            )}
          </div>
          <ChevronLeft />
        </button>
      </div>
    );
  }
  const week = days
    .slice(0, 7)
    .filter((d) => !["skip", "out"].includes(plan[d]?.status || ""))
    .map(at)
    .filter(Boolean) as Recipe[];
  const fish = week.filter((b) => b.protein === "ماهی").length;
  const props = { s, change, tell };
  const conflicts = days.filter(
    (d) =>
      !plan[d] ||
      (!at(d)?.enabled &&
        (plan[d]?.locked || plan[d]?.manual) &&
        !plan[d]?.status),
  );
  const frozen = entry?.locked || !!entry?.status;
  return (
    <>
      <main>
        <header>
          <button className="brand" onClick={() => navTo(0)}>
            <img src={import.meta.env.BASE_URL + "pot.svg"} />
            چی بپزیم؟
          </button>
          <div className="row">
            <span className="date">
              <CalendarRange />
              {date(now, true)}
            </span>
            <button
              className="circle"
              aria-label="تنظیمات"
              onClick={() => open("settings")}
            >
              <Settings2 />
            </button>
          </div>
        </header>
        {!client && (
          <small style={{ marginBottom: 12 }}>
            ذخیره فقط روی این دستگاه • همگام‌سازی فعال نیست
          </small>
        )}
        {offline && (
          <p className="notice">آفلاین • نمایش آخرین نسخه ذخیره‌شده</p>
        )}
        {!!conflicts.length && (
          <button className="notice" onClick={() => navTo(1)}>
            برای {fa(conflicts.length)} روز برنامه سازگار پیدا نشد. غذایی فعال
            کنید، قفل را بردارید یا دستی انتخاب کنید.
          </button>
        )}
        {tab === 0 && (
          <>
            {meal ? (
              <article className="hero">
                <button className="heroPhoto" onClick={() => show(now)}>
                  <Photo r={meal} />
                </button>
                <section className="info">
                  <div className="between">
                    <span className="sun">
                      <Sun />
                      ناهار امروز
                    </span>
                    <button
                      aria-label="گزینه‌های غذا"
                      className="circle"
                      onClick={() => show(now, "options")}
                    >
                      <Ellipsis />
                    </button>
                  </div>
                  <h1>{meal.name}</h1>
                  <Meta r={meal} />
                  <div className="ingredients">
                    <div className="between">
                      <button
                        onClick={() => show(now)}
                        aria-label="مشاهده مواد اولیه"
                      >
                        مواد اولیه
                        <ChevronLeft />
                      </button>
                      <small>
                        <span
                          className={"dot " + (ready(meal).full ? "green" : "")}
                        />
                        {ready(meal).text}
                      </small>
                    </div>
                    <button className="summary" onClick={() => show(now)}>
                      {meal.items
                        .filter((x) => !x.opt)
                        .slice(0, 4)
                        .map((x) => x.name)
                        .join("، ")}
                      {meal.items.filter((x) => !x.opt).length > 4
                        ? " و " +
                          fa(meal.items.filter((x) => !x.opt).length - 4) +
                          " مورد دیگر"
                        : ""}
                    </button>
                  </div>
                  <div className="actions">
                    <button
                      className="primary"
                      onClick={() =>
                        current.status
                          ? show(now, "options")
                          : change(
                              (a) => cook(a, now),
                              "پخت ثبت شد و موجودی به‌روز شد",
                            )
                      }
                    >
                      <Check />
                      {current.status ? statuses[current.status] : "پختم"}
                    </button>
                    <button
                      className="outline"
                      onClick={() =>
                        show(
                          now,
                          current.locked || current.status ? "options" : "swap",
                        )
                      }
                    >
                      <ArrowRightLeft />
                      جابه‌جایی غذا
                    </button>
                    <button
                      className="outline cart"
                      aria-label="اضافه به لیست خرید"
                      onClick={() =>
                        current.status
                          ? list(
                              [],
                              [{ id: current.id, n: current.n, v: current.v }],
                              true,
                            )
                          : list([now], [], true)
                      }
                    >
                      <ShoppingCart />
                    </button>
                  </div>
                </section>
              </article>
            ) : (
              <button className="box wide" onClick={() => show(now, "replace")}>
                انتخاب ناهار امروز
              </button>
            )}
            <div className="between heading">
              <h2>روزهای بعد</h2>
              <button onClick={() => navTo(1)}>
                برنامه کامل
                <ChevronLeft />
              </button>
            </div>
            <div className="upcoming">
              {days.slice(1, 4).map((d) => card(d, true))}
            </div>
          </>
        )}
        {tab === 1 && (
          <>
            <div className="between">
              <h2>برنامه غذایی</h2>
              <button
                className="soft"
                onClick={() =>
                  change((a) => {
                    a.seed++;
                    schedule(a, now, true);
                  }, "برنامه تازه شد")
                }
              >
                <RefreshCw />
                چیدن دوباره
              </button>
            </div>
            <div className="tabs">
              {[1, 3, 4, 7, 28].map((n) => (
                <button
                  key={n}
                  className={length === n ? "on" : ""}
                  onClick={() => len(n)}
                >
                  {n === 1 ? "امروز" : fa(n) + " روز"}
                </button>
              ))}
            </div>
            <div className="between">
              <p>وعده‌ها را برای خرید تیک بزنید.</p>
              <button onClick={() => open("nutrition")}>
                <Leaf />
                تنوع هفته
              </button>
            </div>
            <div className="calendar">
              {days.slice(0, length).map((d) => card(d))}
            </div>
            {!!selected.length && (
              <button
                className="primary wide float"
                onClick={() => list(selected)}
              >
                <ShoppingCart />
                خرید برای {fa(selected.length)} وعده
              </button>
            )}
          </>
        )}
        {tab === 2 && <Shop {...props} index={index} select={setIndex} />}
        {tab === 3 && (
          <>
            <div className="between">
              <h2>غذاها</h2>
              <button
                className="soft"
                onClick={() => {
                  pick("new");
                  open("edit");
                }}
              >
                <Plus />
                غذای جدید
              </button>
            </div>
            <label className="search">
              <Search />
              <input
                placeholder="جست‌وجوی غذا یا مواد اولیه"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            </label>
            <div className="library">
              {rs
                .filter((b) =>
                  (b.name + b.en + b.items.map((i) => i.name).join())
                    .toLowerCase()
                    .replaceAll("‌", "")
                    .includes(query.toLowerCase().replaceAll("‌", "")),
                )
                .map((b) => (
                  <button key={b.id} onClick={() => library(b)}>
                    <Photo r={b} />
                    <b>{b.name}</b>
                    <small>
                      {b.enabled ? b.category : "غیرفعال"} •{" "}
                      {fa(b.prep + b.cook)} دقیقه
                    </small>
                  </button>
                ))}
            </div>
          </>
        )}
      </main>
      <nav>
        {nav.map((name, i) => {
          const Icon = icons[i];
          return (
            <button
              key={name}
              aria-current={tab === i ? "page" : undefined}
              onClick={() => navTo(i)}
            >
              <Icon />
              {name}
            </button>
          );
        })}
      </nav>
      {modal === "detail" && r && (
        <Sheet title={r.name} close={close}>
          <Photo r={r} />
          <Meta r={r} />
          <div className="between">
            <button
              onClick={() =>
                library(
                  rs.find((b) => b.id === r.id)!,
                  "edit",
                )
              }
            >
              <PenLine />
              ویرایش غذا
            </button>
            {!id && day >= now && (
              <button onClick={() => open("options")}>
                <CalendarSync />
                تغییر وعده
              </button>
            )}
          </div>
          <div className="between">
            <h3>مواد اولیه</h3>
            <Counter
              n={r.servings}
              set={(n) =>
                change((a) => {
                  if (id) a.recipes.find((b) => b.id === id)!.servings = n;
                  else Object.assign(a.plan[day], { n, manual: true });
                })
              }
            />
          </div>
          {!!r.variants.length && (
            <select
              className="wide"
              value={id ? r.variation : (entry.v ?? r.variation)}
              onChange={(ev) => {
                const v = +ev.target.value;
                change((a) => {
                  if (id) a.recipes.find((b) => b.id === id)!.variation = v;
                  else Object.assign(a.plan[day], { v, manual: true });
                });
              }}
            >
              {r.variants.map((v, i) => (
                <option key={i} value={i}>
                  {v.name}
                </option>
              ))}
            </select>
          )}
          <small>
            مقدار خام مگر اینکه «پخته» ذکر شود. برای ثبت موجودی هر ردیف را باز
            کنید.
          </small>
          {aggregate(
            rs,
            {},
            {
              ...newList(
                "",
                [],
                [id ? { id } : { ...entry, status: undefined }],
              ),
              optional: true,
            },
          ).map((row) => (
            <details className="ingredient" key={row.key}>
              <summary>
                {row.name}
                {row.cooked ? " (پخته)" : ""}
                {r.items.find((i) => i.id === row.id)?.opt ? " (اختیاری)" : ""}
                <span className="grow" />
                {qty(row.q, row.u)}
                <ChevronDown />
              </summary>
              <StockField {...props} row={row} />
            </details>
          ))}
          <h3>طرز تهیه</h3>
          <p>{r.steps}</p>
          <p>دورچین • {r.side}</p>
          <small>
            تخمین هر نفر • {fa(r.kcal)} کیلوکالری و {fa(r.grams)} گرم پروتئین
          </small>
          <button
            className="primary wide"
            onClick={() =>
              id || entry?.status
                ? list(
                    [],
                    [
                      {
                        id: r.id,
                        n: r.servings,
                        v: id ? r.variation : entry.v,
                      },
                    ],
                    true,
                  )
                : list([day], [], true)
            }
          >
            <ShoppingCart />
            اضافه به لیست خرید
          </button>
        </Sheet>
      )}
      {modal === "options" && r && (
        <Sheet title={r.name + " • " + date(day)} close={close}>
          <div className="menu">
            <button onClick={() => open("detail")}>
              <ClipboardList />
              مشاهده مواد اولیه
            </button>
            {!entry.status && (
              <button
                onClick={() =>
                  save((a) => {
                    a.plan[day].locked = !entry.locked;
                  })
                }
              >
                {entry.locked ? <LockOpen /> : <Lock />}
                {entry.locked ? "باز کردن قفل" : "قفل وعده"}
              </button>
            )}
            {entry.locked && !entry.status && (
              <button onClick={() => save((a) => cook(a, day))}>
                <CookingPot />
                پختم
              </button>
            )}
            {!frozen && (
              <>
                <button onClick={() => open("swap")}>
                  <ArrowRightLeft />
                  جابه‌جایی غذا
                </button>
                <button onClick={() => open("replace")}>
                  <RefreshCw />
                  تغییر غذا
                </button>
                <button onClick={() => save((a) => cook(a, day))}>
                  <CookingPot />
                  پختم
                </button>
                <button
                  onClick={() => save((a) => (a.plan[day].status = "skip"))}
                >
                  <SkipForward />
                  رد کردن وعده
                </button>
                <button
                  onClick={() => save((a) => (a.plan[day].status = "out"))}
                >
                  <Utensils />
                  بیرون غذا می‌خوریم
                </button>
              </>
            )}
            {entry.status && (
              <button onClick={() => save((a) => reopen(a, day))}>
                <RotateCcw />
                بازگشت به برنامه{" "}
                {entry.status === "done" ? "(بازگردانی مواد مصرفی)" : ""}
              </button>
            )}
            {entry.manual && (
              <button onClick={() => save((a) => delete a.plan[day].manual)}>
                اجازه تغییر در چیدن دوباره
              </button>
            )}
          </div>
        </Sheet>
      )}
      {modal === "replace" && (
        <Sheet title="تغییر غذا" close={close}>
          <p>جایگزین‌های سریع و سپس همه غذاهای فعال</p>
          {[...rs]
            .sort(
              (a, b) =>
                Number(["5", "7"].includes(b.id)) -
                Number(["5", "7"].includes(a.id)),
            )
            .filter((b) => b.enabled && b.id !== entry?.id)
            .map((b) => (
              <button
                className="line wide"
                key={b.id}
                onClick={() => patch({ [day]: { id: b.id, manual: true } })}
              >
                <Photo r={b} />
                {b.name}
                <small>{ready(b).text}</small>
              </button>
            ))}
        </Sheet>
      )}
      {modal === "swap" && (
        <Sheet title="جابه‌جایی غذا" close={close}>
          <p>
            {alternatives(s, day).some((x) => days.includes(x.t))
              ? "پیشنهاد بر پایه موجودی خانه و تنوع برنامه"
              : "در سه روز بعد گزینه سازگاری نیست. روز دیگری انتخاب کنید."}
          </p>
          {alternatives(s, day)
            .filter((x) => days.includes(x.t))
            .slice(0, 1)
            .map(({ t }) => (
              <button
                key={t}
                className="line soft wide"
                onClick={() => swap(t)}
              >
                <Photo r={at(t)!} />
                {at(t)!.name} • {date(t)}
                <ChevronLeft />
              </button>
            ))}
          <h3>انتخاب روز دیگر</h3>
          <select
            className="wide"
            value={target}
            onChange={(e) => move(+e.target.value)}
          >
            {days
              .filter((d) => d !== day)
              .map((d) => (
                <option key={d} value={d}>
                  {date(d)} • {at(d)?.name || "خالی"}
                </option>
              ))}
          </select>
          <button className="primary wide" onClick={() => swap(target)}>
            جابه‌جایی دو وعده
          </button>
          <button className="outline wide" onClick={() => swap(target, true)}>
            انتقال و جایگزینی وعده مقصد
          </button>
        </Sheet>
      )}
      {modal === "conflict" && pending && (
        <Sheet title="تداخل در برنامه" close={close}>
          <p>{pending.reason} • روز یا غذای دیگری انتخاب کنید.</p>
          <button
            className="soft wide"
            onClick={() => show(day, entry ? "options" : "replace")}
          >
            انتخاب دیگر
          </button>
          <button onClick={() => patch(pending.patch, true)}>
            با این حال ثبت شود
          </button>
        </Sheet>
      )}
      {modal === "edit" && (
        <Editor
          r={r}
          all={rs.flatMap((b) => b.items)}
          close={close}
          save={saveRecipe}
        />
      )}
      {modal === "settings" && (
        <Sheet title="تنظیمات خانه" close={close}>
          <div className="between">
            تعداد نفرات همه غذاها
            <Counter
              n={s.people}
              set={(n) =>
                change((a) => {
                  a.people = n;
                  a.recipes.forEach((b) => (b.servings = n));
                })
              }
            />
          </div>
          <div className="between">
            فاصله دلخواه ماهی در برنامه بعدی
            <select
              value={s.fishGap}
              onChange={(e) => change((a) => (a.fishGap = +e.target.value))}
            >
              {[7, 8, 9, 10].map((n) => (
                <option key={n} value={n}>
                  {fa(n)} روز
                </option>
              ))}
            </select>
          </div>
          <div className="menu">
            <button onClick={() => open("family")}>
              <Users />
              اعضای خانه
            </button>
            <button onClick={() => open("history")}>
              <History />
              سابقه وعده‌ها
            </button>
            <button onClick={() => open("nutrition")}>
              <Salad />
              تنوع هفته
            </button>
            <button onClick={() => navTo(2)}>
              <ShoppingBasket />
              موجودی و خرید
            </button>
            <button
              onClick={() => {
                const a = document.createElement("a");
                a.href = URL.createObjectURL(
                  new Blob([JSON.stringify(s)], { type: "application/json" }),
                );
                a.download = "lunch.json";
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 1000);
              }}
            >
              <Download />
              دریافت نسخه پشتیبان
            </button>
            {view.owner && (
              <>
                <button
                  onClick={() => document.getElementById("backup")?.click()}
                >
                  <History />
                  بازیابی نسخه پشتیبان
                </button>
                <input
                  type="file"
                  hidden
                  accept=".json,application/json"
                  id="backup"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (!file) return;
                    try {
                      const data = restore(await file.text());
                      if (
                        confirm(
                          "برنامه، موجودی و خریدهای فعلی با اطلاعات این فایل جایگزین شوند؟",
                        )
                      ) {
                        save(
                          (a) => Object.assign(a, data),
                          "نسخه پشتیبان بازیابی شد",
                        );
                      }
                    } catch {
                      tell("فایل پشتیبان معتبر نیست.");
                    }
                  }}
                />
              </>
            )}
          </div>
          {client && (
            <>
              <button onClick={() => client!.auth.signOut({ scope: "local" })}>
                خروج از حساب
              </button>
              <button
                onClick={() => {
                  localStorage.removeItem(cacheKey());
                  tell("نسخه آفلاین این دستگاه پاک شد");
                }}
              >
                پاک کردن نسخه آفلاین
              </button>
            </>
          )}
        </Sheet>
      )}
      {modal === "family" && (
        <Sheet title="اعضای خانه" close={close}>
          <p>
            {view.paired ? "خانه مشترک دو نفره" : "خانه شخصی"} •{" "}
            {view.owner ? "مدیر" : "عضو"}
          </p>
          {!client ? (
            <p>
              برای اتصال دو دستگاه، تنظیمات Supabase را در مخزن گیت‌هاب وارد
              کنید. قبل از تغییر حالت، نسخه پشتیبان بگیرید.
            </p>
          ) : (
            !view.paired && (
              <>
                <p>
                  پس از ورود همسرتان با حساب جداگانه، کد یک‌بارمصرف را خصوصی
                  برای او بفرستید. اعتبار کد یک روز است.
                </p>
                <button
                  className="soft wide"
                  onClick={async () => {
                    try {
                      code((await request("invite", {})).code);
                    } catch {
                      tell("دعوت ساخته نشد");
                    }
                  }}
                >
                  ساخت کد دعوت
                </button>
                <input
                  className="wide"
                  dir="ltr"
                  value={invite}
                  onChange={(e) => code(e.target.value)}
                  placeholder="کد دعوت"
                  onFocus={(e) => e.target.select()}
                />
                <button
                  className="primary wide"
                  disabled={!invite.trim()}
                  onClick={async () => {
                    try {
                      await request("join", { code: invite.trim() });
                      localStorage.removeItem(cacheKey());
                      location.reload();
                    } catch {
                      tell("کد اشتباه یا منقضی است");
                    }
                  }}
                >
                  پیوستن به خانه همسر
                </button>
              </>
            )
          )}
          {client && view.owner && (
            <button
              onClick={async () => {
                if (confirm("دسترسی عضو و کد دعوت لغو شود؟")) {
                  await request("revoke", {});
                  location.reload();
                }
              }}
            >
              لغو دسترسی و دعوت
            </button>
          )}
        </Sheet>
      )}
      {modal === "history" && (
        <Sheet title="سابقه وعده‌ها" close={close}>
          {Object.keys(plan)
            .map(Number)
            .filter((d) => d < now || plan[d].status)
            .reverse()
            .map((d) => (
              <p key={d}>
                {date(d)} • {at(d)?.name} •{" "}
                {plan[d].status ? statuses[plan[d].status!] : "ثبت نشده"}
              </p>
            ))}
          {!Object.keys(plan).some((d) => +d < now || plan[+d].status) && (
            <p>هنوز وعده‌ای ثبت نشده است.</p>
          )}
        </Sheet>
      )}
      {modal === "nutrition" && (
        <Sheet title="تنوع هفت ناهار پیش رو" close={close}>
          <p>
            {fish
              ? "ماهی در برنامه این هفته هست."
              : "این هفته ناهار ماهی ندارید."}{" "}
            {new Set(week.map((b) => b.protein)).size >= 4
              ? "تنوع منابع پروتئین مناسب است."
              : "منابع پروتئین را متنوع‌تر کنید."}
          </p>
          {[
            "ماهی",
            "مرغ",
            "قرمز",
            "حبوبات",
            "سبزیجات",
            "غلات‌کامل",
            "فیبر",
            "آهن",
            "کلسیم",
            "امگا۳",
          ].map((tag) => (
            <div className="between line" key={tag}>
              {tag === "قرمز" ? "گوشت قرمز" : tag}
              <b>
                {fa(
                  week.filter((b) => b.protein === tag || b.tags.includes(tag))
                    .length,
                )}{" "}
                وعده
              </b>
            </div>
          ))}
          <p>تخمین بر اساس مواد غذاست و به معنی تأمین نیاز روزانه نیست.</p>
        </Sheet>
      )}
      <Feedback msg={msg} back={busy ? undefined : back} />
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <Gate>
    <App />
  </Gate>,
);
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker.register(import.meta.env.BASE_URL + "sw.js");
