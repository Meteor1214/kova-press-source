"use client";
import Link from "next/link";
import { useDemo } from "@/components/demo-context";
import { Settlement } from "@/components/settlements";
import { Directory } from "@/components/feed-card";
import { Gate } from "@/components/ui";
import { useModal } from "@/components/modals";
import { catalogue, getCreator, items, money } from "@/lib/mock";
import { member, shanghaiDay, usedQuota } from "@/lib/demo";
export default function Me() {
  const { s } = useDemo(),
    open = useModal();
  if (s.role === "游客")
    return (
      <main className="narrow">
        <Gate title="登录后进入我的中心" />
      </main>
    );
  if (s.role === "站长")
    return (
      <main className="dashboard">
        <div className="page-heading">
          <h1>站点运营</h1>
        </div>
        <Settlement admin />
      </main>
    );
  return (
    <main className="dashboard">
      <div className="page-heading">
        <h1>我的中心</h1>
        <Link className="btn" href="/u/linusbuild/">
          Linus Zhou 的主页 ↗
        </Link>
      </div>
      <div className="two-col">
        <section className="panel">
          <h2>{member(s) ? "平台会员" : "普通用户"}</h2>
          <p>
            今日已发布 {usedQuota(s)} / {member(s) ? 20 : 3} 条
            {member(s) && " · 有效至 " + shanghaiDay(s.memberUntil)}
          </p>
          <button className="btn" onClick={() => open({ type: "membership" })}>
            查看平台会员权益
          </button>
        </section>
        <section className="panel">
          <h2>我的专栏</h2>
          <p>独立开发账本</p>
          <Link className="btn primary" href="/write/">
            创作新作品
          </Link>
        </section>
      </div>
      <Settlement />
      <section className="panel">
        <h2>订阅与订单</h2>
        {s.orders.length ? (
          [...s.orders].reverse().map((o) => (
            <div key={o.id} className="ledger-row">
              <b>{o.title}</b>
              <span>
                {o.id} · {o.method}
              </span>
              <span>
                {money(o.amount)} ·{" "}
                {o.until ? "到期 " + shanghaiDay(o.until) : "单账号授权"}
              </span>
              <small>{o.delivery}</small>
            </div>
          ))
        ) : (
          <p className="hint">暂无订单。</p>
        )}
      </section>
      {!!s.contacts.length && (
        <section className="panel">
          <h2>已提交合作请求</h2>
          {s.contacts.map((c, i) => (
            <div className="ledger-row" key={i}>
              <b>{c.subject}</b>
              <span>{getCreator(c.author).name} · 等待回复</span>
            </div>
          ))}
        </section>
      )}
      <section className="panel">
        <h2>我的保存</h2>
        {s.saved.length ? (
          <Directory
            list={[...s.published, ...items].filter((item) =>
              s.saved.includes(item.id),
            )}
          />
        ) : (
          <p className="hint">点击文章或动态旁的书签，就能在这里找到它。</p>
        )}
      </section>
      <section className="panel">
        <h2>我的作品</h2>
        <Directory list={[...s.published, ...catalogue("linusbuild")]} />
      </section>
    </main>
  );
}
