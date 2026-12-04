"use client";

import Link from "next/link";
import clsx from "clsx";
import { useState } from "react";
import { Grid3x3, LayoutList, Mail, Sparkles } from "lucide-react";
import { getCreator, items } from "@/lib/mock";
import { FeedCard, MasonryCard } from "@/components/feed-card";
import { useSubscribe } from "@/components/modals";
import { Verified } from "@/components/ui";

const tabs = ["全部作品", "深度文章", "视觉网格", "关于专栏"];

export function ProfileView({ handle }: { handle: string }) {
  const c = getCreator(handle);
  const { openSubscribe } = useSubscribe();
  const [tab, setTab] = useState(0);
  const own = items.filter((i) => i.author === handle);
  const list = own.length ? own : items.slice(0, 6);
  const shown = tab === 1 ? list.filter((i) => i.kind === "post") : list;
  const grid = Array.from({ length: 12 }, (_, i) => ((c.handle.length * 3 + i * 5) % 26) + 1);

  return (
    <main className="mx-auto max-w-[1040px] space-y-6">
      {/* Editorial Creator Banner Card */}
      <section className="card-elevated overflow-hidden rounded-3xl">
        <div className="h-28 bg-gradient-to-r from-brand/20 via-brand-soft to-earn-soft sm:h-36" />
        <div className="px-6 pb-6 sm:px-9">
          <div className="-mt-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="flex items-end gap-4">
              <img
                src={c.avatar}
                alt=""
                className="h-24 w-24 rounded-3xl border-4 border-surface object-cover shadow-md"
              />
              <div className="pb-1">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                    {c.field}
                  </span>
                  {c.rank && <span className="text-xs font-medium text-earn">{c.rank}</span>}
                </div>
                <h1 className="font-editorial mt-1 flex items-center gap-1.5 text-2xl font-bold sm:text-3xl">
                  {c.name} {c.verified && <Verified />}
                </h1>
                <div className="text-xs text-muted">@{c.handle} · {c.publication}</div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => openSubscribe(c.handle)}
                className="rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
              >
                订阅 · ${c.monthly}/月起
              </button>
              <button className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2.5 text-sm font-semibold hover:bg-surface-2">
                <Mail size={15} /> 联系
              </button>
            </div>
          </div>

          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-muted sm:text-[15px]">{c.bio}</p>

          <div className="mt-5 flex flex-wrap items-center gap-6 text-sm">
            <div>
              <span className="font-editorial text-lg font-bold">{c.subscribers}</span>{" "}
              <span className="text-xs text-muted">订阅者</span>
            </div>
            <div>
              <span className="font-editorial text-lg font-bold">{list.length}</span>{" "}
              <span className="text-xs text-muted">已发布</span>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1 text-xs text-muted">
              <Sparkles size={12} className="text-brand" /> 年付仅 ${c.yearly}/年（省 {Math.round((1 - c.yearly / (c.monthly * 12)) * 100)}%）
            </div>
          </div>

          <div className="mt-6 flex gap-1 border-t border-line pt-3">
            {tabs.map((t, i) => (
              <button
                key={t}
                onClick={() => setTab(i)}
                className={clsx(
                  "flex items-center gap-1.5 rounded-full px-4 py-2 text-sm transition",
                  tab === i ? "bg-text font-semibold text-bg" : "text-muted hover:bg-surface-2 hover:text-text",
                )}
              >
                {i === 0 && <LayoutList size={14} />}
                {i === 2 && <Grid3x3 size={14} />}
                {t}
              </button>
            ))}
          </div>
        </div>
      </section>

      {tab === 2 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {grid.map((n, i) => (
            <Link
              key={i}
              href={i % 2 ? "/p/p1" : "/n/n1"}
              className="card-elevated group aspect-[4/5] overflow-hidden rounded-2xl"
            >
              <img
                src={`/img/${n}.jpg`}
                alt=""
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
            </Link>
          ))}
        </div>
      ) : tab === 3 ? (
        <section className="card-elevated rounded-3xl p-7">
          <h2 className="font-editorial text-xl font-bold">关于《{c.publication}》</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">{c.bio}</p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            本专栏每周更新 1–2 篇深度文章与若干视觉动态。单篇付费内容购买后永久有效，订阅会员可阅读全部历史专享归档并参与专属讨论。
          </p>
        </section>
      ) : tab === 0 ? (
        <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
          {shown.map((it) => (
            <MasonryCard key={it.id} item={it} />
          ))}
        </div>
      ) : (
        <div className="mx-auto max-w-[760px]">
          {shown.map((it) => (
            <FeedCard key={it.id} item={it} />
          ))}
        </div>
      )}
    </main>
  );
}
