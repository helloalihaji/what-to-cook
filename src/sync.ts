import { initial, today, type State } from "./model.ts";
import { schedule } from "./planner.ts";
import { useState, useEffect, useRef } from "react";
import { request, cacheKey, client } from "./backend.tsx";
type Snapshot = {
  house: string;
  data: State;
  revision: number;
  owner: boolean;
  paired: boolean;
};
export function useHome() {
  const [view, show] = useState<Snapshot>(),
    latest = useRef<Snapshot | undefined>(undefined);
  const [msg, tell] = useState(""),
    [busy, setBusy] = useState(false),
    [offline, setOffline] = useState(false);
  const serial = useRef(0),
    undo = useRef<State | undefined>(undefined);
  function apply(next: Snapshot) {
    latest.current = next;
    show(next);
    try {
      if (client) localStorage.setItem(cacheKey(), JSON.stringify(next));
    } catch {}
  }
  async function refresh() {
    const id = ++serial.current;
    try {
      let h: Snapshot = await request();
      if (id !== serial.current) return;
      if (!h.data) {
        h.data = initial(today());
        schedule(h.data, today());
        const a = await request("home", h);
        h.revision = a.revision;
      } else if (
        h.data.anchor +
          Math.ceil((today() + 28 - h.data.anchor) / 28) * 28 -
          1 >
          Math.max(...Object.keys(h.data.plan).map(Number)) &&
        h.data.anchor < today()
      ) {
        const before = JSON.stringify(h.data.plan);
        schedule(h.data, today());
        if (before !== JSON.stringify(h.data.plan))
          h.revision = (await request("home", h)).revision;
      }
      if (id !== serial.current) return;
      setOffline(false);
      if (
        !latest.current ||
        latest.current.revision !== h.revision ||
        latest.current.house !== h.house ||
        latest.current.owner !== h.owner
      ) {
        undo.current = undefined;
        apply(h);
      }
    } catch (err) {
      if (id !== serial.current) return;
      if (String(err) === "Error: 409") return void refresh();
      if (/40[13]/.test(String(err))) {
        localStorage.removeItem(cacheKey());
        show(undefined);
        latest.current = undefined;
        tell("برای ورود، صفحه را دوباره باز کنید.");
        return;
      }
      setOffline(true);
      const cache = !navigator.onLine && localStorage.getItem(cacheKey());
      if (cache && !latest.current) apply(JSON.parse(cache));
    }
  }
  useEffect(() => {
    if (busy) return;
    const tick = () => {
      if (!document.hidden) refresh();
    };
    tick();
    const timer = setInterval(tick, 4500);
    window.addEventListener("online", tick);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      window.removeEventListener("online", tick);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [busy]);
  useEffect(() => {
    if (msg) {
      const t = setTimeout(() => tell(""), 5500);
      return () => clearTimeout(t);
    }
  }, [msg]);
  async function change(
    fn: (s: State) => void,
    label = "ذخیره شد",
    back = false,
  ) {
    if (!view) return;
    if (busy) {
      tell("در حال ذخیره تغییر قبلی، دوباره بزنید");
      return;
    }
    if (offline) {
      tell("آفلاین هستید. برای تغییر به اینترنت وصل شوید.");
      return;
    }
    serial.current++;
    setBusy(true);
    try {
      const data = structuredClone(view.data);
      fn(data);
      let base = view;
      let result;
      try {
        result = await request("home", {
          house: base.house,
          revision: base.revision,
          data,
        });
      } catch (e) {
        if (String(e) !== "Error: 409") throw e;
        base = await request();
        // Pairing changes membership and revision without changing the plan.
        // Retry only with an identical household snapshot and unchanged role.
        if (
          base.house !== view.house ||
          base.owner !== view.owner ||
          JSON.stringify(base.data) !== JSON.stringify(view.data)
        )
          throw e;
        result = await request("home", {
          house: base.house,
          revision: base.revision,
          data,
        });
      }
      const { revision } = result;
      undo.current = back ? undefined : view.data;
      apply({ ...base, data, revision });
      tell(label);
    } catch (e) {
      tell(
        String(e).includes("409")
          ? "هم‌زمان تغییری ثبت شد. دوباره تلاش کنید."
          : "ذخیره نشد. اتصال را بررسی کنید.",
      );
    } finally {
      setBusy(false);
    }
  }
  return {
    view,
    change,
    busy,
    msg,
    tell,
    offline,
    back: undo.current
      ? () =>
          change((s) => Object.assign(s, undo.current), "برگردانده شد", true)
      : undefined,
  };
}
