"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Eye, Heart, Lock, MessageCircle, Repeat2, Sparkles, Star } from "lucide-react";
import clsx from "clsx";
import { fmtUSD, getCreator, type Item } from "@/lib/mock";
import { AuthorHover } from "@/components/author-hover";
import { ShareEarn } from "@/components/feed-card";
import { useDemo } from "@/components/demo-context";
import { useSubscribe } from "@/components/modals";
import { AccessBadge, Verified } from "@/components/ui";

const freeParas = [
  "这篇文章回答的是很多独立创作者反复问我的同一个问题：不融资、不组大团队，一个人靠业余时间，能不能把一款小众工具或深度专栏做成稳定的美元现金流？",
  "先放结论：决定生死的一向不是技术栈，而是「切入一个已经有人愿意掏钱包的痛点」。我当时用了一个最笨但最管用的验证法——在三个海外垂直社区各发了一条提问帖，不推销产品，只问大家现在怎么解决、每月花多少钱。",
  "48 小时内收到 120 多条真实反馈，其中 31 个人直接留下邮箱，说只要做出来就愿意付费试用。这就是我决定周末动工的全部理由。",
];

const paidParas = [
  "## 第一版：只做核心功能与收款页",
  "第一版只花了两天。一页清晰说明价值的落地页 + 核心工具 + Stripe Checkout 付款按钮。没有复杂设置、没有多角色权限。上线第一周拿到 19 位付费用户，MRR 171 美元。",
  "## 三轮定价试验：为什么涨价反而退款更少",
  "我把价格从 $9、$19 一路试到 $29，每轮跑满两周。结果非常反直觉：涨到 $29 后转化率只下降了 18%，月收入却拉高了 2.6 倍，而且工单和退款率反而腰斩——因为真正高频使用的专业用户根本不在乎这 20 美元差价。",
];

