"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ArrowLeft, BookOpen } from "lucide-react";
import {
  accessNames,
  catalogue,
  dateLabel,
  getCreator,
  type Item,
} from "@/lib/mock";
import { reader, subscribed } from "@/lib/demo";
import { useDemo } from "@/components/demo-context";
import { useModal } from "@/components/modals";
import { ArticleBody } from "@/components/article-body";
import { Comments, PostActions, Promote } from "@/components/post-actions";
import { Directory, Follow } from "@/components/feed-card";
export function LocalWork({ kind }: { kind: Item["kind"] }) {
  const { s } = useDemo();
  const query = useSyncExternalStore(
    () => () => {},
    () => location.search,
    () => "",
  );
  const id = new URLSearchParams(query).get("id"),
    work = s.published.find((i) => i.id === id && i.kind === kind);
  return work ? (
    <PostView item={work} />
  ) : (
    <section className="panel empty">
      <h1>本机发布的作品</h1>
      <p>此作品仅保存在创建它的浏览器中。</p>
      <Link href="/">返回广场</Link>
    </section>
  );
}
export function PostView({ item }: { item: Item }) {
  const { s } = useDemo(),
    open = useModal(),
    c = getCreator(item.author);
  const locked =
    item.access === "members" &&
    !subscribed(s, item.author) &&
    !(
      reader(s) &&
      item.id.startsWith("local-") &&
      item.author === "linusbuild"
    );
  const list = [
    ...s.published.filter((i) => i.author === c.handle),
    ...catalogue(c.handle),
  ].filter((i) => i.id !== item.id);
  return (
    <main className="reading">
      <div className="section-line">
        <Link href="/">
          <ArrowLeft size={14} /> 内容广场
        </Link>
      </div>
      <div className="reading-layout">
        <article className="paper">
          <div className="dateline">
            <b>
              {item.access === "sample"
                ? "免费完整样章"
                : accessNames[item.access]}
            </b>
            <time>{dateLabel(item.date)}</time>
          </div>
          <h1 className={item.autoTitle && !locked ? "sr-only" : undefined}>
            {item.title}
          </h1>
          {!item.rich && <p className="deck">{item.text}</p>}
          <div className="byline">
            <Link href={"/u/" + c.handle + "/"}>
              <img src={c.avatar} alt="" />
            </Link>
            <div>
              <Link href={"/u/" + c.handle + "/"}>
                <b>{c.name}</b>
              </Link>
              <small>{c.publication}</small>
            </div>
            <div className="push">
              <Follow handle={c.handle} />
            </div>
          </div>
          {item.rich ? (
            !locked && <ArticleBody doc={item.rich} />
          ) : (
            <>
              <img className="lead-photo" src={item.cover} alt="" />
              <div className="prose">
                {(locked
                  ? item.body.slice(0, item.id.startsWith("local-") ? 0 : 1)
                  : item.body
                ).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </>
          )}
          {locked && (
            <section className="paywall">
              <BookOpen size={23} />
              <h2>订阅本专栏阅读全文</h2>
              <p>以上为公开试读。订阅《{c.publication}》可读本栏全部文章。</p>
              <button
                className="btn primary"
                onClick={() => open({ type: "subscribe", handle: c.handle })}
              >
                查看月付订阅
              </button>
            </section>
          )}
          <div className="section-line endnote">
            <span>
              {locked ? "试读结束" : "全文完"} · {c.publication}
            </span>
            <Promote item={item} />
          </div>
        </article>
        <aside className="rail-holder">
          <PostActions item={item} />
        </aside>
      </div>
      <Comments key={item.id} item={item} />
      {!!list.length && (
        <section className="panel">
          <h2>同栏作品</h2>
          <Directory list={list} />
        </section>
      )}
    </main>
  );
}
