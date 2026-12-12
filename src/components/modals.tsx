"use client";
import { createContext, useContext, useState } from "react";
import Link from "next/link";
import { Check, CreditCard, LockKeyhole } from "lucide-react";
import { pathFor, catalogue, dateLabel, getCreator, money } from "@/lib/mock";
import {
  addMonths,
  member,
  newId,
  productInfo,
  reader,
  shanghaiDay,
  subscribed,
  type Product,
} from "@/lib/demo";
import { change, useDemo } from "./demo-context";

import { Dialog } from "./ui";
import { ShareDialog, type ShareObject } from "./share";

type Modal =
  | { type: "subscribe" | "contact"; handle: string }
  | { type: "membership" }
  | { type: "pay"; product: Product; after?: () => void }
  | { type: "share"; object: ShareObject };
const Ctx = createContext<((m: Modal) => void) | null>(null);
export function useModal() {
  const open = useContext(Ctx);
  if (!open) throw Error("Missing ModalProvider");
  return open;
}
export function ModalProvider({ children }: { children: React.ReactNode }) {
  const { requireReader } = useDemo();
  const [m, set] = useState<Modal | null>(null);
  const open = (m: Modal) => {
    if (m.type === "share") set(m);
    else requireReader(() => set(m));
  };
  const close = () => set(null);
  return (
    <Ctx.Provider value={open}>
      {children}
      {m?.type === "share" && <ShareDialog obj={m.object} close={close} />}
      {m?.type === "pay" && (
        <Checkout product={m.product} after={m.after} close={close} />
      )}
      {m?.type === "subscribe" && (
        <Subscription handle={m.handle} close={close} />
      )}
      {m?.type === "membership" && <Membership close={close} />}
      {m?.type === "contact" && <Contact handle={m.handle} close={close} />}
    </Ctx.Provider>
  );
}
function Subscription({
  handle,
  close,
}: {
  handle: string;
  close: () => void;
}) {
  const [openedAt] = useState(Date.now);
  const c = getCreator(handle);
  const { s } = useDemo(),
    open = useModal();
  const active = subscribed(s, handle);
  const all = [
      ...s.published.filter((i) => i.author === handle),
      ...catalogue(handle),
    ],
    list = all.filter((i) => i.kind === "post" || i.access === "members");
  const last = [...s.orders]
    .reverse()
    .find((o) => o.product.kind === "column" && o.product.handle === handle);
  return (
    <Dialog title={c.publication} onClose={close}>
      <div className="byline">
        <img src={c.avatar} alt="" />
        <div>
          <b>{c.name}</b>
          <small>
            {list.length} 篇可读文章 · 最近更新 {dateLabel(all[0].date)}
          </small>
        </div>
      </div>
      <div className="invoice">
        <div>
          <small>月付 · 到期手动续订</small>
          <strong>
            {money(c.monthlyPrice)}
            <small> / 月</small>
          </strong>
        </div>
        <p>
          到期日{" "}
          {shanghaiDay(active && last ? last.until : addMonths(openedAt, 1))}
        </p>
      </div>
      <details open>
        <summary>本期可读目录</summary>
        {list.map((i) => (
          <Link
            onClick={close}
            className="toc-link"
            key={i.id}
            href={pathFor(i)}
          >
            {i.title}
            <small>{i.access === "sample" ? "样章" : "订阅"}</small>
          </Link>
        ))}
      </details>
      <p className="hint">
        {c.plan}{" "}
        停更时暂停新售，由编辑部联系读者安排延期或按未履约期间申请退款。年付将在连续交付验证后开放。
      </p>
      <button
        className="btn primary full"
        disabled={active}
        onClick={() =>
          open({ type: "pay", product: { kind: "column", handle } })
        }
      >
        {active ? "订阅有效" : "前往收银台"}
      </button>
    </Dialog>
  );
}
function Membership({
  close,
  contact,
}: {
  close: () => void;
  contact?: string;
}) {
  const open = useModal();
  return (
    <Dialog title={contact ? "非会员不可联系" : "平台会员"} onClose={close}>
      <p>
        平台会员可向开放合作的作者提交站内请求，由作者决定是否回复。专栏全文需另订。
      </p>
      <table className="compare">
        <thead>
          <tr>
            <th>权益</th>
            <th>普通用户</th>
            <th>平台会员</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>每日发帖额度</td>
            <td>3 条</td>
            <td>20 条</td>
          </tr>
          <tr>
            <td>合作请求</td>
            <td>—</td>
            <td>可提交</td>
          </tr>
        </tbody>
      </table>
      <div className="row">
        {([3, 12] as const).map((months) => (
          <button
            key={months}
            className="btn primary"
            onClick={() =>
              open({
                type: "pay",
                product: { kind: "membership", months },
                after: contact
                  ? () => open({ type: "contact", handle: contact })
                  : undefined,
              })
            }
          >
            {months === 3 ? "¥50/季" : "¥100/年"}
          </button>
        ))}
      </div>
      <p className="hint">两档权益相同，到期手动续订。提交请求不保证回复。</p>
    </Dialog>
  );
}
function Contact({ handle, close }: { handle: string; close: () => void }) {
  const { s, toast } = useDemo(),
    c = getCreator(handle);
  if (!c.contact)
    return (
      <Dialog title="暂不接洽" onClose={close}>
        <p>作者已关闭合作请求。</p>
      </Dialog>
    );
  if (!member(s)) return <Membership close={close} contact={handle} />;
  return (
    <Dialog title={"联系 " + c.name} onClose={close}>
      <p className="hint">站内中转表单 · 演示请求保存在本机。</p>
      <form
        className="form"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          await change((d) => {
            if (!member(d)) return;
            if (
              d.contacts.filter(
                (r) =>
                  r.author === handle && shanghaiDay(r.time) === shanghaiDay(),
              ).length >= 3
            ) {
              toast("今天已向该作者提交 3 次请求");
              return;
            }
            d.contacts.push({
              author: handle,
              subject: String(f.get("subject")),
              reply: String(f.get("reply")),
              message: String(f.get("message")),
              time: Date.now(),
            });
            toast("合作请求已记录");
            close();
          });
        }}
      >
        <label>
          合作主题
          <input name="subject" required maxLength={90} />
        </label>
        <label>
          回复邮箱
          <input type="email" required name="reply" />
        </label>
        <label>
          合作内容
          <textarea name="message" required rows={4} />
        </label>
        <button className="btn primary">提交合作请求</button>
      </form>
    </Dialog>
  );
}
const methods = ["Link", "微信支付", "支付宝", "银行卡"];
function Checkout({
  product,
  after,
  close,
}: {
  product: Product;
  after?: () => void;
  close: () => void;
}) {
  const { s, toast } = useDemo();
  const [method, setMethod] = useState("Link"),
    [coupon, setCoupon] = useState(""),
    [error, setError] = useState("");
  const [orderId] = useState(() => "ORD-" + newId());
  const info = productInfo(product);
  async function pay() {
    await change((d) => {
      if (!reader(d) || d.orders.some((o) => o.id === orderId)) return;
      if (product.kind === "column" && subscribed(d, product.handle)) {
        close();
        return;
      }
      if (
        product.kind === "template" &&
        d.orders.some(
          (o) =>
            o.product.kind === "template" &&
            o.product.template === product.template,
        )
      ) {
        close();
        return;
      }
      const code = coupon.trim().toUpperCase();
      if (
        code &&
        (code === d.affiliate?.code ||
          !/^KOVA-(?:PILOT|[A-Z0-9]{8})$/.test(code))
      ) {
        setError(
          code === d.affiliate?.code
            ? "自己的推广码不能用于自购"
            : "请输入有效演示优惠码 KOVA-PILOT",
        );
        return;
      }
      const now = Date.now(),
        base =
          product.kind === "membership" ? Math.max(now, d.memberUntil) : now;
      const until = info.months ? addMonths(base, info.months) : 0;
      const first =
        product.kind === "column" &&
        !d.orders.some((o) => o.product.kind === "column");
      const referral = first ? d.referrer || code : "";
      d.orders.push({
        id: orderId,
        product,
        title: info.title,
        amount: info.amount - (code && first ? 1 : 0),
        method,
        created: now,
        until,
        delivery: info.delivery,
        referral: referral === d.affiliate?.code ? "" : referral,
      });
      if (product.kind === "membership") {
        d.role = "平台会员";
        d.memberUntil = until;
      }
      close();
      toast("模拟付款成功 · " + info.title);
      after?.();
    });
  }
  const eligible =
    product.kind === "column" &&
    !s.orders.some((o) => o.product.kind === "column");
  return (
    <Dialog title="模拟收银台" onClose={close}>
      <small>
        <LockKeyhole size={13} /> 演示环境 · 不会扣费
      </small>
      <h3>{info.title}</h3>
      <div className="price">
        {money(
          info.amount -
            (eligible &&
            /^KOVA-(?:PILOT|[A-Z0-9]{8})$/.test(coupon.trim().toUpperCase()) &&
            coupon.trim().toUpperCase() !== s.affiliate?.code
              ? 1
              : 0),
        )}
      </div>
      <p className="hint">{info.delivery}</p>
      <div className="methods">
        {methods.map((m, i) => (
          <button
            key={m}
            aria-pressed={m === method}
            onClick={() => setMethod(m)}
          >
            <span className={"pay-mark mark" + i}>
              {i === 0 ? (
                "link"
              ) : i === 1 ? (
                "微"
              ) : i === 2 ? (
                "支"
              ) : (
                <CreditCard size={16} />
              )}
            </span>
            {m === "Link" ? "Link · Stripe 快捷结账" : m}
            {m === method && <Check className="push" size={16} />}
          </button>
        ))}
      </div>
      {eligible && (
        <details>
          <summary>使用优惠码</summary>
          <input
            aria-label="优惠码"
            placeholder="演示码 KOVA-PILOT · 首订减 ¥1"
            value={coupon}
            onChange={(e) => {
              setCoupon(e.target.value);
              setError("");
            }}
          />
        </details>
      )}
      {error && <p role="alert">{error}</p>}
      <button className="btn primary full" onClick={pay}>
        确认模拟支付
      </button>
      <p className="hint">
        香港或受支持的海外主体可通过 Stripe Checkout 配置
        Link、微信支付、支付宝和国际银行卡，展示方式依账户与交易资格而定。纯大陆主体演示采用微信／支付宝直连方案。
      </p>
    </Dialog>
  );
}
