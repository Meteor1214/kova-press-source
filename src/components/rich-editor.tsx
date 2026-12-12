"use client";
import { useRef, useState } from "react";
import { Node, type Editor, type JSONContent } from "@tiptap/core";
import {
  EditorContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  useEditor,
  type NodeViewProps,
} from "@tiptap/react";
import { closeHistory } from "@tiptap/pm/history";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  TextQuote,
  ImagePlus,
  Link2,
  Undo2,
  Redo2,
  X,
  GripVertical,
  type LucideIcon,
} from "lucide-react";
import { Dialog } from "./ui";
import { Photo, photoIds } from "./article-body";
import { importPhotos, photoTypes, maxPhotos } from "@/lib/photos";

// A photo should undo as one operation, even if the user just typed or removed it.
function separateUndo(editor: Editor) {
  editor.view.dispatch(closeHistory(editor.state.tr));
}
function Figure({ node, deleteNode, selected, editor }: NodeViewProps) {
  return (
    <NodeViewWrapper
      as="figure"
      className={"editor-photo" + (selected ? " selected" : "")}
      contentEditable={false}
    >
      <Photo src={node.attrs.id} alt="正文配图" />
      <span className="move-photo" data-drag-handle title="拖动调整位置">
        <GripVertical size={18} />
      </span>
      <button
        type="button"
        className="remove-photo icon"
        aria-label="删除图片"
        onClick={() => {
          separateUndo(editor);
          deleteNode();
          separateUndo(editor);
        }}
      >
        <X size={16} />
      </button>
    </NodeViewWrapper>
  );
}
const InlinePhoto = Node.create({
  name: "photo",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,
  addAttributes() {
    return { id: { default: null } };
  },
  renderHTML({ node }) {
    return ["figure", { "data-photo": node.attrs.id }];
  },
  parseHTML() {
    return [
      {
        tag: "figure[data-photo]",
        getAttrs: (element) => {
          const id = element.getAttribute("data-photo");
          return id && /^photo:[a-z0-9-]+$/i.test(id) ? { id } : false;
        },
      },
    ];
  },
  addNodeView() {
    return ReactNodeViewRenderer(Figure);
  },
});

function LinkDialog({ editor, close }: { editor: Editor; close: () => void }) {
  const existing = editor.getAttributes("link").href;
  const [href, setHref] = useState<string>(existing || "");
  const [error, setError] = useState("");
  return (
    <Dialog title={existing ? "编辑链接" : "插入链接"} onClose={close}>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          let url;
          try {
            url = new URL(href.trim());
            if (!["https:", "http:"].includes(url.protocol)) throw Error();
          } catch {
            setError("请输入以 https:// 或 http:// 开头的完整网址。");
            return;
          }
          const chain = editor.chain().focus().extendMarkRange("link");
          if (editor.state.selection.empty && !existing) {
            chain
              .insertContent({
                type: "text",
                text: url.href,
                marks: [{ type: "link", attrs: { href: url.href } }],
              })
              .run();
          } else chain.setLink({ href: url.href }).run();
          close();
        }}
      >
        <label>
          链接地址
          <input
            value={href}
            onChange={(e) => setHref(e.target.value)}
            autoFocus
            placeholder="https://"
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <div className="row">
          {existing && (
            <button
              type="button"
              className="btn"
              onClick={() => {
                editor
                  .chain()
                  .focus()
                  .extendMarkRange("link")
                  .unsetLink()
                  .run();
                close();
              }}
            >
              移除链接
            </button>
          )}
          <button className="btn primary">确定</button>
        </div>
      </form>
    </Dialog>
  );
}

