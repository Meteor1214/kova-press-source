"use client";
import { useEffect, useState, type ReactNode } from "react";
import type { JSONContent } from "@tiptap/core";
import { readPhoto } from "@/lib/photos";

export function Photo({
  src,
  alt = "",
  loading,
}: {
  src: string;
  alt?: string;
  loading?: "lazy" | "eager";
}) {
  const [loaded, setLoaded] = useState<{ id: string; url: string }>();
  const local = src.startsWith("photo:");
  useEffect(() => {
    if (!local) return;
    let current = true;
    let url = "";
    readPhoto(src)
      .catch(() => undefined)
      .then((blob) => {
        if (!current) return;
        if (blob) url = URL.createObjectURL(blob);
        setLoaded({ id: src, url });
      });
    return () => {
      current = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [src, local]);
  if (!local) return <img src={src} alt={alt} loading={loading} />;
  if (loaded?.id !== src)
    return <span className="photo-wait">正在读取图片…</span>;
  return loaded.url ? (
    <img src={loaded.url} alt={alt} loading={loading} />
  ) : (
    <span className="photo-wait">此设备未找到图片</span>
  );
}

export function photoIds(doc?: JSONContent): string[] {
  if (!doc) return [];
  if (doc.type === "photo") return [doc.attrs?.id];
  return doc.content?.flatMap(photoIds) ?? [];
}

export function plainDocument(
  text: string,
  photos: string[] = [],
): JSONContent {
  return {
    type: "doc",
    content: [
      ...text
        .split("\n")
        .map((line) => ({
          type: "paragraph",
          content: line ? [{ type: "text", text: line }] : [],
        })),
      ...photos.map((id) => ({ type: "photo", attrs: { id } })),
    ],
  };
}

// Render only the node and mark types exposed by the composer, never pasted HTML.
function render(node: JSONContent, index: number): ReactNode {
  const inner = node.content?.map(render);
  switch (node.type) {
    case "paragraph":
      return <p key={index}>{inner?.length ? inner : <br />}</p>;
    case "heading":
      return node.attrs?.level === 3 ? (
        <h3 key={index}>{inner}</h3>
      ) : (
        <h2 key={index}>{inner}</h2>
      );
    case "blockquote":
      return <blockquote key={index}>{inner}</blockquote>;
    case "orderedList":
      return (
        <ol key={index} start={node.attrs?.start}>
          {inner}
        </ol>
      );
    case "bulletList":
      return <ul key={index}>{inner}</ul>;
    case "listItem":
      return <li key={index}>{inner}</li>;
    case "hardBreak":
      return <br key={index} />;
    case "horizontalRule":
      return <hr key={index} />;
    case "photo":
      return (
        <figure key={index}>
          <Photo src={node.attrs?.id} alt="正文配图" />
        </figure>
      );
    case "text": {
      let text: ReactNode = node.text;
      for (const mark of node.marks ?? []) {
        if (mark.type === "bold") text = <strong>{text}</strong>;
        if (mark.type === "italic") text = <em>{text}</em>;
        if (mark.type === "underline") text = <u>{text}</u>;
        if (mark.type === "strike") text = <s>{text}</s>;
        if (mark.type === "link" && /^https?:\/\//i.test(mark.attrs?.href))
          text = (
            <a
              href={mark.attrs?.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {text}
            </a>
          );
      }
      return <span key={index}>{text}</span>;
    }
    default:
      return null;
  }
}
export function ArticleBody({ doc }: { doc: JSONContent }) {
  return <div className="rich-body">{doc.content?.map(render)}</div>;
}
