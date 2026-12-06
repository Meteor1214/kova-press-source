"use client";
import Link from "next/link";
import { items } from "@/lib/mock";
import { reader, subscribed } from "@/lib/demo";
import { FeedCard } from "@/components/feed-card";
import { useDemo } from "@/components/demo-context";
import { Gate } from "@/components/ui";
export default function Subscriptions() {
  const { s } = useDemo();
  const list = [...s.published, ...items].filter(
    (i) =>
      subscribed(s, i.author) ||
      (s.following.includes(i.author) && i.access !== "members"),
  );
  return (
    <main>
      <div className="page-heading">
        <h1>我的订阅</h1>
      </div>
      {!reader(s) ? (
        <Gate title="登录后查看订阅收件箱" />
      ) : list.length ? (
        <div className="gallery">
          {list.map((i) => (
            <FeedCard item={i} key={i.id} />
          ))}
        </div>
      ) : (
        <section className="panel empty">
          <h2>收件箱还是空的</h2>
          <p>关注作者后，公开更新会出现在这里。</p>
          <Link className="btn" href="/">
            发现作者
          </Link>
        </section>
      )}
    </main>
  );
}
