import { ScrollArea, Separator } from "arxatec-ui";
import { cn } from "@/utilities";
import type { Editor } from "@tiptap/core";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  AtSign,
  Bold,
  Code,
  Italic,
  List,
  ListOrdered,
  TextQuote,
  Underline as UnderlineIcon,
} from "lucide-react";
import Mention from "@tiptap/extension-mention";
import { createMentionSuggestion } from "arxatec-ui";
import type { Member } from "@/modules/settings/features/members/types";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import TurndownService from "turndown";
import styles from "./styles/index.module.css";
import { normalizeHtml, parseMarkdownToHtml } from "./utils";
import { ToolbarButton } from "./components";

const createExtensions = (placeholder: string, getMembers: () => Member[]) => [
  StarterKit.configure({
    heading: false,
    codeBlock: false,
    horizontalRule: false,
  }),
  Underline,
  Placeholder.configure({
    placeholder,
    emptyNodeClass: "is-chat-editor-empty",
  }),
  Mention.configure({
    HTMLAttributes: {
      class: "mention",
    },
    suggestion: createMentionSuggestion((query: string) => {
      return getMembers()
        .filter((item) => {
          const name =
            `${item.user?.first_name} ${item.user?.last_name}`.toLowerCase();
          return name.includes(query.toLowerCase());
        })
        .slice(0, 5)
        .map((item) => ({
          id: item.user_id,
          label: `${item.user?.first_name} ${item.user?.last_name}`,
          image: item.user?.profile_image ?? undefined,
        }));
    }),
  }),
];

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
});
turndown.addRule("underline", {
  filter: ["u"],
  replacement: (content) => `<u>${content}</u>`,
});
turndown.addRule("mention", {
  filter: (node) =>
    node.nodeName === "SPAN" && node.getAttribute("data-type") === "mention",
  replacement: (content) => `[[@${content.replace(/^@/, "").trim()}]]`,
});

export interface ChatMarkdownEditorRef {
  insertContent: (text: string) => void;
  clearContent: () => void;
}

interface ChatMarkdownEditorProps {
  value: string;
  onChange: (markdown: string) => void;
  placeholder?: string;
  onSubmit?: () => void;
  onEscape?: () => void;
  className?: string;
  editorClassName?: string;
  disabled?: boolean;
  footer?: React.ReactNode;
  members?: Member[];
}

export const ChatMarkdownEditor = forwardRef<
  ChatMarkdownEditorRef,
  ChatMarkdownEditorProps
