"use client";

import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type DragEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { File as FileIcon, Loader2, Lock, Paperclip, Pencil, Send, X } from "lucide-react";
import type { ChatAttachment, ChatMember, ChatMessage } from "@/types/chat.types";
import {
  CHAT_FILE_ACCEPT,
  CHAT_FILE_HINT,
  formatFileSize,
  getResourceType,
  uploadChatAttachment,
  validateChatFile,
  type UploadHandle,
} from "@/lib/chat.upload";

interface MessageComposerProps {
  groupId: string;
  canSend: boolean;
  blockedReason: string;
  replyTo: ChatMessage | null;
  editing: ChatMessage | null;
  membersById: Map<string, ChatMember>;
  onCancelContext: () => void;
  onSubmit: (content: string, attachment?: ChatAttachment) => Promise<void>;
  onTyping: (isTyping: boolean) => void;
}

const MAX_LENGTH = 5000;

export function MessageComposer({
  groupId,
  canSend,
  blockedReason,
  replyTo,
  editing,
  membersById,
  onCancelContext,
  onSubmit,
  onTyping,
}: MessageComposerProps) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<UploadHandle | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Entering edit mode prefills the text; reply mode just focuses.
  useEffect(() => {
    if (editing) setText(editing.content ?? "");
    if (editing || replyTo) inputRef.current?.focus();
  }, [editing, replyTo]);

  // Auto-grow up to ~6 lines.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 144)}px`;
  }, [text]);

  useEffect(
    () => () => {
      if (typingTimer.current) clearTimeout(typingTimer.current);
      uploadRef.current?.cancel();
    },
    [],
  );

  // Object URL for image/video previews; always revoked to avoid leaks.
  useEffect(() => {
    if (!file || getResourceType(file) === "raw") {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  // Editing a message and attaching a file are mutually exclusive.
  useEffect(() => {
    if (editing) clearFile();
  }, [editing]);

  /* Restricted state: input replaced by an explanation. */
  if (!canSend) {
    return (
      <div className="flex items-center gap-3 border-t border-border bg-muted/50 px-4 py-4 text-sm text-muted-foreground">
        <span className="rounded-full bg-slate-200 p-2 text-muted-foreground">
          <Lock size={15} />
        </span>
        <p>{blockedReason}</p>
      </div>
    );
  }

  function clearFile() {
    uploadRef.current?.cancel();
    uploadRef.current = null;
    setFile(null);
    setProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  const pickFile = (picked?: File | null) => {
    if (!picked || editing) return;
    const problem = validateChatFile(picked);
    if (problem) {
      setError(problem);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setError(null);
    setProgress(0);
    setFile(picked);
    inputRef.current?.focus();
  };

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    pickFile(event.dataTransfer.files?.[0]);
  };

  const onPaste = (event: ClipboardEvent) => {
    const pasted = event.clipboardData.files?.[0];
    if (pasted) {
      event.preventDefault();
      pickFile(pasted);
    }
  };

  const handleChange = (value: string) => {
    setText(value);
    setError(null);
    if (editing) return;
    onTyping(true);
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => onTyping(false), 1500);
  };

  const submit = async (event?: FormEvent) => {
    event?.preventDefault();
    const content = text.trim();
    if ((!content && !file) || sending) return;
    setSending(true);
    setError(null);
    try {
      let attachment: ChatAttachment | undefined;
      if (file) {
        const handle = uploadChatAttachment(groupId, file, setProgress);
        uploadRef.current = handle;
        attachment = await handle.promise;
        uploadRef.current = null;
      }
      await onSubmit(content, attachment);
      setText("");
      setFile(null);
      setProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = "";
      if (typingTimer.current) clearTimeout(typingTimer.current);
      onTyping(false);
    } catch (err) {
      uploadRef.current = null;
      if (err instanceof DOMException && err.name === "AbortError") return; // user cancelled
      setError(err instanceof Error ? err.message : "Message could not be sent");
    } finally {
      setSending(false);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submit();
    }
    if (event.key === "Escape" && (editing || replyTo)) {
      if (editing) setText("");
      onCancelContext();
    }
  };

  // Never assume the sender relation is present.
  const replyName = replyTo
    ? (membersById.get(replyTo.senderId)?.user?.name ??
      replyTo.sender?.user?.name ??
      "member")
    : "";

  const contextLabel = editing
    ? "Editing message"
    : replyTo
      ? `Replying to ${replyName}`
      : null;
  const ctxMsg = editing ?? replyTo;
  const contextText = ctxMsg?.content?.trim()
    ? ctxMsg.content
    : ctxMsg?.fileName
      ? `📎 ${ctxMsg.fileName}`
      : "";

  return (
    <form
      onSubmit={submit}
      onDragOver={(e) => {
        if (!editing) {
          e.preventDefault();
          setDragging(true);
        }
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={`relative border-t border-border bg-card px-3 py-3 sm:px-4 ${dragging ? "ring-2 ring-inset ring-brand" : ""
        }`}
    >
      {dragging && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-secondary/90 text-sm font-semibold text-primary">
          Drop file to attach
        </div>
      )}

      {contextLabel && (
        <div className="mb-2 flex items-start gap-2 rounded-xl border-l-4 border-primary bg-secondary px-3 py-2">
          {editing && <Pencil size={14} className="mt-0.5 text-primary" />}
          <div className="min-w-0 flex-1 text-xs">
            <p className="font-semibold text-primary">{contextLabel}</p>
            <p className="truncate text-muted-foreground">{contextText}</p>
          </div>
          <button
            type="button"
            aria-label="Cancel"
            onClick={() => {
              if (editing) setText("");
              onCancelContext();
            }}
            className="rounded-md p-0.5 text-muted-foreground/70 hover:bg-card hover:text-muted-foreground"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {file && (
        <div className="mb-2 flex items-center gap-3 rounded-xl border border-border bg-secondary p-2">
          {previewUrl && getResourceType(file) === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
          ) : previewUrl ? (
            <video src={previewUrl} muted className="h-14 w-14 shrink-0 rounded-lg bg-black object-cover" />
          ) : (
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-card text-primary">
              <FileIcon size={22} />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
            <p className="text-xs text-muted-foreground">
              {sending ? `Uploading… ${progress}%` : formatFileSize(file.size)}
            </p>
            {sending && (
              <div
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200"
              >
                <div
                  className="h-full rounded-full bg-brand transition-[width]"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
          </div>
          <button
            type="button"
            aria-label={sending ? "Cancel upload" : "Remove attachment"}
            onClick={() => {
              clearFile();
              setSending(false);
              setError(null);
            }}
            className="rounded-md p-1 text-muted-foreground/70 hover:bg-card hover:text-muted-foreground"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="flex items-end gap-2">
        <input
          ref={fileInputRef}
          type="file"
          hidden
          accept={CHAT_FILE_ACCEPT}
          onChange={(e) => pickFile(e.target.files?.[0])}
        />
        <button
          type="button"
          aria-label="Attach file"
          title={CHAT_FILE_HINT}
          disabled={sending || Boolean(editing)}
          onClick={() => fileInputRef.current?.click()}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-secondary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Paperclip size={19} />
        </button>
        <textarea
          ref={inputRef}
          value={text}
          rows={1}
          maxLength={MAX_LENGTH}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          placeholder={file ? "Add a caption (optional)…" : "Write a message…"}
          aria-label="Message"
          className="max-h-36 min-h-[44px] flex-1 resize-none rounded-2xl border border-border bg-secondary px-4 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:bg-card focus:ring-2 focus:ring-brand/20"
        />
        <button
          type="submit"
          disabled={(!text.trim() && !file) || sending}
          aria-label={editing ? "Save edit" : "Send message"}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-muted-foreground/70"
        >
          {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 px-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </form>
  );
}
