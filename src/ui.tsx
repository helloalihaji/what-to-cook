import { useState, useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Clock3, Users, Timer, Minus, Plus, X, ChefHat } from "lucide-react";
import type { Recipe } from "./data.ts";
import { fa } from "./model.ts";
export function Feedback({ msg, back }: { msg: string; back?: () => void }) {
  const [dest, target] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const check = () =>
      target(document.querySelector("dialog") || document.body);
    check();
    const obs = new MutationObserver(check);
    obs.observe(document.getElementById("root")!, {
      childList: true,
      subtree: true,
    });
    return () => obs.disconnect();
  }, []);
  return dest && msg
    ? createPortal(
        <aside role="status">
          {msg}
          {back && <button onClick={back}>برگردان</button>}
        </aside>,
        dest,
      )
    : null;
}
export function Sheet({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-label={title}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="pad">
        <div className="between">
          <h2>{title}</h2>
          <button className="circle" aria-label="بستن" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Photo({ r }: { r: Recipe }) {
  return r.photo ? (
    <img
      className="photo"
      alt={r.name}
      src={import.meta.env.BASE_URL + r.photo + ".webp"}
    />
  ) : (
    <div className="placeholder">
      <ChefHat />
    </div>
  );
}
export function Meta({ r }: { r: Recipe }) {
  return (
    <div className="meta">
      <span>
        <Timer />
        آماده‌سازی {fa(r.prep)} دقیقه
      </span>
      <span>
        <Clock3 />
        پخت {fa(r.cook)} دقیقه
      </span>
      <span>
        <Users />
        {fa(r.servings)} نفر
      </span>
    </div>
  );
}
export function Counter({ n, set }: { n: number; set: (n: number) => void }) {
  return (
    <div className="counter">
      <button aria-label="افزایش" onClick={() => set(n + 1)}>
        <Plus />
      </button>
      {fa(n)} نفر
      <button disabled={n <= 1} aria-label="کاهش" onClick={() => set(n - 1)}>
        <Minus />
      </button>
    </div>
  );
}
export function Num({
  n,
  set,
  placeholder = "۰",
  positive = false,
}: {
  n?: number;
  set: (n: number) => void;
  placeholder?: string;
  positive?: boolean;
}) {
  const [val, write] = useState(n == null ? "" : String(n));
  useEffect(() => write(n == null ? "" : String(n)), [n]);
  return (
    <input
      className="num"
      inputMode="decimal"
      value={val}
      placeholder={placeholder}
      onChange={(e) =>
        write(
          e.target.value
            .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 1776))
            .replace("٫", "."),
        )
      }
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
      onBlur={() => {
        if (
          val.trim() &&
          Number.isFinite(+val) &&
          +val >= (positive ? 0.00001 : 0)
        ) {
          if (+val !== n) set(+val);
        } else write(n == null ? "" : String(n));
      }}
    />
  );
}
