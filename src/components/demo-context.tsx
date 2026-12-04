"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

type Toast = { id: number; text: string };
type Theme = "light" | "dark";

type DemoState = {
  loggedIn: boolean;
  setLoggedIn: (v: boolean) => void;
  theme: Theme;
  toggleTheme: () => void;
  loginOpen: boolean;
  openLogin: () => void;
  closeLogin: () => void;
  toast: (text: string) => void;
  toasts: Toast[];
  requireLogin: (fn?: () => void) => void;
};

const Ctx = createContext<DemoState | null>(null);

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [loggedIn, setLoggedInState] = useState(false);
  const [theme, setTheme] = useState<Theme>("light");
  const [loginOpen, setLoginOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (localStorage.getItem("kova-logged-in") === "1") setLoggedInState(true);
    const savedTheme = localStorage.getItem("kova-theme");
    if (savedTheme === "dark") {
      setTheme("dark");
      document.documentElement.classList.add("dark");
    }
  }, []);

  const setLoggedIn = useCallback((v: boolean) => {
    setLoggedInState(v);
    localStorage.setItem("kova-logged-in", v ? "1" : "0");
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      document.documentElement.classList.toggle("dark", next === "dark");
      localStorage.setItem("kova-theme", next);
      return next;
    });
  }, []);

  const toast = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2400);
  }, []);

  const requireLogin = useCallback(
    (fn?: () => void) => {
      if (!loggedIn) setLoginOpen(true);
      else fn?.();
    },
    [loggedIn],
  );

  return (
    <Ctx.Provider
      value={{
        loggedIn,
        setLoggedIn,
        theme,
        toggleTheme,
        loginOpen,
        openLogin: () => setLoginOpen(true),
        closeLogin: () => setLoginOpen(false),
        toast,
        toasts,
        requireLogin,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useDemo() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useDemo outside provider");
  return v;
}
