"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Feather, Moon, RotateCcw, Sun } from "lucide-react";
import { member, reader, roles, selectRole, type Role } from "@/lib/demo";
import { change, useDemo } from "./demo-context";
import { Brand, Dialog, QR } from "./ui";

const nav = [
  ["/", "广场"],
  ["/explore/", "探索"],
  ["/subscriptions/", "我的订阅"],
  ["/me/", "我的"],
];
function Login() {
  const { closeLogin, login } = useDemo();
  const [method, setMethod] = useState("微信扫码"),
    [target, setTarget] = useState(""),
    [sent, setSent] = useState(""),
    [code, setCode] = useState(""),
    [error, setError] = useState("");
  return (
    <Dialog title="登录 Kova Press" onClose={closeLogin}>
      <div className="tabs">
        {["微信扫码", "手机号验证码", "邮箱验证码"].map((m) => (
          <button
            aria-pressed={method === m}
            key={m}
            onClick={() => {
              setMethod(m);
              setTarget("");
              setSent("");
              setError("");
              setCode("");
            }}
          >
            {m}
          </button>
        ))}
      </div>
      {method === "微信扫码" ? (
        <div className="empty">
          <QR value="KOVA-DEMO-WECHAT-LOGIN" label="微信演示登录码" />
          <p>演示扫码登录</p>
          <button className="btn primary" onClick={login}>
            模拟扫码成功
          </button>
        </div>
      ) : (
        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault();
            if (sent !== target) {
              setSent(target);
              setError("");
              return;
            }
            if (code !== "123456") {
              setError("请输入演示验证码 123456");
              return;
            }
            void login();
          }}
        >
          <label>
            {method === "手机号验证码" ? "手机号" : "邮箱"}
            <input
              required
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              type={method === "手机号验证码" ? "tel" : "email"}
              pattern={method === "手机号验证码" ? "1[0-9]{10}" : undefined}
            />
          </label>
          {sent && sent === target && (
            <label>
              验证码
              <input
                required
                inputMode="numeric"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="演示验证码 123456"
              />
            </label>
          )}
          {error && <p role="alert">{error}</p>}
          <button className="btn primary">
            {sent && sent === target ? "验证并登录" : "获取演示验证码"}
          </button>
        </form>
      )}
      <small>本机演示账号为 Linus Zhou，登录后继续刚才的操作。</small>
    </Dialog>
  );
}
export function AppShell({ children }: { children: React.ReactNode }) {
  const { s, message, loginOpen, requireReader, reset } = useDemo(),
    path = usePathname();
  const links = nav.map(([url, label]) => (
    <Link
      key={url}
      aria-current={
        path.replace(/\/$/, "") === url.replace(/\/$/, "") ? "page" : undefined
      }
      href={url}
    >
      {label}
    </Link>
  ));
  return (
    <>
      <header className="masthead">
        <div className="mast-inner">
          <Link href="/" aria-label="Kova Press 首页">
            <Brand />
          </Link>
          <nav className="desktop-nav">{links}</nav>
          <div className="tools">
            <select
              aria-label="演示视角"
              title="演示视角"
              value={s.role === "平台会员" && !member(s) ? "普通用户" : s.role}
              onChange={(e) => {
                const role = e.currentTarget.value as Role;
                void change((d) => selectRole(d, role));
              }}
            >
              {roles.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
            <button
              className="icon"
              aria-label="重置演示状态"
              title="重置演示状态"
              onClick={reset}
            >
              <RotateCcw size={15} />
            </button>
            <button
              className="icon"
              aria-label="切换主题"
              onClick={() =>
                change((d) => {
                  d.dark = !d.dark;
                })
              }
            >
              {s.dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <Link className="btn write-link" href="/write/">
              <Feather size={14} /> 创作
            </Link>
            {reader(s) ? (
              <Link href="/u/linusbuild/" aria-label="我的主页">
                <img className="avatar" src="/av/4.jpg" alt="" />
              </Link>
            ) : s.role === "游客" ? (
              <button
                className="btn primary"
                onClick={() => requireReader(() => {})}
              >
                登录
              </button>
            ) : null}
          </div>
        </div>
        <nav className="mobile-nav">
          {links}
          <Link href="/write/">创作</Link>
        </nav>
      </header>
      <div className="canvas">{children}</div>
      <footer>
        <div className="foot-inner">
          <Link href="/">
            <Brand />
          </Link>
          <small>独立创作者出版社区 · 静态演示</small>
          <Link className="gift" href="/earn/">
            🎁 加入推广赚佣金
          </Link>
        </div>
      </footer>
      {loginOpen && <Login />}
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
    </>
  );
}
