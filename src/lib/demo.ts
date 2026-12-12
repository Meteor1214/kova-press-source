import { getCreator, type Item } from "./mock";

export const roles = ["游客", "普通用户", "平台会员", "站长"] as const;
export type Role = (typeof roles)[number];
export const templates = ["基础履历", "项目作品集", "顾问履历"] as const;
export type Template = (typeof templates)[number];
export type Resume = {
  coverId?: string;
  occupation?: string;
  city?: string;
  headline?: string;
  companion?: string;
  intro: string;
  experience: string;
  service: string;
  featured: string;
  publicExperience: boolean;
  publicService: boolean;
};
export type Draft = {
  id: string;
  title: string;
  text: string;
  kind: Item["kind"];
  rich?: Item["rich"];
  photos?: string[];
  access: "members" | "sample";
};
export type Commission = {
  order: string;
  reader: string;
  author: string;
  gross: number;
  availableAt: number;
};
export type Ticket = {
  id: string;
  orders: string[];
  status: "待审核" | "待补件" | "待打款" | "已结算";
  history: string[];
  proof: string;
  appealOpen?: boolean;
};
export type Product =
  | { kind: "column"; handle: string }
  | { kind: "membership"; months: 3 | 12 }
  | { kind: "template"; template: Template };
export type Order = {
  id: string;
  product: Product;
  title: string;
  amount: number;
  method: string;
  created: number;
  until: number;
  delivery: string;
  referral: string;
};
export type State = {
  role: Role;
  dark: boolean;
  memberUntil: number;
  following: string[];
  likes: string[];
  saved: string[];
  comments: { id: string; post: string; text: string; time: number }[];
  orders: Order[];
  affiliate: null | {
    name: string;
    email: string;
    payout: string;
    code: string;
  };
  invitees: string[];
  ledger: Commission[];
  tickets: Ticket[];
  resume: Resume;
  applied: Template;
  draft: Draft | null;
  noteDraft: Draft | null;
  published: Item[];
  contacts: {
    author: string;
    subject: string;
    message: string;
    reply: string;
    time: number;
  }[];
  inbound: { code: string; time: number } | null;
  registered: boolean;
  referrer: string;
};
export const shanghaiDay = (time = Date.now()) =>
  new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(time);
export function addMonths(time: number, months: number) {
  const shifted = new Date(time + 8 * 3600000);
  const day = shifted.getUTCDate();
  shifted.setUTCDate(1);
  shifted.setUTCMonth(shifted.getUTCMonth() + months);
  const last = new Date(
    Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth() + 1, 0),
  ).getUTCDate();
  shifted.setUTCDate(Math.min(day, last));
  return shifted.getTime() - 8 * 3600000;
}
export const initial: State = {
  role: "游客",
  dark: false,
  memberUntil: 0,
  following: [],
  likes: [],
  saved: [],
  comments: [],
  orders: [],
  affiliate: null,
  ledger: [],
  invitees: [],
  tickets: [],
  resume: {
    intro: getCreator("linusbuild").bio,
    experience:
      "2023 至今 · 独立维护排班与对账工具。\n2025 · 将客户的手工交接流程整理为可复用的产品。",
    service: "小团队工作流梳理、产品成本复盘",
    featured: "p11",
    publicExperience: true,
    publicService: true,
  },
  applied: "基础履历",
  draft: null,
  noteDraft: null,
  published: [],
  contacts: [],
  inbound: null,
  registered: false,
  referrer: "",
};
export const reader = (s: State) =>
  s.role === "普通用户" || s.role === "平台会员";
export const member = (s: State) =>
  s.role === "平台会员" && s.memberUntil > Date.now();
export const subscribed = (s: State, handle: string) =>
  reader(s) &&
  s.orders.some(
    (o) =>
      o.product.kind === "column" &&
      o.product.handle === handle &&
      o.until > Date.now(),
  );
export function usedQuota(s: State) {
  const today = shanghaiDay();
  return s.published.filter((i) => shanghaiDay(Date.parse(i.date)) === today)
    .length;
}
export function selectRole(s: State, role: Role) {
  s.role = role;
  if (role === "平台会员" && s.memberUntil <= Date.now())
    s.memberUntil = addMonths(Date.now(), 3);
  if (reader(s) && !s.registered) {
    s.registered = true;
    if (s.inbound && s.inbound.time > Date.now() - 30 * 86400000)
      s.referrer = s.inbound.code;
  }
}
export function productInfo(p: Product) {
  if (p.kind === "column") {
    const c = getCreator(p.handle);
    return {
      title: c.publication + " · 月付订阅",
      amount: c.monthlyPrice,
      months: 1,
      delivery: c.plan,
    };
  }
  if (p.kind === "membership")
    return {
      title: "平台会员 · " + (p.months === 3 ? "季卡" : "年卡"),
      amount: p.months === 3 ? 50 : 100,
      months: p.months,
      delivery: "20 条/日及合作请求",
    };
  return {
    title: p.template + " · 模板授权",
    amount: p.template === "项目作品集" ? 39 : 59,
    months: 0,
    delivery: "当前作者账号一次购买，可随时恢复基础版",
  };
}
export function split(gross: number) {
  const fee = Math.round((gross * 2) / 100);
  const pool = gross - fee;
  const platform = Math.round((pool * 15) / 100);
  const commission = Math.round((platform * 20) / 100);
  return {
    fee,
    pool,
    creator: pool - platform,
    commission,
    retained: platform - commission,
  };
}
export function ledgerState(s: State, row: Commission) {
  const ticket = s.tickets.find((t) => t.orders.includes(row.order));
  if (ticket) return ticket.status === "已结算" ? "已结算" : "申请中";
  return row.availableAt > Date.now() ? "待确认" : "可申请";
}
export const total = (rows: Commission[]) =>
  rows.reduce((sum, r) => sum + split(r.gross).commission, 0);
export const newId = () =>
  globalThis.crypto?.randomUUID?.() ??
  Date.now().toString(36) + Math.random().toString(36).slice(2);
