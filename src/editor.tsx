import { useState, useId } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  catalog,
  groups,
  units,
  seed,
  type Item,
  type Recipe,
} from "./data.ts";
import { Sheet, Num } from "./ui.tsx";
export function ItemFields({
  i,
  write,
  all,
}: {
  i: Item;
  write: (i: Item) => void;
  all: Item[];
}) {
  const listId = useId();
  const db = Object.values(
    Object.fromEntries(
      [...all, ...Object.values(catalog)].map((x) => [x.id, x]),
    ),
  );
  return (
    <>
      <div className="row">
        <input
          aria-label="ماده"
          list={listId}
          placeholder="نام ماده"
          value={i.name}
          onChange={(e) => {
            const name = e.target.value,
              match = db.find((x) => x.name === name.trim());
            write({
              ...i,
              name,
              id: match?.id ?? "custom:" + name.trim(),
              g: match?.g ?? 8,
              u: match?.u ?? i.u,
            });
          }}
        />
        <Num n={i.q} positive set={(q) => write({ ...i, q })} />
        <select
          value={i.u}
          onChange={(e) => write({ ...i, u: +e.target.value })}
        >
          {units.map((u, k) => (
            <option key={u} value={k}>
              {u}
            </option>
          ))}
        </select>
      </div>
      <datalist id={listId}>
        {db.map((x) => (
          <option key={x.id} value={x.name} />
        ))}
      </datalist>
      <div className="wrap">
        <select
          value={i.g}
          onChange={(e) => write({ ...i, g: +e.target.value })}
        >
          {groups.map((g, k) => (
            <option value={k} key={g}>
              {g}
            </option>
          ))}
        </select>
        <label>
          <input
            type="checkbox"
            checked={!!i.cooked}
            onChange={() => write({ ...i, cooked: !i.cooked })}
          />{" "}
          پخته
        </label>
        <label>
          اندازه بسته <Num n={i.pack} set={(pack) => write({ ...i, pack })} />
        </label>
      </div>
    </>
  );
}
export const blank = (): Item => ({ name: "", id: "", q: 1, u: 4, g: 8 });
export function Editor({
  r,
  all,
  save,
  close,
}: {
  r?: Recipe;
  all: Item[];
  save: (r: Recipe) => void;
  close: () => void;
}) {
  const [a, set] = useState<Recipe>(
    () =>
      r ?? {
        ...seed[0],
        id: crypto.randomUUID(),
        name: "",
        en: "",
        items: [blank()],
        photo: 0,
        steps: "",
        side: "",
        tags: [],
        grams: 0,
        kcal: 0,
        protein: "گیاهی",
        carb: "سایر",
        style: "تابه‌ای",
      },
  );
  function patch(p: Partial<Recipe>) {
    set((old) => ({ ...old, ...p }));
  }
  function items(list: Item[], update: (l: Item[]) => void) {
    return (
      <>
        {list.map((i, k) => (
          <div className="box" key={k}>
            <ItemFields
              i={i}
              all={all}
              write={(item) => update(list.map((x, j) => (j === k ? item : x)))}
            />
            <div className="between">
              <label>
                <input
                  type="checkbox"
                  checked={!!i.opt}
                  onChange={() =>
                    update(
                      list.map((x, j) => (j === k ? { ...i, opt: !i.opt } : x)),
                    )
                  }
                />{" "}
                اختیاری
              </label>
              <button
                aria-label="حذف ماده"
                onClick={() => update(list.filter((_, j) => j !== k))}
              >
                <Trash2 />
              </button>
            </div>
          </div>
        ))}
        <button className="soft" onClick={() => update([...list, blank()])}>
          <Plus />
          ماده جدید
        </button>
      </>
    );
  }
  return (
    <Sheet title={r ? "ویرایش غذا" : "غذای جدید"} close={close}>
      {(
        [
          ["name", "نام فارسی"],
          ["en", "نام انگلیسی"],
          ["category", "دسته"],
          ["protein", "پروتئین اصلی"],
          ["carb", "کربوهیدرات"],
          ["style", "روش پخت"],
          ["side", "دورچین"],
        ] as const
      ).map(([k, label]) => (
        <label className="field" key={k}>
          {label}
          <input
            value={a[k]}
            onChange={(e) => patch({ [k]: e.target.value })}
          />
        </label>
      ))}
      <label className="field">
        دستور پخت
        <textarea
          value={a.steps}
          onChange={(e) => patch({ steps: e.target.value })}
        />
      </label>
      <label className="field">
        برچسب‌ها
        <input
          value={a.tags.join(" ")}
          onChange={(e) => patch({ tags: e.target.value.split(" ") })}
        />
      </label>
      <div className="wrap">
        {(
          [
            ["servings", "نفر"],
            ["prep", "آماده‌سازی"],
            ["cook", "پخت (دقیقه)"],
            ["grams", "پروتئین (گرم)"],
            ["kcal", "کالری هر نفر"],
          ] as const
        ).map(([k, label]) => (
          <label key={k}>
            {label}{" "}
            <Num
              n={a[k]}
              positive={k === "servings"}
              set={(n) => patch({ [k]: n })}
            />
          </label>
        ))}
      </div>
      <label className="field">
        سنگینی
        <select
          value={a.weight}
          onChange={(e) => patch({ weight: +e.target.value })}
        >
          <option value="1">سبک</option>
          <option value="2">متوسط</option>
          <option value="3">سنگین</option>
        </select>
      </label>
      <label className="field">
        عکس
        <select
          value={a.photo}
          onChange={(e) => patch({ photo: +e.target.value })}
        >
          <option value="0">بدون عکس</option>
          {seed.map((x) => (
            <option key={x.id} value={x.photo}>
              {x.name}
            </option>
          ))}
        </select>
      </label>
      <h3>مقدار خام برای دو نفر</h3>
      {items(a.items, (items) => patch({ items }))}
      {a.variants.map((v, i) => (
        <div key={i}>
          <h3>{v.name}</h3>
          <textarea
            value={v.steps}
            onChange={(e) =>
              patch({
                variants: a.variants.map((b, j) =>
                  j === i ? { ...v, steps: e.target.value } : b,
                ),
              })
            }
          />
          {items(v.items, (items) =>
            patch({
              variants: a.variants.map((b, j) =>
                j === i ? { ...v, items } : b,
              ),
            }),
          )}
        </div>
      ))}
      <label className="line">
        <input
          type="checkbox"
          checked={a.enabled}
          onChange={() => patch({ enabled: !a.enabled })}
        />
        فعال در برنامه
      </label>
      <button
        className="primary wide sticky"
        disabled={
          !a.name.trim() ||
          !a.items.length ||
          [...a.items, ...a.variants.flatMap((v) => v.items)].some(
            (i) => !i.name.trim(),
          )
        }
        onClick={() => save(a)}
      >
        ذخیره غذا
      </button>
    </Sheet>
  );
}
