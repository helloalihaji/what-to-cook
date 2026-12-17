import { createClient } from "@supabase/supabase-js";
import { useState, useEffect, type ReactNode } from "react";
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const client =
  url && key
    ? createClient(url, key, {
        auth: { storageKey: "what-to-cook.session", detectSessionInUrl: false },
      })
    : null;
let user = "";
export const cacheKey = () => "what-to-cook.snapshot." + user;
export async function request(path = "home", body?: unknown) {
  if (!client) {
    if (path !== "home") throw Error("403");
    const run = () => {
      const old = JSON.parse(
        localStorage.getItem("what-to-cook.device") ||
          '{"revision":0,"owner":true,"paired":false,"house":"device"}',
      );
      if (!body) return old;
      const save = body as { revision: number; data: unknown };
      if (save.revision !== old.revision) throw Error("409");
      const revision = old.revision + 1;
      localStorage.setItem(
        "what-to-cook.device",
        JSON.stringify({ ...old, data: save.data, revision }),
      );
      return { revision };
    };
    return navigator.locks ? navigator.locks.request("lunch-save", run) : run();
  }
  const { data, error, status } = await client.rpc("lunch", {
    action: path === "home" ? (body ? "save" : "get") : path,
    payload: body || {},
  });
  if (error) throw Error(String(status));
  return data;
}
export function Gate({ children }: { children: ReactNode }) {
  const [uid, login] = useState<string | null>(client ? null : "device");
  const [busy, set] = useState(false),
    [message, tell] = useState("");
  useEffect(() => {
    if (!client) return;
    const { data } = client.auth.onAuthStateChange((_event, s) => {
      if (user && user !== s?.user.id) localStorage.removeItem(cacheKey());
      user = s?.user.id || "";
      login(user);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  if (uid) return <div key={uid}>{children}</div>;
  return (
    <main className="loading">
      <section className="box" style={{ maxWidth: 380 }}>
        <img src={import.meta.env.BASE_URL + "pot.svg"} alt="" />
        <h2>چی بپزیم؟</h2>
        {uid === null ? (
          <p>در حال ورود…</p>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const fields = new FormData(e.currentTarget);
              set(true);
              try {
                const { error } = await client!.auth.signInWithPassword({
                  email: String(fields.get("email")).trim(),
                  password: String(fields.get("password")),
                });
                if (error) tell("ایمیل و رمز عبور را بررسی کنید.");
              } catch {
                tell("اتصال برقرار نشد.");
              } finally {
                set(false);
              }
            }}
          >
            <p>ورود به خانه</p>
            <input
              className="wide"
              name="email"
              type="email"
              dir="ltr"
              autoComplete="email"
              required
              placeholder="ایمیل"
            />
            <input
              className="wide"
              name="password"
              type="password"
              dir="ltr"
              autoComplete="current-password"
              required
              placeholder="رمز عبور"
            />
            <button className="wide primary" disabled={busy}>
              ورود
            </button>
            {message && <p role="alert">{message}</p>}
          </form>
        )}
      </section>
    </main>
  );
}
