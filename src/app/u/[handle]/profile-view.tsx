"use client";
import Link from "next/link";
import { useState } from "react";
import { Share2 } from "lucide-react";
import {
  catalogue,
  dateLabel,
  getCreator,
  money,
  moneyFromCents,
} from "@/lib/mock";
import { ledgerState, reader, subscribed, total } from "@/lib/demo";
import { useDemo } from "@/components/demo-context";
import { Directory, Follow, FeedCard } from "@/components/feed-card";
import { useModal } from "@/components/modals";
import { ResumePanel } from "@/components/resume";
export function ProfileView({ handle }: { handle: string }) {
  const c = getCreator(handle),
    { s } = useDemo(),
    open = useModal(),
    [tab, setTab] = useState("全部作品");
  const list = [
      ...s.published.filter((i) => i.author === handle),
      ...catalogue(handle),
    ],
    own = reader(s) && handle === "linusbuild";
  return (
    <main className="profile">
      <section className="profile-head">
        <div>
          <div className="dateline">
            <b>{c.field}</b>
            <span>{c.publication}</span>
          </div>
          <h1>{c.name}</h1>
          <p>{c.bio}</p>
        </div>
        <img src={c.avatar} alt={c.name} />
      </section>
      <div className="profile-actions">
        <Follow handle={handle} />
        {c.monthlyPrice > 0 && (
          <button
            className="btn primary"
            onClick={() => open({ type: "subscribe", handle })}
          >
            {subscribed(s, handle)
              ? "已订阅"
              : "订阅 · " + money(c.monthlyPrice) + "/月"}
          </button>
        )}
        {handle !== "tablecraft" && (
          <button
            className="btn"
            disabled={!c.contact}
            onClick={() => open({ type: "contact", handle })}
          >
            {c.contact ? "联系" : "暂不接洽"}
          </button>
        )}
        <button
          className="btn push"
          onClick={() =>
            open({
              type: "share",
              object: {
                path: "/u/" + handle + "/",
                title: c.name + " · 个人履历",
                summary: c.bio,
                author: c.name,
                publication: c.publication,
                cover: c.avatar,
              },
            })
          }
        >
          <Share2 size={14} /> 分享
        </button>
      </div>
      <div className="profile-meta">
        <b>已发布 {list.length} 篇</b>
        <span>最近更新 {dateLabel(list[0].date)}</span>
        <span>{c.plan}</span>
      </div>
      {own && (
        <Link className="owner-link" href="/earn/">
          已邀请 {s.invitees.length} 人｜已确认邀请收益{" "}
          {moneyFromCents(
            total(s.ledger.filter((r) => ledgerState(s, r) !== "待确认")),
          )}{" "}
          · 查看明细 ↗
        </Link>
      )}
      <div className="tabs">
        {["全部作品", "专栏目录", "个人履历"].map((t) => (
          <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      {tab === "个人履历" ? (
        <ResumePanel c={c} />
      ) : tab === "专栏目录" ? (
        <div className="panel">
          <h2>{c.publication}</h2>
          <Directory list={list} />
        </div>
      ) : (
        <div className="gallery">
          {list.map((i) => (
            <FeedCard key={i.id} item={i} />
          ))}
        </div>
      )}
    </main>
  );
}
