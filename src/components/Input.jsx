"use client";

import { useState, useId, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Eye,
  EyeOff,
  Upload,
  FileText,
  AlertCircle,
  Info,
  CheckCircle2,
  ChevronDown,
  Calendar,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Heading1,
  Heading2,
  Heading3,
  Quote,
  Code,
  Link,
  Undo,
  Redo,
  Minus,
  X,
} from "lucide-react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import UnderlineExtension from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";

const SIZES = {
  sm: {
    input: "px-3 py-2 text-xs rounded-lg",
    label: "text-[10px]",
    icon: "w-3 h-3",
  },
  md: {
    input: "px-4 py-3 text-sm rounded-xl",
    label: "text-xs",
    icon: "w-3.5 h-3.5",
  },
  lg: {
    input: "px-5 py-3.5 text-base rounded-2xl",
    label: "text-sm",
    icon: "w-4 h-4",
  },
};

const BASE =
  "w-full bg-bgLight border border-gray-200 text-[#0A0A0F] placeholder:text-text/30 " +
  "focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 " +
  "transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed";

const ERROR_CLS =
  "border-red-400 ring-2 ring-red-100 focus:border-red-400 focus:ring-red-100";
const SUCCESS_CLS = "border-green-400 ring-2 ring-green-100";

const CODE_EXTENSIONS = [
  ".jsx", ".tsx", ".js", ".ts", ".py", ".java", ".c", ".cpp", ".cs",
  ".go", ".rb", ".rs", ".php", ".swift", ".kt", ".vue", ".svelte",
  ".html", ".css", ".scss", ".sass", ".less", ".json", ".yaml", ".yml",
  ".xml", ".md", ".mdx", ".sh", ".bash", ".zsh", ".fish", ".env",
  ".toml", ".ini", ".cfg", ".conf", ".sql", ".graphql", ".gql",
];

function cls(...parts) {
  return parts.filter(Boolean).join(" ");
}

function ErrorMsg({ message }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.p
          key="err"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="flex items-center gap-1.5 text-red-500 text-[10px] mt-1.5"
        >
          <AlertCircle className="w-3 h-3 flex-shrink-0" />
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

function HintMsg({ message }) {
  return message ? (
    <p className="flex items-center gap-1.5 text-text/80 text-[10px] mt-1.5">
      <Info className="w-3 h-3 flex-shrink-0" />
      {message}
    </p>
  ) : null;
}

function Label({ htmlFor, icon: Icon, label, required, size = "md", dark }) {
  if (!label) return null;
  return (
    <label
      htmlFor={htmlFor}
      className={cls(
        "flex items-center gap-2 font-semibold tracking-wide mb-2",
        SIZES[size].label,
        dark === "true" ? "text-white" : "text-[#0A0A0F]",
      )}
    >
      {Icon && (
        <Icon className={cls(SIZES[size].icon, "text-primary flex-shrink-0")} />
      )}
      {label}
      {required && <span className="text-primary">*</span>}
    </label>
  );
}

function TagsInput({
  id,
  name,
  error,
  hint,
  placeholder,
  disabled,
  value = [],
  onChange,
  className,
}) {
  const [input, setInput] = useState("");

  const add = () => {
    const t = input.trim();
    if (!t || value.includes(t)) return setInput("");
    onChange?.([...value, t]);
    setInput("");
  };

  const remove = (tag) => {
    onChange?.(value.filter((x) => x !== tag));
  };

  return (
    <div>
      <div
        className={cls(
          "w-full bg-bgLight border border-gray-200 rounded-xl transition-all duration-200",
          "focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10",
          error ? ERROR_CLS : "",
          disabled ? "opacity-50 cursor-not-allowed" : "",
          className,
        )}
      >
        <div className="flex flex-wrap gap-1.5 px-3 pt-3 pb-1">
          {value.map((t) => (
            <span
              key={t}
              className="inline-flex items-center gap-1 bg-primary/10 text-primary text-[11px] font-semibold px-2.5 py-1 rounded-full"
            >
              {t}
              {!disabled && (
                <button
                  type="button"
                  onClick={() => remove(t)}
                  className="hover:text-red-500 transition-colors ml-0.5 leading-none"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              )}
            </span>
          ))}
        </div>

        <input
          id={id}
          type="text"
          value={input}
          disabled={disabled}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              add();
            }
            if (e.key === "Backspace" && !input && value.length) {
              remove(value[value.length - 1]);
            }
          }}
          onBlur={add}
          placeholder={value.length ? "" : placeholder}
          className="w-full bg-transparent text-[#0A0A0F] placeholder:text-text/30 px-3 py-2.5 text-sm focus:outline-none"
        />
      </div>

      <p className="text-[10px] text-text mt-1.5">
        Press Enter or comma to add. Backspace to remove last.
      </p>
      <ErrorMsg message={error} />
      <HintMsg message={hint} />
    </div>
  );
}