export function RichEditor({
  value,
  onChange,
  busy,
  setBusy,
  report,
}: {
  value: JSONContent;
  onChange: (doc: JSONContent, text: string) => void;
  busy: boolean;
  setBusy: (busy: boolean) => void;
  report: (message: string) => void;
}) {
  const picker = useRef<HTMLInputElement>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  async function insert(files: File[], position?: number) {
    if (!editor || !editor.isEditable || !files.length) return;
    const target = editor;
    const at = position ?? target.state.selection.to;
    const available = maxPhotos - photoIds(target.getJSON()).length;
    setBusy(true);
    report("");
    target.setEditable(false, false);
    try {
      const ids = await importPhotos(files, available);
      if (target.isDestroyed) return;
      target.setEditable(true, false);
      separateUndo(target);
      target
        .chain()
        .focus()
        .insertContentAt(
          at,
          ids.map((id) => ({ type: "photo", attrs: { id } })),
        )
        .scrollIntoView()
        .run();
      separateUndo(target);
    } catch (e) {
      report(e instanceof Error ? e.message : "插入图片失败，请重新选择。");
    } finally {
      if (!target.isDestroyed) target.setEditable(true, false);
      setBusy(false);
    }
  }
  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        link: {
          openOnClick: false,
          defaultProtocol: "https",
          isAllowedUri: (url) => /^https?:\/\//i.test(url),
        },
      }),
      InlinePhoto,
    ],
    content: value,
    editorProps: {
      attributes: {
        class: "rich-body writing-area",
        role: "textbox",
        "aria-label": "正文",
        "aria-multiline": "true",
      },
      handlePaste(_, event) {
        const files = Array.from(event.clipboardData?.files ?? []);
        if (!files.length) return false;
        void insert(files);
        return true;
      },
      handleDrop(view, event, moved) {
        if (moved) return false;
        const files = Array.from(event.dataTransfer?.files ?? []);
        if (!files.length) return false;
        const pos = view.posAtCoords({
          left: event.clientX,
          top: event.clientY,
        })?.pos;
        void insert(files, pos);
        return true;
      },
    },
    onUpdate: ({ editor: current }) =>
      onChange(current.getJSON(), current.getText({ blockSeparator: "\n" })),
  });
  if (!editor) return <div className="editor-loading">正在准备编辑器…</div>;
  const run = () => editor.chain().focus();
  function action(
    label: string,
    Icon: LucideIcon,
    command: () => void,
    mark?: string,
    disabled = false,
  ) {
    return (
      <button
        type="button"
        title={label}
        aria-label={label}
        aria-pressed={mark ? editor?.isActive(mark) : undefined}
        disabled={busy || disabled}
        onMouseDown={(e) => e.preventDefault()}
        onClick={command}
      >
        <Icon size={17} />
      </button>
    );
  }
  return (
    <div className="rich-editor">
      <div className="format-bar" role="group" aria-label="文章排版">
        <select
          aria-label="段落样式"
          value={
            editor.isActive("heading", { level: 2 })
              ? "2"
              : editor.isActive("heading", { level: 3 })
                ? "3"
                : "p"
          }
          disabled={busy}
          onChange={(e) =>
            e.target.value === "p"
              ? run().setParagraph().run()
              : run()
                  .setHeading({ level: e.target.value === "2" ? 2 : 3 })
                  .run()
          }
        >
          <option value="p">正文</option>
          <option value="2">标题 2</option>
          <option value="3">标题 3</option>
        </select>
        {action("加粗", Bold, () => run().toggleBold().run(), "bold")}
        {action("斜体", Italic, () => run().toggleItalic().run(), "italic")}
        {action(
          "下划线",
          Underline,
          () => run().toggleUnderline().run(),
          "underline",
        )}
        {action(
          "删除线",
          Strikethrough,
          () => run().toggleStrike().run(),
          "strike",
        )}
        <span className="tool-split" />
        {action(
          "无序列表",
          List,
          () => run().toggleBulletList().run(),
          "bulletList",
        )}
        {action(
          "有序列表",
          ListOrdered,
          () => run().toggleOrderedList().run(),
          "orderedList",
        )}
        {action(
          "引用",
          TextQuote,
          () => run().toggleBlockquote().run(),
          "blockquote",
        )}
        {action("插入链接", Link2, () => setLinkOpen(true), "link")}
        <button
          className="add-photo"
          type="button"
          aria-label="插入图片"
          title="插入图片"
          disabled={busy}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => picker.current?.click()}
        >
          <ImagePlus size={17} />
          {busy ? "处理中" : "插图"}
        </button>
        <span className="tool-split" />
        {action(
          "撤销",
          Undo2,
          () => run().undo().run(),
          undefined,
          !editor.can().undo(),
        )}
        {action(
          "重做",
          Redo2,
          () => run().redo().run(),
          undefined,
          !editor.can().redo(),
        )}
      </div>
      <input
        ref={picker}
        hidden
        type="file"
        multiple
        accept={photoTypes}
        aria-label="选择正文图片"
        onChange={(e) => {
          void insert(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />
      <EditorContent editor={editor} />
      {linkOpen && (
        <LinkDialog editor={editor} close={() => setLinkOpen(false)} />
      )}
    </div>
  );
}
