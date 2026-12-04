"use client";

import Link from "next/link";
import { ArrowUpRight, Flame, Lock, Sparkles } from "lucide-react";
import { creators } from "@/lib/mock";
import { useDemo } from "./demo-context";
import { useSubscribe } from "./modals";
import { Verified } from "./ui";
import { AuthorHover } from "./author-hover";

export function RightRail() {
  const { loggedIn, openLogin } = useDemo();
  const { openSubscribe } = useSubscribe();

  return (
    <aside className="hidden w-[310px] shrink-0 flex-col gap-4 lg:flex">
      {!loggedIn ? (
        <div className="card-elevated rounded-2xl p-6">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
            <Sparkles size={13} /> 创作者出版社区
          </div>
          <h3 className="font-editorial mt-3 text-xl font-bold">登录 Kova</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            订阅独立专栏，购买深度内容，或复制专属链接分享赚钱。
          </p>
          <button
            onClick={openLogin}
            className="mt-4 w-full rounded-xl bg-brand py-2.5 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
          >
            使用 X 一键加入
          </button>
          <button
            onClick={openLogin}
            className="mt-2 w-full rounded-xl border border-line py-2.5 text-sm font-semibold hover:bg-surface-2"
          >
            邮箱 / Google 登录
          </button>
        </div>
      ) : (
        <Link
          href="/earn"
          className="card-elevated block rounded-2xl border-earn/30 bg-gradient-to-br from-earn-soft to-surface p-5 transition hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-earn">
            <span>分享赚钱概览</span>
            <ArrowUpRight size={15} />
          </div>
          <div className="font-editorial mt-2 text-3xl font-bold tabular-nums">$128.40</div>
          <div className="mt-1 text-xs text-muted">累计佣金 · 本月 +$36.20 · 可提现 $42.18</div>
        </Link>
      )}

      <div className="card-elevated rounded-2xl p-5">
        <h3 className="mb-3.5 text-sm font-bold">推荐专栏</h3>
        <div className="flex flex-col gap-3.5">
          {creators.slice(0, 4).map((c) => (
            <div key={c.handle} className="flex items-center gap-3">
              <img src={c.avatar} alt="" className="h-9 w-9 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <AuthorHover handle={c.handle}>
                  <Link href={`/u/${c.handle}`} className="flex items-center gap-1 text-sm font-semibold hover:underline">
                    <span className="truncate">{c.name}</span> {c.verified && <Verified />}
                  </Link>
                </AuthorHover>
                <div className="truncate text-xs text-muted">{c.publication}</div>
              </div>
              <button
                onClick={() => openSubscribe(c.handle)}
                className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand hover:bg-brand hover:text-brand-fg"
              >
                订阅
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="card-elevated rounded-2xl p-5">
        <h3 className="mb-3.5 flex items-center gap-1.5 text-sm font-bold">
          <Flame size={15} className="text-brand" /> 本周飙升专栏
        </h3>
        <ol className="flex flex-col gap-3 text-sm">
          {creators.slice(0, 5).map((c, i) => (
            <li key={c.handle} className="flex items-center gap-3">
              <span className="font-editorial w-4 text-center text-base font-bold text-muted">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <Link href={`/u/${c.handle}`} className="block truncate font-medium hover:text-brand">
                  {c.publication}
                </Link>
                <div className="text-[11px] text-muted">{c.field}</div>
              </div>
              <span className="text-xs font-medium text-muted">{c.subscribers}</span>
            </li>
          ))}
        </ol>
      </div>
    </aside>
  );
}

export function LoginGate() {
  const { openLogin } = useDemo();
  return (
    <div className="relative mt-6">
      <div className="pointer-events-none absolute -top-28 inset-x-0 h-28 bg-gradient-to-b from-transparent to-bg" />
      <div className="card-elevated mx-auto max-w-2xl rounded-3xl px-6 py-10 text-center">
        <div className="mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-brand-soft text-brand">
          <Lock size={19} />
        </div>
        <h3 className="font-editorial mt-4 text-2xl font-bold">登录以解锁完整广场</h3>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-muted">
          游客仅展示前排精选内容。使用 X 或邮箱登录，无限浏览全部专栏并开启分享赚钱。
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            onClick={openLogin}
            className="rounded-full bg-brand px-7 py-2.5 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
          >
            使用 X 登录
          </button>
          <button
            onClick={openLogin}
            className="rounded-full border border-line bg-surface px-6 py-2.5 text-sm font-semibold hover:bg-surface-2"
          >
            邮箱 / Google 登录
          </button>
        </div>
      </div>
    </div>
  );
}