function TextInput({
  id,
  type = "text",
  name,
  register,
  error,
  success,
  hint,
  placeholder,
  disabled,
  size = "md",
  icon: Icon,
  prefix,
  suffix,
  showToggle,
  maxLength,
  registerOptions,
  className,
}) {
  const [show, setShow] = useState(false);
  const inputType = type === "password" ? (show ? "text" : "password") : type;

  const hasLeft = Icon || prefix;
  const hasRight = showToggle || suffix;

  const reg = register ? register(name, registerOptions) : {};

  return (
    <div>
      <div className="relative flex items-center">
        {hasLeft && (
          <div className="absolute left-3 flex items-center gap-2 text-text/40 pointer-events-none">
            {Icon && <Icon className={cls(SIZES[size].icon)} />}
            {prefix && !Icon && (
              <span className="text-xs font-medium text-text/50 border-r border-gray-200 pr-2 mr-1">
                {prefix}
              </span>
            )}
          </div>
        )}

        <input
          id={id}
          type={inputType}
          placeholder={placeholder}
          disabled={disabled}
          maxLength={maxLength}
          className={cls(
            BASE,
            SIZES[size].input,
            hasLeft ? "pl-10" : "",
            hasRight ? "pr-10" : "",
            prefix ? "pl-16" : "",
            error ? ERROR_CLS : "",
            success ? SUCCESS_CLS : "",
            type === "search" ? "pl-9" : "",
            className,
          )}
          {...reg}
        />

        {showToggle && type === "password" && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-3 text-text/40 hover:text-primary transition-colors"
            tabIndex={-1}
          >
            {show ? (
              <EyeOff className={SIZES[size].icon} />
            ) : (
              <Eye className={SIZES[size].icon} />
            )}
          </button>
        )}
        {suffix && !showToggle && (
          <span className="absolute right-3 text-xs text-text/40 pointer-events-none">
            {suffix}
          </span>
        )}
        {success && !error && (
          <CheckCircle2 className="absolute right-3 w-4 h-4 text-green-500 pointer-events-none" />
        )}
      </div>

      {maxLength && (
        <div className="text-right text-[10px] text-text mt-1"></div>
      )}
      <ErrorMsg message={error} />
      <HintMsg message={hint} />
    </div>
  );
}

function DateInput({
  id,
  name,
  register,
  error,
  success,
  hint,
  disabled,
  size = "md",
  min,
  max,
  registerOptions,
  className,
}) {
  const reg = register ? register(name, registerOptions) : {};

  return (
    <div>
      <div className="relative flex items-center">
        <div className="absolute left-3 flex items-center pointer-events-none text-text/40">
          <Calendar className={cls(SIZES[size].icon)} />
        </div>

        <input
          id={id}
          type="date"
          disabled={disabled}
          min={min}
          max={max}
          className={cls(
            BASE,
            SIZES[size].input,
            "pl-10 pr-3",
            "[color-scheme:light]",
            error ? ERROR_CLS : "",
            success ? SUCCESS_CLS : "",
            className,
          )}
          {...reg}
        />

        {success && !error && (
          <CheckCircle2 className="absolute right-3 w-4 h-4 text-green-500 pointer-events-none" />
        )}
      </div>

      <ErrorMsg message={error} />
      <HintMsg message={hint} />
    </div>
  );
}

