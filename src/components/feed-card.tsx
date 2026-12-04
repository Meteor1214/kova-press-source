"use client";

import Link from "next/link";
import { ArrowUpRight, Eye, Heart, MessageCircle, Repeat2, Share2, Star } from "lucide-react";
import clsx from "clsx";
import { useState } from "react";
import { getCreator, type Item } from "@/lib/mock";
import { AuthorHover } from "./author-hover";
import { ImageGrid } from "./image-grid";
import { AccessBadge, Verified } from "./ui";
import { useDemo } from "./demo-context";
import { useSubscribe } from "./modals";

export function ShareEarn({ id, compact }: { id: string; compact?: boolean }) {
  const { requireLogin, toast } = useDemo();
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        requireLogin(() => toast(`已复制推广链接 kova.press/p/${id}?ref=LINUS26`));
      }}
      className="inline-flex items-center gap-1 rounded-full bg-earn-soft px-2.5 py-1 text-xs font-semibold text-earn transition hover:brightness-95"
    >
      <Share2 size={12} />
      {compact ? "分佣" : "分享赚佣"}
    </button>
  );
}

export function MasonryCard({ item }: { item: Item }) {
  const c = getCreator(item.author);
  const { requireLogin } = useDemo();
  const [liked, setLiked] = useState(false);
  const href = item.kind === "post" ? `/p/${item.id}` : `/n/${item.id}`;
  const cover = item.cover || item.images[0];

  return (
    <article className="card-elevated group mb-5 break-inside-avoid overflow-hidden rounded-2xl transition duration-200 hover:-translate-y-0.5">
      {cover && (
        <Link href={href} className="relative block overflow-hidden">
          <img
            src={cover}
            alt=""
            className="w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3">
            <AccessBadge access={item.access} price={item.price} overlay />
            {item.kind === "note" && item.images.length > 1 && (
              <span className="rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-md">
                {item.images.length} 图
              </span>
            )}
          </div>
        </Link>
      )}

      <div className="p-4">
        <div className="mb-2 flex items-center justify-between gap-2 text-[11px] text-muted">
          <span className="font-medium text-brand">{item.tag}</span>
          <span>{item.time}</span>
        </div>

        <Link href={href} className="block">
          {item.kind === "post" ? (
            <>
              <h3 className="font-editorial text-[18px] font-bold leading-snug tracking-tight group-hover:text-brand transition">
                {item.title}
              </h3>
              <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-muted">{item.text}</p>
            </>
          ) : (
            <p className="line-clamp-4 text-[14px] leading-relaxed">{item.text}</p>
          )}
        </Link>

        {item.kind === "post" && (
          <div className="mt-3 flex flex-wrap items-center gap-2.5 text-xs text-muted">
            <span className="flex items-center gap-1">
              <Eye size={12} /> {item.views.toLocaleString()}
            </span>
            {item.rating && (
              <span className="flex items-center gap-0.5 font-medium text-earn">
                <Star size={12} fill="currentColor" /> {item.rating}
                <span className="font-normal text-muted">({item.ratingCount})</span>
              </span>
            )}
            {item.paidWords && <span className="text-[11px]">约 {item.paidWords.toLocaleString()} 字</span>}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
          <AuthorHover handle={c.handle}>
            <Link href={`/u/${c.handle}`} className="flex min-w-0 items-center gap-2">
              <img src={c.avatar} alt="" className="h-6 w-6 rounded-full object-cover" />
              <span className="truncate text-xs font-semibold hover:underline">{c.name}</span>
              {c.verified && <Verified />}
            </Link>
          </AuthorHover>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              onClick={() => requireLogin(() => setLiked(!liked))}
              className={clsx(
                "flex items-center gap-1 rounded-full px-2 py-1 text-xs text-muted hover:bg-surface-2",
                liked && "text-rose-500",
              )}
            >
              <Heart size={13} fill={liked ? "currentColor" : "none"} />
              <span className="tabular-nums">{item.likes + (liked ? 1 : 0)}</span>
            </button>
            <ShareEarn id={item.id} compact />
          </div>
        </div>
      </div>
    </article>
  );
}

export function FeedCard({ item }: { item: Item }) {
  const c = getCreator(item.author);
  const { requireLogin } = useDemo();
  const { openSubscribe } = useSubscribe();
  const [liked, setLiked] = useState(false);
  const href = item.kind === "post" ? `/p/${item.id}` : `/n/${item.id}`;

  return (
    <article className="card-elevated mb-4 rounded-2xl p-5 transition hover:border-muted/40">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <AuthorHover handle={c.handle}>
            <Link href={`/u/${c.handle}`}>
              <img src={c.avatar} alt="" className="h-10 w-10 rounded-2xl object-cover" />
            </Link>
          </AuthorHover>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-sm">
              <AuthorHover handle={c.handle}>
                <Link href={`/u/${c.handle}`} className="flex items-center gap-1 font-semibold hover:underline">
                  {c.name} {c.verified && <Verified />}
                </Link>
              </AuthorHover>
              <span className="text-xs text-muted">· {c.publication}</span>
            </div>
            <div className="text-xs text-muted">{item.time} · {item.tag}</div>
          </div>
        </div>
        <button
          onClick={() => openSubscribe(c.handle)}
          className="shrink-0 rounded-full border border-brand/30 bg-brand-soft px-3.5 py-1 text-xs font-semibold text-brand transition hover:bg-brand hover:text-brand-fg"
        >
          订阅
        </button>
      </div>

      <Link href={href} className="mt-4 block">
        {item.kind === "post" ? (
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="min-w-0 flex-1">
              <div className="mb-2 flex items-center gap-2">
                <AccessBadge access={item.access} price={item.price} />
                {item.rating && (
                  <span className="flex items-center gap-0.5 text-xs font-medium text-earn">
                    <Star size={12} fill="currentColor" /> {item.rating} ({item.ratingCount})
                  </span>
                )}
              </div>
              <h3 className="font-editorial text-xl font-bold leading-snug tracking-tight hover:text-brand transition">
                {item.title}
              </h3>
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{item.text}</p>
            </div>
            {item.cover && (
              <img src={item.cover} alt="" className="h-44 w-full shrink-0 rounded-xl object-cover sm:h-32 sm:w-44" />
            )}
          </div>
        ) : (
          <p className="text-[15px] leading-relaxed">{item.text}</p>
        )}
      </Link>

      {item.kind === "note" && <ImageGrid images={item.images} />}

      <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-muted">
        <div className="flex items-center gap-5 text-xs">
          <button
            onClick={() => requireLogin(() => setLiked(!liked))}
            className={clsx("flex items-center gap-1.5 hover:text-rose-500", liked && "text-rose-500")}
          >
            <Heart size={15} fill={liked ? "currentColor" : "none"} /> {item.likes + (liked ? 1 : 0)}
          </button>
          <Link href={href} className="flex items-center gap-1.5 hover:text-text">
            <MessageCircle size={15} /> {item.comments}
          </Link>
          <button onClick={() => requireLogin()} className="flex items-center gap-1.5 hover:text-ok">
            <Repeat2 size={16} /> {item.restacks}
          </button>
          <Link href={href} className="hidden items-center gap-1 hover:text-brand sm:flex">
            阅读全文 <ArrowUpRight size={13} />
          </Link>
        </div>
        <ShareEarn id={item.id} />
      </div>
    </article>
  );
}