>(function ChatMarkdownEditor(
  {
    value,
    onChange,
    placeholder = "Escribe un mensaje...",
    onSubmit,
    onEscape,
    className,
    editorClassName,
    footer,
    members = [],
  },
  ref
) {
  const editorRef = useRef<Editor | null>(null);
  const membersRef = useRef<Member[]>(members);

  useEffect(() => {
    membersRef.current = members;
  }, [members]);

  const editor = useEditor({
    extensions: createExtensions(placeholder, () => membersRef.current),
    content: value ? parseMarkdownToHtml(value) : "",
    editorProps: {
      attributes: {
        class: styles.editorContent,
      },
      handleKeyDown: (_, event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          onEscape?.();
          return true;
        }
        if (event.key !== "Enter") return false;

        if (event.shiftKey) {
          event.preventDefault();
          const ed = editorRef.current;
          if (!ed) return true;
          const inList =
            ed.isActive("bulletList") || ed.isActive("orderedList");
          if (inList) {
            const { $from } = ed.state.selection;
            const isEmptyListItem = $from.parent.textContent === "";
            if (isEmptyListItem) {
              ed.chain().focus().liftListItem("listItem").run();
            } else {
              ed.chain().focus().splitListItem("listItem").run();
            }
          } else {
            ed.chain().focus().splitBlock().run();
          }
          return true;
        }

        event.preventDefault();
        onSubmit?.();
        return true;
      },
    },
  });

  const syncToMarkdown = useCallback(() => {
    if (!editor) return;
    const html = editor.getHTML();
    if (html === "<p></p>" || html === "<p><br></p>") {
      onChange("");
    } else {
      const md = turndown.turndown(html);
      onChange(md.trim());
    }
  }, [editor, onChange]);

  useEffect(() => {
    if (!editor) return;
    editor.on("update", syncToMarkdown);
    return () => {
      editor.off("update", syncToMarkdown);
    };
  }, [editor, syncToMarkdown]);

  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  useEffect(() => {
    if (!editor) return;
    const currentHtml = editor.getHTML();
    const parsedFromValue = value ? parseMarkdownToHtml(value) : "";
    const normalizedCurrent = normalizeHtml(currentHtml);
    const normalizedValue = normalizeHtml(parsedFromValue);

    if (normalizedCurrent !== normalizedValue && value === "") {
      editor.commands.clearContent(true);
    }
  }, [value, editor]);

  const handleBold = (e: Editor) => e.chain().focus().toggleBold().run();
  const handleItalic = (e: Editor) => e.chain().focus().toggleItalic().run();
  const handleUnderline = (e: Editor) =>
    e.chain().focus().toggleUnderline().run();
  const handleOrderedList = (e: Editor) =>
    e.chain().focus().toggleOrderedList().run();
  const handleBulletList = (e: Editor) =>
    e.chain().focus().toggleBulletList().run();
  const handleBlockquote = (e: Editor) =>
    e.chain().focus().toggleBlockquote().run();
  const handleCode = (e: Editor) => e.chain().focus().toggleCode().run();
  const handleMention = (e: Editor) =>
    e.chain().focus().insertContent("@").run();

  useImperativeHandle(
    ref,
    () => ({
      insertContent: (text: string) => {
        editor?.chain().focus().insertContent(text).run();
      },
      clearContent: () => {
        editor?.commands.clearContent(true);
      },
    }),
    [editor]
  );

  if (!editor) return null;

  return (
    <div
      className={cn(
        "flex flex-col shrink-0 border border-border rounded-md bg-card",
        className
      )}
    >
      <div className="flex items-center justify-start pt-2 px-2 gap-2 flex-wrap">
        <ToolbarButton
          editor={editor}
          onClick={handleBold}
          isActive={(e) => e.isActive("bold")}
          canDo={(e) => e.can().toggleBold()}
          icon={Bold}
          label="Negrita"
        />
        <ToolbarButton
          editor={editor}
          onClick={handleItalic}
          isActive={(e) => e.isActive("italic")}
          canDo={(e) => e.can().toggleItalic()}
          icon={Italic}
          label="Cursiva"
        />
        <ToolbarButton
          editor={editor}
          onClick={handleUnderline}
          isActive={(e) => e.isActive("underline")}
          canDo={(e) => e.can().toggleUnderline()}
          icon={UnderlineIcon}
          label="Subrayado"
        />

        <Separator
          orientation="vertical"
          className="h-[24px]! shrink-0 w-[2px]"
        />

        <ToolbarButton
          editor={editor}
          onClick={handleOrderedList}
          isActive={(e) => e.isActive("orderedList")}
          canDo={() => true}
          icon={ListOrdered}
          label="Lista numerada"
        />
        <ToolbarButton
          editor={editor}
          onClick={handleBulletList}
          isActive={(e) => e.isActive("bulletList")}
          canDo={() => true}
          icon={List}
          label="Lista de viñetas"
        />

        <Separator
          orientation="vertical"
          className="h-[24px]! shrink-0 w-[2px]"
        />

        <ToolbarButton
          editor={editor}
          onClick={handleBlockquote}
          isActive={(e) => e.isActive("blockquote")}
          canDo={(e) => e.can().toggleBlockquote()}
          icon={TextQuote}
          label="Cita"
        />
        <ToolbarButton
          editor={editor}
          onClick={handleCode}
          isActive={(e) => e.isActive("code")}
          canDo={(e) => e.can().toggleCode()}
          icon={Code}
          label="Código"
        />
        <ToolbarButton
          editor={editor}
          onClick={handleMention}
          isActive={() => false}
          canDo={() => true}
          icon={AtSign}
          label="Mencionar usuario"
        />
      </div>

      <div className={cn(styles.wrapper, editorClassName)}>
        <ScrollArea className={cn(styles.scroll, "h-full")}>
          <div className="min-w-full">
            <EditorContent editor={editor} />
          </div>
        </ScrollArea>
      </div>
      {footer && (
        <div className="flex items-center justify-end pb-2 px-2 gap-2">
          {footer}
        </div>
      )}
    </div>
  );
});