function TextareaInput({
  id,
  name,
  register,
  error,
  hint,
  placeholder,
  disabled,
  size = "md",
  rows = 4,
  maxLength,
  showCount,
  registerOptions,
  className,
}) {
  const [count, setCount] = useState(0);
  const reg = register
    ? register(name, {
      ...registerOptions,
      onChange: (e) => {
        setCount(e.target.value.length);
        registerOptions?.onChange?.(e);
      },
    })
    : {};

  return (
    <div>
      <textarea
        id={id}
        rows={rows}
        placeholder={placeholder}
        disabled={disabled}
        maxLength={maxLength}
        className={cls(
          BASE,
          SIZES[size].input,
          "resize-none",
          error ? ERROR_CLS : "",
          className,
        )}
        {...reg}
      />
      {maxLength && showCount && (
        <p className="text-right text-[10px] text-text mt-1">
          {count}/{maxLength}
        </p>
      )}
      <ErrorMsg message={error} />
      <HintMsg message={hint} />
    </div>
  );
}

function ToolbarButton({ onClick, active, disabled, title, children }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => {
        e.preventDefault();
        onClick();
      }}
      disabled={disabled}
      title={title}
      className={cls(
        "p-1.5 rounded-lg transition-all duration-150 flex items-center justify-center",
        active
          ? "bg-primary text-white shadow-sm"
          : "text-text/50 hover:text-[#0A0A0F] hover:bg-gray-100",
        disabled && "opacity-30 cursor-not-allowed",
      )}
    >
      {children}
    </button>
  );
}

function ToolbarDivider() {
  return <div className="w-px h-5 bg-gray-200 mx-0.5 flex-shrink-0" />;
}

function EditorToolbar({ editor }) {
  const setLink = useCallback(() => {
    const previousUrl = editor.getAttributes("link").href;
    const url = window.prompt("URL", previousUrl);
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }, [editor]);

  if (!editor) return null;

  return (
    <div className="flex flex-wrap items-center gap-0.5 px-3 py-2 border-b border-gray-200 bg-gray-50/80 rounded-t-xl">
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBold().run()}
        active={editor.isActive("bold")}
        title="Bold (Ctrl+B)"
      >
        <Bold className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleItalic().run()}
        active={editor.isActive("italic")}
        title="Italic (Ctrl+I)"
      >
        <Italic className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        active={editor.isActive("underline")}
        title="Underline (Ctrl+U)"
      >
        <Underline className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleStrike().run()}
        active={editor.isActive("strike")}
        title="Strikethrough"
      >
        <Strikethrough className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleCode().run()}
        active={editor.isActive("code")}
        title="Inline Code"
      >
        <Code className="w-3.5 h-3.5" />
      </ToolbarButton>

      <ToolbarDivider />

      <ToolbarButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        active={editor.isActive("heading", { level: 1 })}
        title="Heading 1"
      >
        <Heading1 className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        active={editor.isActive("heading", { level: 2 })}
        title="Heading 2"
      >
        <Heading2 className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        active={editor.isActive("heading", { level: 3 })}
        title="Heading 3"
      >
        <Heading3 className="w-3.5 h-3.5" />
      </ToolbarButton>

      <ToolbarDivider />

      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        active={editor.isActive("bulletList")}
        title="Bullet List"
      >
        <List className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        active={editor.isActive("orderedList")}
        title="Ordered List"
      >
        <ListOrdered className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        active={editor.isActive("blockquote")}
        title="Blockquote"
      >
        <Quote className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().setHorizontalRule().run()}
        active={false}
        title="Horizontal Rule"
      >
        <Minus className="w-3.5 h-3.5" />
      </ToolbarButton>

      <ToolbarDivider />

      <ToolbarButton
        onClick={() => editor.chain().focus().setTextAlign("left").run()}
        active={editor.isActive({ textAlign: "left" })}
        title="Align Left"
      >
        <AlignLeft className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().setTextAlign("center").run()}
        active={editor.isActive({ textAlign: "center" })}
        title="Align Center"
      >
        <AlignCenter className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().setTextAlign("right").run()}
        active={editor.isActive({ textAlign: "right" })}
        title="Align Right"
      >
        <AlignRight className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().setTextAlign("justify").run()}
        active={editor.isActive({ textAlign: "justify" })}
        title="Justify"
      >
        <AlignJustify className="w-3.5 h-3.5" />
      </ToolbarButton>

      <ToolbarDivider />

      <ToolbarButton
        onClick={setLink}
        active={editor.isActive("link")}
        title="Insert Link"
      >
        <Link className="w-3.5 h-3.5" />
      </ToolbarButton>

      <ToolbarDivider />

      <ToolbarButton
        onClick={() => editor.chain().focus().undo().run()}
        active={false}
        disabled={!editor.can().undo()}
        title="Undo (Ctrl+Z)"
      >
        <Undo className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().redo().run()}
        active={false}
        disabled={!editor.can().redo()}
        title="Redo (Ctrl+Y)"
      >
        <Redo className="w-3.5 h-3.5" />
      </ToolbarButton>
    </div>
  );
}

