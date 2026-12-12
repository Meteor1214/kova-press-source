"use client";
import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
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

const profileTabs = [
  ["works", "全部作品"],
  ["directory", "专栏目录"],
  ["resume", "个人履历"],
] as const;

function listenForTabChange(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}

function activeTab() {
  return profileTabs.find(([id]) => location.hash === "#" + id)?.[0] ?? "works";
}

export function ProfileView({ handle }: { handle: string }) {
  const c = getCreator(handle),
    { s } = useDemo(),
    open = useModal(),
    tab = useSyncExternalStore(listenForTabChange, activeTab, () => "works");
  const list = [
      ...s.published.filter((i) => i.author === handle),
      ...catalogue(handle),
    ],
    own = reader(s) && handle === "linusbuild";
  // A shared résumé opens on its cover, including after switching from a scrolled gallery.
  useEffect(() => {
    if (tab === "resume") window.scrollTo(0, 0);
  }, [tab]);

  return (
    <main className={tab === "resume" ? "profile profile-folio" : "profile"}>
      {tab !== "resume" && (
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
      )}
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
        {handle !== "tablecraft" && (tab !== "resume" || c.contact) && (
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
                path: "/u/" + handle + "/" + (tab === "works" ? "" : "#" + tab),
                title:
                  c.name +
                  " · " +
                  (tab === "resume" ? "个人履历" : c.publication),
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
      {tab !== "resume" && (
        <div className="profile-meta">
          <b>已发布 {list.length} 篇</b>
          <span>最近更新 {dateLabel(list[0].date)}</span>
          <span>{c.plan}</span>
        </div>
      )}
      {own && (
        <Link className="owner-link" href="/earn/">
          已邀请 {s.invitees.length} 人｜已确认邀请收益{" "}
          {moneyFromCents(
            total(s.ledger.filter((r) => ledgerState(s, r) !== "待确认")),
          )}{" "}
          · 查看明细 ↗
        </Link>
      )}
      <div className="tabs profile-tabs" id={tab}>
        {profileTabs.map(([id, label]) => (
          <button
            key={id}
            aria-pressed={id === tab}
            onClick={() => {
              location.hash = id;
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "resume" ? (
        <div className="profile-pages">
          <ResumePanel c={c} works={list} />
        </div>
      ) : tab === "directory" ? (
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
