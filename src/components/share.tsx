"use client";
import { useRef, useState } from "react";
import {
  ChevronRight,
  Mail,
  MessageCircle,
  MessagesSquare,
  Flower2,
  Phone,
  Download,
} from "lucide-react";
import { reader } from "@/lib/demo";
import { Copy, Dialog, QR, qrPath } from "./ui";
import { useDemo } from "./demo-context";

export type ShareObject = {
  path: string;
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
export function ShareDialog({
  obj,
  close,
}: {
  obj: ShareObject;
  close: () => void;
}) {
  const { s } = useDemo();
  const rail = useRef<HTMLDivElement>(null);
  const [channel, setChannel] = useState("");
  const [error, setError] = useState("");
  const link = new URL(obj.path, location.origin);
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