function TextEditorInput({
  id,
  name,
  error,
  hint,
  placeholder,
  disabled,
  size = "md",
  rows = 6,
  showToolbar = true,
  defaultValue,
  onChange,
  className,
}) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      UnderlineExtension,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      LinkExtension.configure({ openOnClick: false }),
      Placeholder.configure({
        placeholder: placeholder || "Start writing…",
      }),
    ],
    content: defaultValue || "",
    editable: !disabled,
    onUpdate({ editor }) {
      onChange?.(editor.getHTML());
    },
    editorProps: {
      attributes: {
        id,
        class: "tiptap-editor focus:outline-none",
      },
    },
  });

  useEffect(() => {
    if (!editor) return;
    if (defaultValue !== undefined && editor.getHTML() !== defaultValue) {
      editor.commands.setContent(defaultValue || "");
    }
  }, [defaultValue]);

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!disabled);
  }, [disabled, editor]);

  const minHeight = rows * 24 + 16;

  return (
    <div>
      <div
        className={cls(
          "w-full bg-bgLight border rounded-xl transition-all duration-200",
          error
            ? "border-red-400 ring-2 ring-red-100"
            : "border-gray-200 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10",
          disabled && "opacity-50 cursor-not-allowed",
          className,
        )}
      >
        {showToolbar && <EditorToolbar editor={editor} />}

        <style>{`
          .tiptap-editor {
            min-height: ${minHeight}px;
            padding: 12px 16px;
            font-size: 0.875rem;
            color: #0A0A0F;
            line-height: 1.6;
          }
          .tiptap-editor p.is-editor-empty:first-child::before {
            content: attr(data-placeholder);
            float: left;
            color: rgba(10, 10, 15, 0.3);
            pointer-events: none;
            height: 0;
          }
          .tiptap-editor h1 { font-size: 1.5rem; font-weight: 700; margin-bottom: 0.5rem; }
          .tiptap-editor h2 { font-size: 1.25rem; font-weight: 700; margin-bottom: 0.5rem; }
          .tiptap-editor h3 { font-size: 1.1rem; font-weight: 600; margin-bottom: 0.5rem; }
          .tiptap-editor p { margin-bottom: 0.5rem; }
          .tiptap-editor ul { list-style-type: disc; padding-left: 1.25rem; margin-bottom: 0.5rem; }
          .tiptap-editor ol { list-style-type: decimal; padding-left: 1.25rem; margin-bottom: 0.5rem; }
          .tiptap-editor blockquote { border-left: 3px solid var(--color-primary, #7C3AED); padding-left: 1rem; margin: 0.5rem 0; color: rgba(10,10,15,0.6); font-style: italic; }
          .tiptap-editor code { background: rgba(10,10,15,0.06); padding: 0.15em 0.4em; border-radius: 0.25rem; font-size: 0.85em; font-family: monospace; }
          .tiptap-editor pre { background: rgba(10,10,15,0.06); padding: 0.75rem 1rem; border-radius: 0.5rem; margin-bottom: 0.5rem; overflow-x: auto; }
          .tiptap-editor pre code { background: transparent; padding: 0; }
          .tiptap-editor a { color: var(--color-primary, #7C3AED); text-decoration: underline; }
          .tiptap-editor hr { border: none; border-top: 1px solid #e5e7eb; margin: 0.75rem 0; }
          .tiptap-editor strong { font-weight: 700; }
          .tiptap-editor em { font-style: italic; }
          .tiptap-editor s { text-decoration: line-through; }
          .tiptap-editor u { text-decoration: underline; }
        `}</style>

        <EditorContent editor={editor} />
      </div>

      <ErrorMsg message={error} />
      <HintMsg message={hint} />
    </div>
  );
}

