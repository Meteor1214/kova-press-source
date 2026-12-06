"use client";
import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import qr from "qrcode-generator";
import { useDemo } from "./demo-context";

export function Brand() {
  return (
    <span className="brandmark">
      Kova<span className="brand-dot">.</span> <small>PRESS</small>
    </span>
  );
}
export function Dialog({
  title,
  children,
  onClose,
  wide = false,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const el = ref.current;
    el?.showModal();
    return () => el?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      className={wide ? "dialog wide" : "dialog"}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) {
          const r = ref.current.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            onClose();
        }
      }}
    >
      <header className="dialog-head">
        <h2 id={id}>{title}</h2>
        <button className="icon" aria-label="关闭" onClick={onClose}>
          <X size={19} />
        </button>
      </header>
      {children}
    </dialog>
  );
}
export function qrPath(value: string) {
  const code = qr(0, "M");
  code.addData(value);
  code.make();
  const size = code.getModuleCount();
  const path: string[] = [];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++)
      if (code.isDark(y, x)) path.push(`M${x + 4} ${y + 4}h1v1h-1z`);
  return { size: size + 8, path: path.join("") };
}
export function QR({ value, label }: { value: string; label: string }) {
  const { size, path } = qrPath(value);
  return (
    <svg
      className="qr"
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
    >
      <rect width={size} height={size} fill="white" />
      <path d={path} fill="#102c29" />
    </svg>
  );
}
export async function copyText(text: string) {
  if (navigator.clipboard) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const el = document.createElement("textarea");
  el.value = text;
  (document.querySelector("dialog[open]") || document.body).append(el);
  el.select();
  const ok = document.execCommand("copy");
  el.remove();
  if (!ok) throw Error("copy");
}
export function Copy({ value }: { value: string }) {
  const { toast } = useDemo();
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <button
      ref={ref}
      className="btn primary"
      onClick={async () => {
        try {
          await copyText(value);
          if (ref.current) ref.current.textContent = "已复制";
          toast("已复制到剪贴板");
        } catch {
          toast("请选中链接手动复制");
        }
      }}
    >
      复制
    </button>
  );
}
export function Gate({ title }: { title: string }) {
  const { requireReader } = useDemo();
  return (
    <section className="panel empty">
      <h2>{title}</h2>
      <button className="btn primary" onClick={() => requireReader(() => {})}>
        登录 Kova
      </button>
    </section>
  );
}
