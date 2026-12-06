"use client";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { initial, monthKey, reader, selectRole, type State } from "@/lib/demo";

const KEY = "kova-cn-demo-v2";
const notify = () => window.dispatchEvent(new Event("kova-change"));
function subscribe(fn: () => void) {
  window.addEventListener("storage", fn);
  window.addEventListener("kova-change", fn);
  return () => {
    window.removeEventListener("storage", fn);
    window.removeEventListener("kova-change", fn);
  };
}
const snapshot = () => localStorage.getItem(KEY);
function decode(raw: string | null): State {
  try {
    return { ...structuredClone(initial), ...JSON.parse(raw || "{}") };
  } catch {
    return structuredClone(initial);
  }
}
export function change(edit: (s: State) => void) {
  const run = () => {
    const s = decode(snapshot());
    if (!s.firstMonth) s.firstMonth = monthKey();
    edit(s);
    localStorage.setItem(KEY, JSON.stringify(s));
    notify();
  };
  return navigator.locks
    ? navigator.locks.request(KEY, run)
    : Promise.resolve(run());
}
type Context = {
  s: State;
  toast: (msg: string) => void;
  message: string;
  requireReader: (fn: () => void) => void;
  loginOpen: boolean;
  closeLogin: () => void;
  login: () => Promise<void>;
  reset: () => Promise<void>;
};
const Ctx = createContext<Context | null>(null);
export function DemoProvider({ children }: { children: React.ReactNode }) {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  const s = useMemo(() => decode(raw), [raw]);
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [loginOpen, setLoginOpen] = useState(false);
  const pending = useRef<(() => void) | null>(null);
  const toast = (msg: string) => {
    clearTimeout(timer.current);
    setMessage(msg);
    timer.current = setTimeout(() => setMessage(""), 3200);
  };
  useEffect(() => {
    document.documentElement.classList.toggle("dark", s.dark);
  }, [s.dark]);
  useEffect(() => {
    const ref = new URLSearchParams(location.search).get("ref")?.toUpperCase();
    if (ref && /^[A-Z0-9-]{3,40}$/.test(ref))
      void change((d) => {
        if (
          !d.registered &&
          (!d.inbound || Date.now() - d.inbound.time > 30 * 86400000)
        )
          d.inbound = { code: ref, time: Date.now() };
      });
  }, []);
  const closeLogin = () => {
    pending.current = null;
    setLoginOpen(false);
  };
  const login = async () => {
    await change((d) =>
      selectRole(d, d.memberUntil > Date.now() ? "平台会员" : "普通用户"),
    );
    const next = pending.current;
    closeLogin();
    next?.();
  };
  const requireReader = (fn: () => void) => {
    if (reader(s)) fn();
    else if (s.role === "站长") toast("请切换到读者视角体验此操作");
    else {
      pending.current = fn;
      setLoginOpen(true);
    }
  };
  return (
    <Ctx.Provider
      value={{
        s,
        toast,
        message,
        loginOpen,
        closeLogin,
        login,
        requireReader,
        reset: async () => {
          closeLogin();
          await change((d) =>
            Object.assign(d, structuredClone(initial), {
              firstMonth: monthKey(),
            }),
          );
          toast("演示状态已重置");
        },
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
export function useDemo() {
  const ctx = useContext(Ctx);
  if (!ctx) throw Error("Missing DemoProvider");
  return ctx;
}
