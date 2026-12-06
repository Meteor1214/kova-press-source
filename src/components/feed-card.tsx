"use client";
import Link from "next/link";
import { Heart, Share2, ArrowUpRight } from "lucide-react";
import {
  accessNames,
  dateLabel,
  getCreator,
  pathFor,
  type Item,
} from "@/lib/mock";
import { reader } from "@/lib/demo";
import { change, useDemo } from "./demo-context";
import { useModal } from "./modals";
export function ItemShare({ item }: { item: Item }) {
  const open = useModal(),
    c = getCreator(item.author);
  return (
    <button
      className="icon"
      aria-label={"分享 " + item.title}
      onClick={() =>
        open({
          type: "share",
          object: {
            path: pathFor(item),
            title: item.title,
            author: c.name,
            publication: c.publication,
            summary: item.text,
            cover: item.cover,
          },
        })
      }
    >
      <Share2 size={15} />
    </button>
  );
}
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
  const c = getCreator(item.author),
    { s, requireReader } = useDemo();
  const liked = reader(s) && s.likes.includes(item.id);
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
        <img src={item.cover} alt="" loading="lazy" />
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
        <p>{item.text}</p>
        <div className="story-foot">
          <Link href={"/u/" + c.handle + "/"} title={c.publication}>
            <img src={c.avatar} alt="" />
            {c.name}
          </Link>
          <button
            aria-label={"喜欢 " + item.title}
            aria-pressed={liked}
            onClick={() =>
              requireReader(
                () =>
                  void change((d) => {
                    d.likes = d.likes.includes(item.id)
                      ? d.likes.filter((x) => x !== item.id)
                      : [...d.likes, item.id];
                  }),
              )
            }
          >
            <Heart size={14} fill={liked ? "currentColor" : "none"} />
            {item.likes + Number(liked)}
          </button>
          <ItemShare item={item} />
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
