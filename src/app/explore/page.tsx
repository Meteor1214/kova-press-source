"use client";

import Link from "next/link";
import clsx from "clsx";
import { useState } from "react";
import { Heart, Lock, Sparkles, Users } from "lucide-react";
import { creators, exploreImages, fmtUSD, items, tags } from "@/lib/mock";
import { useDemo } from "@/components/demo-context";
import { LoginGate } from "@/components/right-rail";
import { PageHeader, Verified } from "@/components/ui";

const galleryTitles = [
  "极简书桌与自然光改造清单",
  "一个人用 Stripe 搭出全球收款页",
  "里斯本老城区的 72 小时步行地图",
  "过期胶片冲洗与底扫偏色修正",
  "现代建筑里的混凝土与木构细节",
  "从 0 到 1,000 订阅者的冷启动复盘",
  "独立开发者的定价心理与年付设计",
  "高水合度天然酵种酸面包全记录",
  "如何用 3 个 AI Agent 接管周报",
  "90 年代羊毛剪裁辨识图谱",
  "东京清澄白河独立书店巡礼",
  "把专栏做成高复购订阅产品的 6 件事",
];

export default function Explore() {
  const { loggedIn } = useDemo();
  const [tag, setTag] = useState("全部");
  const [sort, setSort] = useState("本周最热");

  const cards = exploreImages.map((n, i) => {
    const c = creators[i % creators.length];
    const kind = i % 5 === 1 ? "paid" : i % 7 === 3 ? "sub" : "free";
    return {
      n,
      c,
      kind,
      tag: tags[(i % (tags.length - 1)) + 1],
      title: galleryTitles[i % galleryTitles.length],
      likes: ((n * 43) % 860) + 35,
      price: [2.99, 4.99, 9.99, 14.99][i % 4],
    };
  });

  const filtered = tag === "全部" ? cards : cards.filter((x) => x.tag === tag);
  const visible = loggedIn ? filtered : filtered.slice(0, 12);
  const spotlights = items.filter((i) => i.kind === "post").slice(0, 2);

  return (
    <main className="space-y-6">
      <PageHeader title="精选画廊" subtitle="按视觉与话题发现高口碑付费专栏和独立创作者">
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="rounded-full border border-line bg-surface px-4 py-2 text-xs font-medium text-text outline-none"
        >
          <option>本周最热</option>
          <option>最新发布</option>
          <option>评分最高</option>
        </select>
      </PageHeader>

      {/* Two-card Editorial Spotlight */}
      <section className="grid gap-5 md:grid-cols-2">
        {spotlights.map((post) => {
          const author = creators.find((c) => c.handle === post.author) ?? creators[0];
          return (
            <Link
              key={post.id}
              href={`/p/${post.id}`}
              className="card-elevated group relative flex min-h-[240px] flex-col justify-end overflow-hidden rounded-3xl p-6 text-white"
            >
              <img
                src={post.cover}
                alt=""
                className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />
              <div className="relative">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold backdrop-blur-md">
                  <Sparkles size={11} /> 编辑部推荐 · {post.tag}
                </span>
                <h2 className="font-editorial mt-3 text-xl font-bold leading-snug sm:text-2xl">{post.title}</h2>
                <div className="mt-3 flex items-center gap-2 text-xs text-white/80">
                  <img src={author.avatar} alt="" className="h-5 w-5 rounded-full object-cover" />
                  <span>{author.name}</span>
                  <span>·</span>
                  <span>{author.publication}</span>
                </div>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Category Pills */}
      <div className="scrollbar-none flex gap-2 overflow-x-auto pb-1">
        {tags.map((t) => (
          <button
            key={t}
            onClick={() => setTag(t)}
            className={clsx(
              "shrink-0 rounded-full px-4 py-1.5 text-sm transition",
              tag === t
                ? "bg-text font-semibold text-bg"
                : "border border-line bg-surface text-muted hover:text-text",
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Dense Masonry Gallery */}
      <div className="columns-2 gap-4 sm:columns-3 xl:columns-4">
        {visible.map(({ n, c, kind, title, likes, price, tag: itemTag }) => (
          <Link
            key={n}
            href={n % 2 ? "/p/p1" : "/n/n1"}
            className="card-elevated group mb-4 block break-inside-avoid overflow-hidden rounded-2xl transition hover:-translate-y-0.5"
          >
            <div className="relative overflow-hidden">
              <img src={`/img/${n}.jpg`} alt="" className="w-full object-cover transition duration-500 group-hover:scale-105" />
              {kind === "paid" && (
                <span className="absolute left-2.5 top-2.5 flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
                  <Lock size={11} /> {fmtUSD(price)}
                </span>
              )}
              {kind === "sub" && (
                <span className="absolute left-2.5 top-2.5 flex items-center gap-1 rounded-full bg-[#0e746b]/90 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
                  <Users size={11} /> 订阅专享
                </span>
              )}
            </div>
            <div className="p-3.5">
              <div className="text-[11px] font-medium text-brand">{itemTag}</div>
              <div className="font-editorial mt-1 line-clamp-2 text-[15px] font-bold leading-snug">{title}</div>
              <div className="mt-2.5 flex items-center gap-2 text-xs text-muted">
                <img src={c.avatar} alt="" className="h-5 w-5 rounded-full object-cover" />
                <span className="truncate">{c.name}</span>
                {c.verified && <Verified />}
                <span className="ml-auto flex items-center gap-1 tabular-nums">
                  <Heart size={12} /> {likes}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {!loggedIn && <LoginGate />}
    </main>
  );
}
