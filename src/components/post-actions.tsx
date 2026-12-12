"use client";
import { useEffect, useState } from "react";
import {
  Bookmark,
  Gift,
  Heart,
  MessageSquareText,
  Forward,
} from "lucide-react";
import { change, useDemo } from "./demo-context";
import { useModal } from "./modals";
import { newId, reader, shanghaiDay } from "@/lib/demo";
import { getCreator, pathFor, type Item } from "@/lib/mock";

function useShare(item: Item) {
  const open = useModal();
  const author = getCreator(item.author);
  return (mode: "post" | "promotion") =>
    open({
      type: "share",
      object: {
        mode,
        path: pathFor(item),
        title: item.title,
        author: author.name,
        publication: author.publication,
        summary: item.text,
        cover: item.cover,
      },
    });
}
export function Promote({ item }: { item: Item }) {
  const { s, requireReader } = useDemo();
  const share = useShare(item);
  const active = reader(s) && s.affiliate;
  return (
    <div className="row promotion">
      <button
        type="button"
        className="btn promote-btn"
        onClick={() => requireReader(() => share("promotion"))}
      >
        <Gift size={16} />
        分享赚取佣金
      </button>
      {!active && (
        <button
          type="button"
          className="text-btn"
          onClick={() => requireReader(() => share("promotion"))}
        >
          注册
        </button>
      )}
    </div>
  );
}

function goToComments() {
  document.getElementById("comments")?.scrollIntoView({ block: "start" });
  document.getElementById("comment-text")?.focus({ preventScroll: true });
}

export function PostActions({ item }: { item: Item }) {
  const { s, requireReader, toast } = useDemo(),
    share = useShare(item);
  const liked = reader(s) && s.likes.includes(item.id);
  const saved = reader(s) && s.saved.includes(item.id);
  const count = s.comments.filter((c) => c.post === item.id).length;
  function toggle(key: "likes" | "saved") {
    requireReader(
      () =>
        void change((d) => {
          const removing = d[key].includes(item.id);
          d[key] = removing
            ? d[key].filter((id) => id !== item.id)
            : [item.id, ...d[key]];
          if (key === "saved")
            toast(removing ? "已取消保存" : "已加入「我的保存」");
        }),
    );
  }
  return (
    <div className="post-actions" role="group" aria-label="作品互动">
      <button
        type="button"
        className="heart"
        aria-label="点赞"
        title={liked ? "取消点赞" : "点赞"}
        aria-pressed={liked}
        onClick={() => toggle("likes")}
      >
        <span>
          <Heart fill={liked ? "currentColor" : "none"} />
        </span>
        <small>{item.likes + Number(liked)}</small>
      </button>
      <button
        type="button"
        aria-label="评论"
        title="评论"
        onClick={goToComments}
      >
        <span>
          <MessageSquareText />
        </span>
        <small>{count}</small>
      </button>
      <button
        type="button"
        aria-label={saved ? "取消保存" : "保存"}
        title={saved ? "取消保存" : "保存"}
        aria-pressed={saved}
        onClick={() => toggle("saved")}
      >
        <span>
          <Bookmark fill={saved ? "currentColor" : "none"} />
        </span>
        <small>{saved ? "已保存" : "保存"}</small>
      </button>
      <button
        type="button"
        aria-label="分享"
        title="分享"
        onClick={() => share("post")}
      >
        <span>
          <Forward />
        </span>
        <small>分享</small>
      </button>
    </div>
  );
}

export function Comments({ item }: { item: Item }) {
  const { s, requireReader, toast } = useDemo();
  const [text, setText] = useState("");
  const comments = s.comments.filter((c) => c.post === item.id);
  const author = getCreator("linusbuild");
  useEffect(() => {
    // A local article and its images mount after the initial fragment navigation.
    if (location.hash !== "#comments") return;
    const article = document.querySelector(".reading-layout .paper");
    if (!article) return;
    const keepVisible = () => {
      if (document.activeElement?.id === "comment-text") {
        document.getElementById("comments")?.scrollIntoView({ block: "start" });
      }
    };
    const frame = requestAnimationFrame(goToComments);
    article.addEventListener("load", keepVisible, true);
    return () => {
      cancelAnimationFrame(frame);
      article.removeEventListener("load", keepVisible, true);
    };
  }, [item.id]);
  return (
    <section id="comments" className="panel post-comments">
      <h2>
        评论 <small>{comments.length}</small>
      </h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const body = text.trim();
          if (!body) return;
          const id = newId();
          requireReader(
            () =>
              void change((d) => {
                d.comments.unshift({
                  id,
                  post: item.id,
                  time: Date.now(),
                  text: body,
                });
              })
                .then(() => setText(""))
                .catch(() => toast("评论保存失败，请检查浏览器存储空间。")),
          );
        }}
      >
        <textarea
          id="comment-text"
          aria-label="写评论"
          placeholder="写下你的想法…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          maxLength={1000}
        />
        <div className="section-line">
          <small>{text.length} / 1000</small>
          <button className="btn primary" type="submit" disabled={!text.trim()}>
            发表评论
          </button>
        </div>
      </form>
      {comments.map((c) => (
        <div className="post-comment" key={c.id}>
          <img className="avatar" src={author.avatar} alt="" />
          <div>
            <strong>{author.name}</strong>
            <time>{shanghaiDay(c.time)}</time>
            <p>{c.text}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