export function PostView({ item }: { item: Item }) {
  const c = getCreator(item.author);
  const { loggedIn, openLogin, toast } = useDemo();
  const { openCheckout, openSubscribe } = useSubscribe();
  const [unlocked, setUnlocked] = useState(false);
  const [rating, setRating] = useState(0);

  const locked =
    !unlocked && (item.access === "paid" || item.access === "subscribers" || (item.access === "login" && !loggedIn));

  return (
    <main className="mx-auto max-w-[780px]">
      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-muted hover:text-text"
        >
          <ArrowLeft size={14} /> 返回广场
        </Link>
        <ShareEarn id={item.id} />
      </div>

      <article className="card-elevated rounded-3xl px-6 py-8 sm:px-12 sm:py-11">
        <div className="flex flex-wrap items-center gap-2.5">
          <AccessBadge access={item.access} price={item.price} />
          <span className="text-xs font-medium text-brand">{item.tag}</span>
          <span className="text-xs text-muted">· {item.date}</span>
        </div>

        <h1 className="font-editorial mt-4 text-3xl font-bold leading-snug tracking-tight sm:text-[38px]">
          {item.title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-muted">{item.text}</p>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-y border-line py-4">
          <div className="flex items-center gap-3">
            <img src={c.avatar} alt="" className="h-11 w-11 rounded-2xl object-cover" />
            <div>
              <AuthorHover handle={c.handle}>
                <Link href={`/u/${c.handle}`} className="flex items-center gap-1 text-sm font-semibold hover:underline">
                  {c.name} {c.verified && <Verified />}
                </Link>
              </AuthorHover>
              <div className="flex items-center gap-2.5 text-xs text-muted">
                <span>{c.publication}</span>
                <span>·</span>
                <span className="flex items-center gap-1">
                  <Eye size={12} /> {item.views.toLocaleString()} 阅读
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={() => openSubscribe(c.handle)}
            className="rounded-full bg-brand px-5 py-2 text-xs font-semibold text-brand-fg hover:bg-brand-hover"
          >
            订阅专栏
          </button>
        </div>

        {item.cover && (
          <img src={item.cover} alt="" className="mt-8 w-full rounded-2xl border border-line object-cover" />
        )}

        <div className="mt-8 space-y-6 text-[17px] leading-[1.9]">
          {freeParas.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>

        {locked ? (
          <div className="relative mt-4">
            <div className="fade-bottom pointer-events-none select-none space-y-5 text-[17px] leading-[1.9] blur-[3px]">
              {paidParas.slice(0, 2).map((p) => (
                <p key={p}>{p.replace("## ", "")}</p>
              ))}
            </div>
            <div className="mt-5 rounded-3xl border border-brand/25 bg-gradient-to-b from-brand-soft/70 to-surface p-8 text-center">
              {item.access === "paid" && (
                <>
                  <div className="mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-paid-soft text-paid">
                    <Lock size={19} />
                  </div>
                  <h3 className="font-editorial mt-3 text-xl font-bold">解锁剩余 {item.paidWords?.toLocaleString()} 字完整内容</h3>
                  <p className="mt-1.5 text-sm text-muted">一次美元购买，永久阅读并开放已购评分权限</p>
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <button
                      onClick={() =>
                        openCheckout({ title: item.title ?? "", amount: item.price ?? 0, onPaid: () => setUnlocked(true) })
                      }
                      className="rounded-full bg-brand px-7 py-2.5 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
                    >
                      {fmtUSD(item.price ?? 0)} 立即解锁
                    </button>
                    <button
                      onClick={() => openSubscribe(c.handle)}
                      className="rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-semibold hover:bg-surface-2"
                    >
                      或 {fmtUSD(c.monthly)}/月 订阅全部
                    </button>
                  </div>
                </>
              )}
              {item.access === "subscribers" && (
                <>
                  <div className="mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-brand-soft text-brand">
                    <Sparkles size={19} />
                  </div>
                  <h3 className="font-editorial mt-3 text-xl font-bold">订阅 {c.publication} 阅读全文</h3>
                  <p className="mt-1.5 text-sm text-muted">解锁本文及作者全部往期专享归档，随时可取消</p>
                  <button
                    onClick={() =>
                      openCheckout({ title: `${c.publication} · 月度订阅`, amount: c.monthly, onPaid: () => setUnlocked(true) })
                    }
                    className="mt-5 rounded-full bg-brand px-7 py-2.5 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
                  >
                    {fmtUSD(c.monthly)}/月 开通订阅
                  </button>
                </>
              )}
              {item.access === "login" && (
                <>
                  <h3 className="font-editorial text-xl font-bold">登录账号即可免费读完全文</h3>
                  <button
                    onClick={openLogin}
                    className="mt-5 rounded-full bg-brand px-7 py-2.5 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
                  >
                    使用 X 登录
                  </button>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-6 text-[17px] leading-[1.9]">
            {paidParas.map((p) =>
              p.startsWith("## ") ? (
                <h2 key={p} className="font-editorial pt-4 text-2xl font-bold">
                  {p.slice(3)}
                </h2>
              ) : (
                <p key={p}>{p}</p>
              ),
            )}
          </div>
        )}

        <div className="mt-10 flex items-center justify-between border-y border-line py-4 text-muted">
          <div className="flex gap-6 text-sm">
            <span className="flex items-center gap-1.5">
              <Heart size={17} /> {item.likes}
            </span>
            <span className="flex items-center gap-1.5">
              <MessageCircle size={17} /> {item.comments}
            </span>
            <span className="flex items-center gap-1.5">
              <Repeat2 size={18} /> {item.restacks}
            </span>
          </div>
          <ShareEarn id={item.id} />
        </div>

        <div className="mx-auto mt-8 max-w-md rounded-2xl border border-line bg-bg/70 p-5 text-center">
          <div className="flex items-center justify-center gap-5">
            <div>
              <div className="font-editorial text-3xl font-bold">{item.rating ?? "—"}</div>
              <div className="text-xs text-muted">{item.ratingCount ? `${item.ratingCount} 位已购读者评分` : "暂无评分"}</div>
            </div>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  disabled={locked}
                  onClick={() => {
                    setRating(s);
                    toast(`感谢打分：${s} 星`);
                  }}
                  className={clsx(
                    "transition disabled:cursor-not-allowed",
                    s <= (rating || Math.round(item.rating ?? 0)) ? "text-earn" : "text-line",
                  )}
                >
                  <Star size={23} fill="currentColor" />
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 border-t border-line pt-3 text-xs text-muted">
            {locked ? "仅已购或有效订阅读者可评分，保证口碑真实" : "你已解锁本文，点击上方星标发表真实评价"}
          </div>
        </div>

        <section className="mt-10">
          <h3 className="font-editorial mb-4 text-lg font-bold">读者讨论 ({item.comments})</h3>
          {[
            { a: "/av/5.jpg", n: "Mia Park", t: "涨价后退款反而变少那一段太真实了，低价用户往往对预期最敏感。" },
            { a: "/av/6.jpg", n: "Hana Ito", t: "非常有启发，分享给做独立站的朋友了！" },
          ].map((cm) => (
            <div key={cm.n} className="flex gap-3 border-b border-line py-4 last:border-b-0">
              <img src={cm.a} alt="" className="h-9 w-9 rounded-xl object-cover" />
              <div>
                <div className="text-sm font-semibold">{cm.n}</div>
                <p className="mt-1 text-sm leading-relaxed text-muted">{cm.t}</p>
              </div>
            </div>
          ))}
        </section>
      </article>
    </main>
  );
}
