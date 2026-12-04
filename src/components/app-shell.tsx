"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import {
  Check,
  CircleDollarSign,
  Compass,
  Feather,
  Inbox,
  LayoutGrid,
  Moon,
  Sun,
  Wallet,
  X,
} from "lucide-react";
import { useDemo } from "./demo-context";
import { Brand, GoogleLogo, XLogo } from "./ui";

const nav = [
  { href: "/", label: "广场", icon: LayoutGrid },
  { href: "/subscriptions", label: "订阅", icon: Inbox },
  { href: "/explore", label: "精选", icon: Compass },
  { href: "/earn", label: "分享赚钱", icon: CircleDollarSign, earn: true },
  { href: "/me", label: "我的", icon: Wallet },
];

function TopNav() {
  const path = usePathname();
  const { loggedIn, setLoggedIn, theme, toggleTheme, openLogin, requireLogin } = useDemo();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-7">
          <Link href="/" className="shrink-0">
            <Brand />
          </Link>
          <nav className="hidden items-center gap-1 rounded-full border border-line bg-surface p-1 md:flex">
            {nav.map((n) => {
              const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={clsx(
                    "flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm transition",
                    active
                      ? "bg-text font-semibold text-bg"
                      : n.earn
                        ? "font-medium text-earn hover:bg-earn-soft"
                        : "text-muted hover:bg-surface-2 hover:text-text",
                  )}
                >
                  {n.earn && <CircleDollarSign size={14} />}
                  {n.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden items-center rounded-full border border-line bg-surface p-0.5 text-xs sm:flex">
            <button
              onClick={() => setLoggedIn(false)}
              className={clsx(
                "rounded-full px-2.5 py-1 transition",
                !loggedIn ? "bg-surface-2 font-semibold text-text" : "text-muted hover:text-text",
              )}
            >
              游客
            </button>
            <button
              onClick={() => setLoggedIn(true)}
              className={clsx(
                "rounded-full px-2.5 py-1 transition",
                loggedIn ? "bg-brand font-semibold text-brand-fg" : "text-muted hover:text-text",
              )}
            >
              已登录
            </button>
          </div>

          <button
            onClick={toggleTheme}
            title={theme === "light" ? "切换暗色模式" : "切换暖白纸感"}
            className="grid h-9 w-9 place-items-center rounded-full border border-line bg-surface text-muted transition hover:text-text"
          >
            {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
          </button>

          <Link
            href={loggedIn ? "/write" : "#"}
            onClick={(e) => {
              if (!loggedIn) {
                e.preventDefault();
                requireLogin();
              }
            }}
            className="hidden items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-brand-fg transition hover:bg-brand-hover sm:inline-flex"
          >
            <Feather size={15} />
            发布
          </Link>

          {loggedIn ? (
            <Link
              href="/u/linusbuild"
              className="flex items-center gap-2 rounded-full border border-line bg-surface py-1 pl-1 pr-3 transition hover:border-muted/50"
            >
              <img src="/av/4.jpg" alt="" className="h-7 w-7 rounded-full object-cover" />
              <span className="hidden text-sm font-medium lg:inline">Linus</span>
            </Link>
          ) : (
            <button
              onClick={openLogin}
              className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold transition hover:bg-surface-2"
            >
              登录
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

function MobileBar() {
  const path = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-line bg-surface/95 py-2 backdrop-blur md:hidden">
      {nav.map((n) => {
        const Icon = n.icon;
        const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
        return (
          <Link
            key={n.href}
            href={n.href}
            className={clsx("flex flex-col items-center gap-0.5 text-[11px]", active ? "font-semibold text-brand" : "text-muted")}
          >
            <Icon size={20} />
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}

function LoginModal() {
  const { loginOpen, closeLogin, setLoggedIn, toast } = useDemo();
  if (!loginOpen) return null;
  const login = () => {
    setLoggedIn(true);
    closeLogin();
    toast("欢迎回到 Kova（已切换为演示登录态）");
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm" onClick={closeLogin}>
      <div className="float-elevated relative w-full max-w-[420px] rounded-3xl p-8" onClick={(e) => e.stopPropagation()}>
        <button onClick={closeLogin} className="absolute right-5 top-5 rounded-full p-1 text-muted hover:bg-surface-2 hover:text-text">
          <X size={18} />
        </button>
        <Brand />
        <h2 className="font-editorial mt-6 text-2xl font-bold">登录 Kova</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          使用 X 账号一键加入，订阅独立创作者、解锁深度内容，或分享链接赚取佣金。
        </p>
        <div className="mt-6 flex flex-col gap-2.5">
          <button
            onClick={login}
            className="flex items-center justify-center gap-2.5 rounded-xl bg-text py-3 text-sm font-semibold text-bg transition hover:opacity-90"
          >
            <XLogo className="h-4 w-4" /> 使用 X 账号继续
          </button>
          <button
            onClick={login}
            className="flex items-center justify-center gap-2.5 rounded-xl border border-line bg-surface py-3 text-sm font-semibold transition hover:bg-surface-2"
          >
            <GoogleLogo className="h-4 w-4" /> 使用 Google 账号继续
          </button>
          <div className="my-2 flex items-center gap-3 text-xs text-muted">
            <div className="h-px flex-1 bg-line" /> 或通过邮箱免密登录 <div className="h-px flex-1 bg-line" />
          </div>
          <input
            placeholder="name@example.com"
            className="rounded-xl border border-line bg-bg px-4 py-3 text-sm outline-none focus:border-brand"
          />
          <button
            onClick={login}
            className="rounded-xl bg-brand py-3 text-sm font-semibold text-brand-fg transition hover:bg-brand-hover"
          >
            发送登录链接
          </button>
        </div>
        <p className="mt-5 text-center text-xs text-muted">继续即代表你已满 18 周岁并同意《服务条款》与《隐私政策》</p>
      </div>
    </div>
  );
}

function Toasts() {
  const { toasts } = useDemo();
  return (
    <div className="pointer-events-none fixed bottom-20 left-1/2 z-[60] flex -translate-x-1/2 flex-col items-center gap-2 md:bottom-8">
      {toasts.map((t) => (
        <div key={t.id} className="flex items-center gap-2 rounded-full bg-text px-4 py-2.5 text-sm font-medium text-bg shadow-2xl">
          <Check size={15} /> {t.text}
        </div>
      ))}
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <TopNav />
      <div className="mx-auto w-full max-w-[1360px] flex-1 px-4 pb-24 pt-6 sm:px-6 md:pb-16">{children}</div>
      <footer className="hidden border-t border-line py-8 text-xs text-muted md:block">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <Brand small />
            <span>· 独立创作者出版与分享分佣社区</span>
          </div>
          <div className="flex gap-5">
            <span>服务条款</span>
            <span>隐私政策</span>
            <span>创作者协议</span>
            <span>退款政策</span>
            <span>DMCA</span>
            <span>© 2026 Kova Press</span>
          </div>
        </div>
      </footer>
      <MobileBar />
      <LoginModal />
      <Toasts />
    </div>
  );
}
