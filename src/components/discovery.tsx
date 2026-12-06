"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Search, LayoutGrid, List } from "lucide-react";
import { creators, getCreator, items } from "@/lib/mock";
import { reader, shanghaiDay } from "@/lib/demo";
import { useDemo } from "./demo-context";
import { FeedCard } from "./feed-card";

export function Discovery({ explore = false }: { explore?: boolean }) {
  const { s } = useDemo(),
    [filter, setFilter] = useState("全部"),
    [query, setQuery] = useState(""),
    [topic, setTopic] = useState("全部主题"),
    [sort, setSort] = useState("本周最热"),
    [stream, setStream] = useState(false);
  const list = [...s.published, ...items].filter((i) => {
    const c = getCreator(i.author),
      valid =
        c.handle === "linusbuild"
          ? Math.max(
              Date.parse(c.memberUntil || "1970-01-01"),
              s.memberUntil,
            ) >= Date.parse(shanghaiDay())
          : c.memberUntil >= shanghaiDay();
    return (
      (filter === "全部" || (filter === "会员") === valid) &&
      (topic === "全部主题" || topic === c.field) &&
      [i.title, i.text, c.name, c.publication, c.field]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    );
  });
  const likes = (i: (typeof items)[number]) =>
    i.likes + Number(reader(s) && s.likes.includes(i.id));
  list.sort((a, b) => {
    if (explore && sort === "本周最热") return b.weekViews - a.weekViews;
    if (explore && sort === "最多喜欢") return likes(b) - likes(a);
    return Date.parse(b.date) - Date.parse(a.date);
  });
  return (
    <main>
      {!explore && (
        <section className="authors">
          <div className="section-line">
            <h2>本期主理人</h2>
            <Link href="/explore/">
              探索作品 <ArrowUpRight size={13} />
            </Link>
          </div>
          <div className="author-strip">
            {creators.map((c) => (
              <Link key={c.handle} href={"/u/" + c.handle + "/"}>
                <img src={c.avatar} alt="" />
                <div>
                  <strong>{c.name}</strong>
                  <small>{c.publication}</small>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
      <div className="page-heading">
        <h1>{explore ? "探索作品" : "内容广场"}</h1>
        <label className="search">
          <Search size={16} />
          <input
            aria-label="搜索作品或作者"
            placeholder="搜索作品、专栏或作者"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      <div className="filters">
        <div className="filter-group">
          <small>作者身份</small>
          <div className="seg">
            {["全部", "会员", "非会员"].map((f) => (
              <button
                key={f}
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <select
          aria-label="作品主题"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        >
          {["全部主题", ...new Set(creators.map((c) => c.field))].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <div className="push row">
          {explore ? (
            <select
              aria-label="探索排序"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              {["本周最热", "最新发布", "最多喜欢"].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          ) : (
            <div className="seg">
              <button
                aria-label="瀑布流"
                aria-pressed={!stream}
                onClick={() => setStream(false)}
              >
                <LayoutGrid size={15} />
              </button>
              <button
                aria-label="精读流"
                aria-pressed={stream}
                onClick={() => setStream(true)}
              >
                <List size={15} />
              </button>
            </div>
          )}
        </div>
      </div>
      {list.length ? (
        <div className={stream ? "stream" : explore ? "gallery" : "waterfall"}>
          {list.map((i) => (
            <FeedCard key={i.id} item={i} compact={stream} />
          ))}
        </div>
      ) : (
        <p className="panel empty">没有符合条件的作品。</p>
      )}
    </main>
  );
}
