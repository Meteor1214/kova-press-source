"use client";
import { useRef, useState } from "react";
import {
  ChevronRight,
  Link2,
  Gift,
  Mail,
  MessageCircle,
  MessagesSquare,
  Flower2,
  Phone,
  Download,
} from "lucide-react";
import { Photo } from "./article-body";
import { newId, reader } from "@/lib/demo";
import { Copy, Dialog, QR, qrPath, copyText } from "./ui";
import { change, useDemo } from "./demo-context";

export type ShareObject = {
  path: string;
  mode?: "post" | "promotion";
  title: string;
  author: string;
  publication: string;
  summary: string;
  cover: string;
};
function wrap(
  ctx: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  width: number,
  height: number,
  lines: number,
) {
  let line = "",
    count = 0;
  for (const char of value) {
    if (ctx.measureText(line + char).width > width) {
      ctx.fillText(line, x, y);
      line = "";
      y += height;
      if (++count === lines) return;
    }
    line += char;
  }
  ctx.fillText(line, x, y);
}
async function poster(obj: ShareObject, url: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 800;
  canvas.height = 990;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("canvas");
  const img = new Image();
  img.src = obj.cover;
  await img.decode();
  ctx.fillStyle = "#f5f2eb";
  ctx.fillRect(0, 0, 800, 990);
  const scale = Math.max(800 / img.width, 360 / img.height);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 800, 360);
  ctx.clip();
  ctx.drawImage(
    img,
    (800 - img.width * scale) / 2,
    (360 - img.height * scale) / 2,
    img.width * scale,
    img.height * scale,
  );
  ctx.restore();
  ctx.fillStyle = "#0e6b62";
  ctx.font = "bold 26px Georgia";
  ctx.fillText("Kova Press", 48, 420);
  ctx.fillStyle = "#192b27";
  ctx.font = "bold 42px serif";
  wrap(ctx, obj.title, 48, 499, 700, 62, 3);
  ctx.font = "24px sans-serif";
  ctx.fillText(obj.author + " · " + obj.publication, 48, 675, 704);
  ctx.fillStyle = "#555c56";
  ctx.font = "23px sans-serif";
  wrap(ctx, obj.summary, 48, 736, 690, 36, 3);
  const { size, path } = qrPath(url);
  ctx.save();
  ctx.translate(608, 807);
  ctx.scale(150 / size, 150 / size);
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = "#13251f";
  ctx.fill(new Path2D(path));
  ctx.restore();
  ctx.font = "22px sans-serif";
  ctx.fillText("扫码打开原文", 48, 925);
  const a = document.createElement("a");
  a.download = "Kova-" + obj.title + ".png";
  a.href = canvas.toDataURL("image/png");
  a.click();
}
const channels = [
  "微信",
  "朋友圈",
  "Facebook",
  "WhatsApp",
  "X",
  "信息",
  "电子邮件",
  "Reddit",
];
const glyphs = [
  <MessagesSquare key="we" />,
  <Flower2 key="mo" />,
  <b key="fb">f</b>,
  <Phone key="wa" />,
  <b key="x">𝕏</b>,
  <MessageCircle key="sms" />,
  <Mail key="mail" />,
  <b key="r">r/</b>,
];
type ShareProps = { obj: ShareObject; close: () => void };
function workLink(path: string) {
  const prefix =
    location.pathname.startsWith("/kova-press/") &&
    !path.startsWith("/kova-press/")
      ? "/kova-press"
      : "";
  return new URL(prefix + path, location.origin);
}
export function ShareDialog(props: ShareProps) {
  return props.obj.mode ? (
    <PostShare {...props} />
  ) : (
    <ProfileShare {...props} />
  );
}
function PostShare({ obj, close }: ShareProps) {
  const { s } = useDemo();
  const [channel, setChannel] = useState("");
  const [error, setError] = useState("");
  const promoted = obj.mode === "promotion";
  if (promoted && !s.affiliate)
    return (
      <Dialog title="免费加入推广" onClose={close}>
        <p>加入后即可分享《{obj.title}》的专属链接。</p>
        <form
          className="form"
          onSubmit={async (e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            const name = String(data.get("name")).trim();
            if (!name) {
              setError("请填写昵称。");
              return;
            }
            await change((d) => {
              if (reader(d) && !d.affiliate)
                d.affiliate = {
                  name,
                  email: String(data.get("email")),
                  payout: "稍后补填",
                  code:
                    "KOVA-" +
                    newId().replaceAll("-", "").slice(0, 8).toUpperCase(),
                };
            });
            setError("");
          }}
        >
          <label>
            昵称
            <input required name="name" maxLength={40} />
          </label>
          <label>
            邮箱
            <input
              required
              type="email"
              name="email"
              placeholder="name@example.com"
            />
          </label>
          <small>本机演示，请使用示例资料。</small>
          <button className="btn primary">
            <Gift size={16} />
            免费注册并分享
          </button>
          {error && <small role="alert">{error}</small>}
        </form>
      </Dialog>
    );
  const link = workLink(obj.path);
  link.searchParams.delete("ref");
  if (promoted && s.affiliate) link.searchParams.set("ref", s.affiliate.code);
  const url = link.href;
  return (
    <Dialog title={promoted ? "分享赚取佣金" : "分享"} onClose={close}>
      <div className="share-preview">
        <Photo src={obj.cover} />
        <div>
          <small>
            {obj.author} · {obj.publication}
          </small>
          <strong>{obj.title}</strong>
        </div>
      </div>
      <div className="post-channels">
        <button className="channel" onClick={() => setChannel("微信")}>
          <span className="social s0">
            <MessagesSquare />
          </span>
          微信
        </button>
        <button
          className="channel"
          onClick={async () => {
            try {
              await copyText(url);
              setChannel("复制成功");
            } catch {
              setChannel("复制失败");
            }
          }}
        >
          <span className="social s1">
            <Link2 />
          </span>
          网址
        </button>
      </div>
      {channel === "微信" && (
        <div className="qr-row">
          <QR label="微信分享二维码" value={url} />
          <p>用微信扫一扫打开这篇作品</p>
        </div>
      )}
      <div className="copy-line">
        <input
          aria-label="分享链接"
          value={url}
          readOnly
          onFocus={(e) => e.target.select()}
        />
        <Copy value={url} />
      </div>
      <p className="share-status" role="status">
        {channel === "复制成功"
          ? "链接已复制"
          : channel === "复制失败"
            ? "请选择上方链接手动复制"
            : obj.path.includes("/local/")
              ? "这篇作品仅在当前浏览器可见，其他设备无法读取。"
              : promoted
                ? "此链接包含你的推广标识。"
                : ""}
      </p>
    </Dialog>
  );
}
function ProfileShare({ obj, close }: { obj: ShareObject; close: () => void }) {
  const { s } = useDemo();
  const rail = useRef<HTMLDivElement>(null);
  const [channel, setChannel] = useState("");
  const [error, setError] = useState("");
  const link = workLink(obj.path);
  if (reader(s) && s.affiliate) link.searchParams.set("ref", s.affiliate.code);
  const url = link.href,
    encoded = encodeURIComponent(url);
  const links = [
    "",
    "",
    "https://www.facebook.com/sharer/sharer.php?u=" + encoded,
    "https://wa.me/?text=" + encoded,
    "https://twitter.com/intent/tweet?url=" + encoded,
    "sms:?body=" + encoded,
    "mailto:?subject=" + encodeURIComponent(obj.title) + "&body=" + encoded,
    "https://www.reddit.com/submit?url=" + encoded,
  ];
  return (
    <Dialog title="分享" onClose={close} wide>
      <div className="share-preview">
        <img src={obj.cover} alt="" />
        <div>
          <small>
            {obj.author} · {obj.publication}
          </small>
          <strong>{obj.title}</strong>
        </div>
      </div>
      <div className="share-wrap">
        <div className="share-rail" ref={rail}>
          {channels.map((name, i) => (
            <button
              key={name}
              className="channel"
              onClick={() => {
                if (i < 2) setChannel(name);
                else if (i === 5 || i === 6) location.href = links[i];
                else window.open(links[i], "_blank", "noopener,noreferrer");
              }}
            >
              <span className={"social s" + i}>{glyphs[i]}</span>
              {name}
            </button>
          ))}
        </div>
        <button
          className="icon rail-next"
          aria-label="滚动分享渠道"
          onClick={() => {
            const el = rail.current;
            if (el)
              el.scrollTo({
                left:
                  el.scrollLeft + el.clientWidth >= el.scrollWidth - 4
                    ? 0
                    : el.scrollLeft + 220,
                behavior: "smooth",
              });
          }}
        >
          <ChevronRight size={20} />
        </button>
      </div>
      <div className="copy-line">
        <input
          aria-label="分享链接"
          value={url}
          readOnly
          onFocus={(e) => e.target.select()}
        />
        <Copy value={url} />
      </div>
      {channel && (
        <div className="qr-row">
          <QR value={url} label="作品分享二维码" />
          <p>
            {channel === "微信"
              ? "使用微信扫一扫打开作品。"
              : "保存海报后，可在朋友圈选择图片分享。"}
            <br />
            {obj.summary}
          </p>
        </div>
      )}
      <button
        className="text-btn"
        onClick={() =>
          poster(obj, url).catch(() => setError("海报生成失败，请重试"))
        }
      >
        <Download size={15} /> 保存分享海报
      </button>
      {error && <p role="alert">{error}</p>}
    </Dialog>
  );
}