function SelectInput({
  id,
  name,
  register,
  error,
  hint,
  placeholder,
  disabled,
  size = "md",
  options = [],
  icon: Icon,
  registerOptions,
  className,
}) {
  const reg = register ? register(name, registerOptions) : {};
  return (
    <div>
      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-text/40">
            <Icon className={SIZES[size].icon} />
          </div>
        )}
        <select
          id={id}
          disabled={disabled}
          className={cls(
            BASE,
            SIZES[size].input,
            "appearance-none cursor-pointer",
            Icon ? "pl-9" : "",
            "pr-9",
            error ? ERROR_CLS : "",
            className,
          )}
          {...reg}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) =>
            typeof opt === "string" ? (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ) : (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ),
          )}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text/40 pointer-events-none" />
      </div>
      <ErrorMsg message={error} />
      <HintMsg message={hint} />
    </div>
  );
}

function FileInput({
  id,
  name,
  register,
  error,
  hint,
  disabled,
  size = "md",
  accept,
  maxSizeMB = 5,
  multiple = false,
  watch,
  value,
  onChange,
  registerOptions,
  className,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragError, setDragError] = useState(null);
  const inputRef = useRef(null);
  const dragCounterRef = useRef(0);

  const file = watch ? watch(name) : value;
  let files = [];
  if (file) {
    if (Array.isArray(file)) {
      files = file;
    } else if (file instanceof FileList || file.length > 0) {
      files = Array.from(file);
    } else if (file instanceof File) {
      files = [file];
    }
  }
  const hasFile = files.length > 0;

  const allAcceptedExtensions = accept
    ? [...accept.split(",").map((s) => s.trim().toLowerCase()), ...CODE_EXTENSIONS]
    : CODE_EXTENSIONS;

  const isFileAllowed = (f) => {
    const fileName = f.name.toLowerCase();
    if (!accept) return true;
    return allAcceptedExtensions.some((ext) => fileName.endsWith(ext));
  };

  const isSizeAllowed = (f) => f.size <= maxSizeMB * 1024 * 1024;

  const validate = {
    size: (f) =>
      !f?.[0] ||
      f[0].size <= maxSizeMB * 1024 * 1024 ||
      `File must be under ${maxSizeMB} MB`,
    ...(accept && {
      type: (f) => {
        if (!f?.[0]) return true;
        const fileName = f[0].name.toLowerCase();
        return allAcceptedExtensions.some((e) => fileName.endsWith(e)) || `Allowed: ${accept} and code files`;
      },
    }),
    ...registerOptions?.validate,
  };

  const reg = register ? register(name, { ...registerOptions, validate }) : {};

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current += 1;
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current -= 1;
    if (dragCounterRef.current === 0) setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current = 0;
    setIsDragging(false);
    setDragError(null);

    if (disabled) return;

    const droppedFiles = Array.from(e.dataTransfer.files);
    if (!droppedFiles.length) return;

    const targetFiles = multiple ? droppedFiles : [droppedFiles[0]];

    for (const f of targetFiles) {
      if (!isFileAllowed(f)) {
        setDragError(`File type not allowed: ${f.name}`);
        return;
      }
      if (!isSizeAllowed(f)) {
        setDragError(`File too large (max ${maxSizeMB} MB): ${f.name}`);
        return;
      }
    }

    const dt = new DataTransfer();
    targetFiles.forEach((f) => dt.items.add(f));

    if (inputRef.current) {
      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        "files",
      );
      if (nativeInputValueSetter?.set) {
        nativeInputValueSetter.set.call(inputRef.current, dt.files);
      } else {
        inputRef.current.files = dt.files;
      }
      inputRef.current.dispatchEvent(new Event("change", { bubbles: true }));
    }
  };

  const combinedRef = (el) => {
    inputRef.current = el;
    if (typeof reg.ref === "function") reg.ref(el);
    else if (reg.ref) reg.ref.current = el;
  };

  const acceptWithCode = accept
    ? [...accept.split(",").map((s) => s.trim()), ...CODE_EXTENSIONS].join(",")
    : CODE_EXTENSIONS.join(",");

  const displayAccept = accept
    ? `${accept.replace(/\./g, "").toUpperCase().replace(/,/g, ", ")}, JSX, TSX, JS, TS + more`
    : "JSX, TSX, JS, TS, PY, CSS, JSON + more";

  return (
    <div>
      <label
        htmlFor={id}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={cls(
          "relative flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-200",
          isDragging
            ? "border-primary bg-primary/5 scale-[1.01] shadow-md"
            : hasFile
              ? "border-primary bg-primaryLight"
              : error || dragError
                ? "border-red-300 bg-red-50"
                : "border-gray-200 bg-bgLight hover:border-primary/50 hover:bg-primaryLight/50",
          disabled && "opacity-50 cursor-not-allowed",
          className,
        )}
      >
        <AnimatePresence mode="wait">
          {isDragging ? (
            <motion.div
              key="dragging"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="flex flex-col items-center gap-2 text-center px-4 pointer-events-none"
            >
              <Upload className="w-8 h-8 text-primary animate-bounce" />
              <p className="text-sm font-semibold text-primary">Drop to upload</p>
            </motion.div>
          ) : hasFile ? (
            <motion.div
              key="hasfile"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-1.5 px-4 text-center"
            >
              <FileText className="w-8 h-8 text-primary" />
              <p className="text-xs font-semibold text-primary truncate max-w-[200px]">
                {files.map((f) => f.name).join(", ")}
              </p>
              <p className="text-[10px] text-primary/60">
                {(files.reduce((a, f) => a + f.size, 0) / 1024 / 1024).toFixed(2)}{" "}
                MB — Click or drag to replace
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-2 text-center px-4"
            >
              <Upload className="w-7 h-7 text-text/20" />
              <p className="text-sm font-medium text-text/40">
                {multiple
                  ? "Drag & drop or click to upload files"
                  : "Drag & drop or click to upload"}
              </p>
              <p className="text-[10px] text-text/30">
                {displayAccept} — max {maxSizeMB} MB
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <input
          id={id}
          type="file"
          accept={acceptWithCode}
          multiple={multiple}
          disabled={disabled}
          className="sr-only"
          {...reg}
          onChange={(e) => {
            if (reg.onChange) reg.onChange(e);
            if (onChange) onChange(e);
          }}
          ref={combinedRef}
        />
      </label>
      <ErrorMsg message={dragError || error} />
      <HintMsg message={hint} />
    </div>
  );
}

function CheckboxInput({
  id,
  name,
  register,
  error,
  hint,
  disabled,
  label: checkLabel,
  size = "md",
  dark,
  registerOptions,
  className,
}) {
  const reg = register ? register(name, registerOptions) : {};
  return (
    <div>
      <label
        className={cls(
          "flex items-start gap-3 cursor-pointer group",
          disabled && "opacity-50 cursor-not-allowed",
        )}
      >
        <div className="relative flex-shrink-0 mt-0.5">
          <input
            id={id}
            type="checkbox"
            disabled={disabled}
            className="peer sr-only"
            {...reg}
          />
          <div
            className={cls(
              "w-4 h-4 rounded border-2 border-gray-300 bg-bgLight transition-all duration-150",
              "peer-checked:bg-primary peer-checked:border-primary",
              "peer-focus:ring-2 peer-focus:ring-primary/20",
              "group-hover:border-primary/50",
            )}
          />
          <CheckCircle2 className="absolute inset-0 w-4 h-4 text-white opacity-0 peer-checked:opacity-100 pointer-events-none" />
        </div>
        {checkLabel && (
          <span
            className={cls(
              SIZES[size].label,
              "font-medium leading-relaxed",
              dark === "true" ? "text-white" : "text-[#0A0A0F]",
            )}
          >
            {checkLabel}
          </span>
        )}
      </label>
      <ErrorMsg message={error} />
      <HintMsg message={hint} />
    </div>
  );
}

function RadioInput({
  id,
  name,
  register,
  error,
  hint,
  disabled,
  options = [],
  size = "md",
  layout = "vertical",
  dark,
  registerOptions,
  className,
}) {
  const reg = register ? register(name, registerOptions) : {};
  return (
    <div>
      <div
        className={cls(
          "flex gap-3",
          layout === "vertical" ? "flex-col" : "flex-row flex-wrap",
        )}
      >
        {options.map((opt) => {
          const val = typeof opt === "string" ? opt : opt.value;
          const lbl = typeof opt === "string" ? opt : opt.label;
          return (
            <label
              key={val}
              className={cls(
                "flex items-center gap-3 cursor-pointer group",
                disabled && "opacity-50 cursor-not-allowed",
              )}
            >
              <div className="relative flex-shrink-0">
                <input
                  type="radio"
                  value={val}
                  disabled={disabled}
                  className="peer sr-only"
                  {...reg}
                />
                <div
                  className={cls(
                    "w-4 h-4 rounded-full border-2 border-gray-300 bg-bgLight transition-all duration-150",
                    "peer-checked:border-primary",
                    "peer-focus:ring-2 peer-focus:ring-primary/20",
                    "group-hover:border-primary/50",
                  )}
                />
                <div className="absolute inset-[3px] rounded-full bg-primary scale-0 peer-checked:scale-100 transition-transform duration-150" />
              </div>
              <span
                className={cls(
                  SIZES[size].label,
                  "font-medium",
                  dark === "true" ? "text-white" : "text-[#0A0A0F]",
                )}
              >
                {lbl}
              </span>
            </label>
          );
        })}
      </div>
      <ErrorMsg message={error} />
      <HintMsg message={hint} />
    </div>
  );
}

function SwitchInput({
  id,
  name,
  register,
  error,
  hint,
  disabled,
  label: switchLabel,
  size = "md",
  dark,
  registerOptions,
  className,
}) {
  const reg = register ? register(name, registerOptions) : {};
  return (
    <div>
      <label
        className={cls(
          "flex items-center gap-3 cursor-pointer group",
          disabled && "opacity-50 cursor-not-allowed",
        )}
      >
        <div className="relative flex-shrink-0">
          <input
            id={id}
            type="checkbox"
            disabled={disabled}
            className="peer sr-only"
            {...reg}
          />
          <div
            className={cls(
              "w-10 h-5 rounded-full border-2 border-gray-200 bg-bgLight transition-all duration-200",
              "peer-checked:bg-primary peer-checked:border-primary",
              "group-hover:border-primary/40",
            )}
          />
          <div
            className={cls(
              "absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-gray-300 shadow-sm",
              "transition-all duration-200",
              "peer-checked:translate-x-5 peer-checked:bg-white",
            )}
          />
        </div>
        {switchLabel && (
          <span
            className={cls(
              SIZES[size].label,
              "font-medium",
              dark === "true" ? "text-white" : "text-[#0A0A0F]",
            )}
          >
            {switchLabel}
          </span>
        )}
      </label>
      <ErrorMsg message={error} />
      <HintMsg message={hint} />
    </div>
  );
}

function RangeInput({
  id,
  name,
  register,
  error,
  hint,
  disabled,
  min = 0,
  max = 100,
  step = 1,
  size = "md",
  prefix,
  suffix,
  registerOptions,
  watch,
  className,
}) {
  const value = watch?.(name) ?? min;
  const reg = register ? register(name, registerOptions) : {};
  const pct = ((Number(value) - min) / (max - min)) * 100;

  return (
    <div>
      <div className="flex justify-between text-[10px] text-text/40 mb-1">
        <span>
          {prefix}
          {min}
        </span>
        <span className="font-semibold text-primary">
          {prefix}
          {value}
          {suffix}
        </span>
        <span>
          {prefix}
          {max}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        style={{
          background: `linear-gradient(to right, var(--color-primary, #7C3AED) ${pct}%, #E5E7EB ${pct}%)`,
        }}
        className={cls(
          "w-full h-1.5 rounded-full appearance-none cursor-pointer outline-none",
          "[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4",
          "[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary",
          "[&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:cursor-pointer",
          "[&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white",
          disabled && "opacity-50 cursor-not-allowed",
          className,
        )}
        {...reg}
      />
      <ErrorMsg message={error} />
      <HintMsg message={hint} />
    </div>
  );
}

export default function Input(props) {
  const {
    type = "text",
    name,
    label,
    required,
    icon,
    error,
    hint,
    size = "md",
    dark,
    register,
    registerOptions: _ro,
    showToolbar = true,
    onChange,
    defaultValue,
    value,
    ...rest
  } = props;

  const uid = useId();
  const id = `${name ?? "input"}-${uid}`;

  const registerOptions = {
    ...(_ro ?? {}),
    ...(required && !_ro?.required
      ? { required: `${label || name} is required` }
      : {}),
  };

  const labelProps = { htmlFor: id, icon, label, required, size, dark };

  const inputProps = {
    id,
    name,
    register,
    error,
    hint,
    size,
    dark,
    registerOptions,
    ...rest,
  };

  if (type === "checkbox") {
    return (
      <div>
        <CheckboxInput {...inputProps} label={label} />
      </div>
    );
  }

  if (type === "switch") {
    return (
      <div>
        <SwitchInput {...inputProps} label={label} />
      </div>
    );
  }

  if (type === "textEditor") {
    return (
      <div>
        <Label {...labelProps} />
        <TextEditorInput
          {...inputProps}
          showToolbar={showToolbar}
          onChange={onChange}
          defaultValue={defaultValue}
        />
      </div>
    );
  }

  if (type === "tags") {
    return (
      <div>
        <Label {...labelProps} />
        <TagsInput {...inputProps} value={value ?? []} onChange={onChange} />
      </div>
    );
  }

  return (
    <div>
      <Label {...labelProps} />
      {(type === "text" ||
        type === "email" ||
        type === "tel" ||
        type === "password" ||
        type === "number" ||
        type === "url" ||
        type === "search") && <TextInput {...inputProps} type={type} />}
      {type === "textarea" && <TextareaInput {...inputProps} />}
      {type === "select" && <SelectInput {...inputProps} icon={icon} />}
      {type === "file" && <FileInput {...inputProps} value={value} onChange={onChange} />}
      {type === "radio" && <RadioInput {...inputProps} />}
      {type === "range" && <RangeInput {...inputProps} />}
      {type === "date" && <DateInput {...inputProps} />}
    </div>
  );
}