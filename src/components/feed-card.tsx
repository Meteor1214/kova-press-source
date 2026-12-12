"use client";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  accessNames,
  dateLabel,
  getCreator,
  pathFor,
  type Item,
} from "@/lib/mock";
import { reader } from "@/lib/demo";
import { change, useDemo } from "./demo-context";
import { Photo } from "./article-body";
export function Follow({ handle }: { handle: string }) {
  const { s, requireReader } = useDemo();
  const followed = reader(s) && s.following.includes(handle);
  return (
    <button
      className="btn"
      aria-pressed={followed}
      onClick={() =>
        requireReader(
          () =>
            void change((d) => {
              d.following = d.following.includes(handle)
                ? d.following.filter((h) => h !== handle)
                : [...d.following, handle];
            }),
        )
      }
    >
      {followed ? "已关注" : "关注"}
    </button>
  );
}
export function FeedCard({
  item,
  compact = false,
}: {
  item: Item;
  compact?: boolean;
}) {
  const c = getCreator(item.author);
  return (
    <article
      className={"story" + (compact ? " compact" : "")}
      data-id={item.id}
    >
      <Link
        className="story-image"
        href={pathFor(item)}
        aria-label={item.title}
      >
        <Photo src={item.cover} alt="" loading="lazy" />
        <span>{accessNames[item.access]}</span>
      </Link>
      <div className="story-copy">
        <div className="dateline">
          <b>{c.field}</b>
          <time>{dateLabel(item.date).replaceAll("-", ".")}</time>
        </div>
        <Link className="story-title" href={pathFor(item)}>
          <h2>{item.title}</h2>
        </Link>
        {item.text && <p>{item.text}</p>}
        <div className="story-foot">
          <Link href={"/u/" + c.handle + "/"} title={c.publication}>
            <img src={c.avatar} alt="" />
            {c.name}
          </Link>
        </div>
      </div>
    </article>
  );
}
export function Directory({ list }: { list: Item[] }) {
  return (
    <div className="directory">
      {list.map((i) => (
        <Link key={i.id} href={pathFor(i)}>
          <time>{dateLabel(i.date).slice(5)}</time>
          <strong>{i.title}</strong>
          <small>{accessNames[i.access]}</small>
          <ArrowUpRight size={14} />
        </Link>
      ))}
    </div>
  );
}
