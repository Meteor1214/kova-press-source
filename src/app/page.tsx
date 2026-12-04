"use client";

import Link from "next/link";
import clsx from "clsx";
import { useState } from "react";
import { ArrowRight, CircleDollarSign, Copy, LayoutGrid, List, Search, Sparkles } from "lucide-react";
import { creators, items, tags } from "@/lib/mock";
import { FeedCard, MasonryCard } from "@/components/feed-card";
import { LoginGate, RightRail } from "@/components/right-rail";
import { useDemo } from "@/components/demo-context";
import { useSubscribe } from "@/components/modals";
import { Verified, XLogo } from "@/components/ui";

const GUEST_LIMIT = 8;

export default function Home() {
  const { loggedIn, openLogin, toast } = useDemo();
  const { openSubscribe } = useSubscribe();
  const [tag, setTag] = useState("全部");
  const [filter, setFilter] = useState<"all" | "paid" | "free">("all");
  const [view, setView] = useState<"waterfall" | "stream">("waterfall");
  const [query, setQuery] = useState("");

  let list = items;
  if (tag !== "全部") list = list.filter((i) => i.tag === tag);
  if (filter === "paid") list = list.filter((i) => i.access === "paid" || i.access === "subscribers");
  if (filter === "free") list = list.filter((i) => i.access === "free" || i.access === "login");
  if (query.trim()) {
    const q = query.trim().toLowerCase();
    list = list.filter(
      (i) =>
        (i.title ?? "").toLowerCase().includes(q) ||
        i.text.toLowerCase().includes(q) ||
        i.tag.toLowerCase().includes(q),
    );
  }

  const visible = loggedIn ? list : list.slice(0, GUEST_LIMIT);

  return (
    <main className="space-y-6">
      {/* Editorial Hero Masthead */}
      <section className="card-elevated relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-brand-soft blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-52 w-52 rounded-full bg-earn-soft blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
              <Sparkles size={12} /> 独立创作者出版与分享广场
            </div>
            <h1 className="font-editorial mt-3 text-2xl font-bold leading-tight tracking-tight sm:text-4xl">
              读真正值得付费的内容，把好专栏分享出去也能赚佣金
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-muted sm:text-base">
              发现全球独立开发者、设计师与研究者的深度笔记。支持美元单篇解锁与按月订阅，任意链接附带专属推广码，好友 30 天内购买即得平台抽成的 20%。
            </p>
          </div>

          {!loggedIn ? (
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <button
                onClick={openLogin}
                className="inline-flex items-center gap-2 rounded-full bg-text px-5 py-3 text-sm font-semibold text-bg transition hover:opacity-90"
              >
                <XLogo className="h-4 w-4" /> 使用 X 登录
              </button>
              <Link
                href="/earn"
                className="inline-flex items-center gap-1.5 rounded-full border border-earn/30 bg-earn-soft px-5 py-3 text-sm font-semibold text-earn transition hover:brightness-95"
              >
                <CircleDollarSign size={16} /> 分享赚钱规则
              </Link>
            </div>
          ) : (
            <div className="flex shrink-0 flex-col gap-2.5 rounded-2xl border border-line bg-bg/70 p-4 sm:min-w-[280px]">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>本月累计收益（作品 + 分佣）</span>
                <Link href="/me" className="font-semibold text-brand hover:underline">
                  收益明细
                </Link>
              </div>
              <div className="font-editorial text-2xl font-bold tabular-nums">$612.40</div>
              <button
                onClick={() => toast("已复制你的全站推广链接 kova.press/?ref=LINUS26")}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-earn-soft px-3 py-2 text-xs font-semibold text-earn hover:brightness-95"
              >
                <Copy size={13} /> 复制我的专属推广链接
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Creator Spotlight Strip */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs font-semibold tracking-wider text-muted uppercase">活跃专栏主理人</h2>
          <Link href="/explore" className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline">
            全部榜单 <ArrowRight size={13} />
          </Link>
        </div>
        <div className="scrollbar-none flex gap-3 overflow-x-auto pb-1">
          {creators.map((c) => (
            <div
              key={c.handle}
              className="card-elevated flex w-[235px] shrink-0 items-center gap-3 rounded-2xl p-3 transition hover:border-brand/40"
            >
              <Link href={`/u/${c.handle}`} className="shrink-0">
                <img src={c.avatar} alt="" className="h-11 w-11 rounded-xl object-cover" />
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/u/${c.handle}`} className="flex items-center gap-1 text-sm font-semibold hover:text-brand">
                  <span className="truncate">{c.name}</span>
                  {c.verified && <Verified />}
                </Link>
                <div className="truncate text-xs text-muted">{c.publication}</div>
              </div>
              <button
                onClick={() => openSubscribe(c.handle)}
                className="shrink-0 rounded-full bg-brand-soft px-2.5 py-1 text-[11px] font-semibold text-brand hover:bg-brand hover:text-brand-fg"
              >
                订阅
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Filter & View Toolbar */}
      <section className="flex flex-col gap-3 border-b border-line pb-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="scrollbar-none flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto pr-2">
          {tags.map((t) => (
            <button
              key={t}
              onClick={() => setTag(t)}
              className={clsx(
                "shrink-0 rounded-full px-3 py-1.5 text-[13px] transition",
                tag === t
                  ? "bg-text font-semibold text-bg"
                  : "border border-line bg-surface text-muted hover:border-muted/50 hover:text-text",
              )}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap">
          <label className="flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs text-muted">
            <Search size={13} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="筛选关键词…"
              className="w-24 bg-transparent text-text outline-none placeholder:text-muted sm:w-28"
            />
          </label>

          <div className="flex shrink-0 rounded-full border border-line bg-surface p-0.5 text-xs">
            {(
              [
                ["all", "全部"],
                ["paid", "付费"],
                ["free", "免费"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                onClick={() => setFilter(k)}
                className={clsx(
                  "rounded-full px-2.5 py-1 transition",
                  filter === k ? "bg-surface-2 font-semibold text-text" : "text-muted hover:text-text",
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex shrink-0 rounded-full border border-line bg-surface p-0.5 text-xs">
            <button
              onClick={() => setView("waterfall")}
              className={clsx(
                "flex items-center gap-1 rounded-full px-2.5 py-1 transition",
                view === "waterfall" ? "bg-brand font-semibold text-brand-fg" : "text-muted hover:text-text",
              )}
            >
              <LayoutGrid size={13} /> 瀑布流
            </button>
            <button
              onClick={() => setView("stream")}
              className={clsx(
                "flex items-center gap-1 rounded-full px-2.5 py-1 transition",
                view === "stream" ? "bg-brand font-semibold text-brand-fg" : "text-muted hover:text-text",
              )}
            >
              <List size={13} /> 精读流
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      {visible.length === 0 ? (
        <div className="card-elevated rounded-3xl py-16 text-center text-sm text-muted">
          当前筛选下暂无内容，试试切换分类或清空搜索词。
        </div>
      ) : view === "waterfall" ? (
        <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 xl:columns-4">
          {visible.map((it) => (
            <MasonryCard key={it.id} item={it} />
          ))}
        </div>
      ) : (
        <div className="flex items-start gap-8">
          <div className="min-w-0 flex-1">
            {visible.map((it) => (
              <FeedCard key={it.id} item={it} />
            ))}
          </div>
          <RightRail />
        </div>
      )}

      {!loggedIn && list.length > GUEST_LIMIT && <LoginGate />}
      {loggedIn && visible.length > 0 && (
        <div className="py-8 text-center text-xs text-muted">
          已浏览全部 {visible.length} 篇内容 · 去「精选」探索更多视觉画廊
        </div>
      )}
    </main>
  );
}
