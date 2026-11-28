// "use client";

// import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
// import { Lock, Pencil, Send, X } from "lucide-react";
// import type { ChatMember, ChatMessage } from "@/types/chat.types";

// interface MessageComposerProps {
//   canSend: boolean;
//   blockedReason: string;
//   replyTo: ChatMessage | null;
//   editing: ChatMessage | null;
//   membersById: Map<string, ChatMember>;
//   onCancelContext: () => void;
//   onSubmit: (content: string) => Promise<void>;
//   onTyping: (isTyping: boolean) => void;
// }

// const MAX_LENGTH = 5000;

// export function MessageComposer({
//   canSend,
//   blockedReason,
//   replyTo,
//   editing,
//   membersById,
//   onCancelContext,
//   onSubmit,
//   onTyping,
// }: MessageComposerProps) {
//   const [text, setText] = useState("");
//   const [sending, setSending] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const inputRef = useRef<HTMLTextAreaElement>(null);
//   const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

//   // Entering edit mode prefills the text; reply mode just focuses.
//   useEffect(() => {
//     if (editing) setText(editing.content ?? "");
//     if (editing || replyTo) inputRef.current?.focus();
//   }, [editing, replyTo]);

//   // Auto-grow up to ~6 lines.
//   useEffect(() => {
//     const el = inputRef.current;
//     if (!el) return;
//     el.style.height = "auto";
//     el.style.height = `${Math.min(el.scrollHeight, 144)}px`;
//   }, [text]);

//   useEffect(
//     () => () => {
//       if (typingTimer.current) clearTimeout(typingTimer.current);
//     },
//     [],
//   );

//   /* Restricted state: input replaced by an explanation. */
//   if (!canSend) {
//     return (
//       <div className="flex items-center gap-3 border-t border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-500">
//         <span className="rounded-full bg-slate-200 p-2 text-slate-500">
//           <Lock size={15} />
//         </span>
//         <p>{blockedReason}</p>
//       </div>
//     );
//   }

//   const handleChange = (value: string) => {
//     setText(value);
//     setError(null);
//     if (editing) return;
//     onTyping(true);
//     if (typingTimer.current) clearTimeout(typingTimer.current);
//     typingTimer.current = setTimeout(() => onTyping(false), 1500);
//   };

//   const submit = async (event?: FormEvent) => {
//     event?.preventDefault();
//     const content = text.trim();
//     if (!content || sending) return;
//     setSending(true);
//     setError(null);
//     try {
//       await onSubmit(content);
//       setText("");
//       if (typingTimer.current) clearTimeout(typingTimer.current);
//       onTyping(false);
//     } catch (err) {
//       setError(err instanceof Error ? err.message : "Message could not be sent");
//     } finally {
//       setSending(false);
//     }
//   };

//   const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
//     if (event.key === "Enter" && !event.shiftKey) {
//       event.preventDefault();
//       void submit();
//     }
//     if (event.key === "Escape" && (editing || replyTo)) {
//       if (editing) setText("");
//       onCancelContext();
//     }
//   };

//   // Never assume the sender relation is present.
//   const replyName = replyTo
//     ? (membersById.get(replyTo.senderId)?.user?.name ??
//       replyTo.sender?.user?.name ??
//       "member")
//     : "";

//   const contextLabel = editing
//     ? "Editing message"
//     : replyTo
//       ? `Replying to ${replyName}`
//       : null;
//   const contextText = (editing ?? replyTo)?.content ?? "";

//   return (
//     <form onSubmit={submit} className="border-t border-slate-200 bg-white px-3 py-3 sm:px-4">
//       {contextLabel && (
//         <div className="mb-2 flex items-start gap-2 rounded-xl border-l-4 border-[#00AEEF] bg-[#F2F9FC] px-3 py-2">
//           {editing && <Pencil size={14} className="mt-0.5 text-[#007FAE]" />}
//           <div className="min-w-0 flex-1 text-xs">
//             <p className="font-semibold text-[#007FAE]">{contextLabel}</p>
//             <p className="truncate text-slate-500">{contextText}</p>
//           </div>
//           <button
//             type="button"
//             aria-label="Cancel"
//             onClick={() => {
//               if (editing) setText("");
//               onCancelContext();
//             }}
//             className="rounded-md p-0.5 text-slate-400 hover:bg-white hover:text-slate-600"
//           >
//             <X size={16} />
//           </button>
//         </div>
//       )}

//       <div className="flex items-end gap-2">
//         <textarea
//           ref={inputRef}
//           value={text}
//           rows={1}
//           maxLength={MAX_LENGTH}
//           onChange={(e) => handleChange(e.target.value)}
//           onKeyDown={onKeyDown}
//           placeholder="Write a message…"
//           aria-label="Message"
//           className="max-h-36 min-h-[44px] flex-1 resize-none rounded-2xl border border-slate-200 bg-[#F7FBFD] px-4 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#00AEEF] focus:bg-white focus:ring-2 focus:ring-[#00AEEF]/20"
//         />
//         <button
//           type="submit"
//           disabled={!text.trim() || sending}
//           aria-label={editing ? "Save edit" : "Send message"}
//           className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#007FAE] text-white transition hover:bg-[#006a93] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
//         >
//           <Send size={18} />
//         </button>
//       </div>
//       {error && (
//         <p role="alert" className="mt-2 px-1 text-xs text-red-600">
//           {error}
//         </p>
//       )}
//     </form>
//   );
// }


"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  Lock,
  Pencil,
  Send,
  X,
  Paperclip,
  FileText,
} from "lucide-react";
import type { ChatMember, ChatMessage } from "@/types/chat.types";

interface MessageComposerProps {
  canSend: boolean;
  blockedReason: string;
  replyTo: ChatMessage | null;
  editing: ChatMessage | null;
  membersById: Map<string, ChatMember>;
  onCancelContext: () => void;
  onSubmit: (content: string, file?: File | null) => Promise<void>;
  onTyping: (isTyping: boolean) => void;
}

const MAX_LENGTH = 5000;

export function MessageComposer({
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
  const [attachment, setAttachment] = useState<File | null>(null);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (editing) setText(editing.content ?? "");
    if (editing || replyTo) inputRef.current?.focus();
  }, [editing, replyTo]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 144)}px`;
  }, [text]);

  useEffect(
    () => () => {
      if (typingTimer.current) clearTimeout(typingTimer.current);
    },
    [],
  );

  if (!canSend) {
    return (
      <div className="flex items-center gap-3 border-t border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-500">
        <span className="rounded-full bg-slate-200 p-2 text-slate-500">
          <Lock size={15} />
        </span>
        <p>{blockedReason}</p>
      </div>
    );
  }

  const handleChange = (value: string) => {
    setText(value);
    setError(null);

    if (editing) return;

    onTyping(true);

    if (typingTimer.current) clearTimeout(typingTimer.current);

    typingTimer.current = setTimeout(() => onTyping(false), 1500);
  };

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (file) {
      setAttachment(file);
      setError(null);
    }

    // Allow selecting the same file again.
    event.target.value = "";
  };

  const submit = async (event?: FormEvent) => {
    event?.preventDefault();

    const content = text.trim();

    if ((!content && !attachment) || sending) return;

    setSending(true);
    setError(null);

    try {
      await onSubmit(content, attachment);

      setText("");
      setAttachment(null);

      if (typingTimer.current) clearTimeout(typingTimer.current);
      onTyping(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Message could not be sent",
      );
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

  const contextText = (editing ?? replyTo)?.content ?? "";

  return (
    <form
      onSubmit={submit}
      className="border-t border-slate-200 bg-white px-3 py-3 sm:px-4"
    >
      {contextLabel && (
        <div className="mb-2 flex items-start gap-2 rounded-xl border-l-4 border-[#00AEEF] bg-[#F2F9FC] px-3 py-2">
          {editing && (
            <Pencil size={14} className="mt-0.5 text-[#007FAE]" />
          )}

          <div className="min-w-0 flex-1 text-xs">
            <p className="font-semibold text-[#007FAE]">
              {contextLabel}
            </p>
            <p className="truncate text-slate-500">{contextText}</p>
          </div>

          <button
            type="button"
            aria-label="Cancel"
            onClick={() => {
              if (editing) setText("");
              onCancelContext();
            }}
            className="rounded-md p-0.5 text-slate-400 hover:bg-white hover:text-slate-600"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Attachment preview */}
      {attachment && (
        <div className="mb-2 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
          <FileText size={18} className="shrink-0 text-[#007FAE]" />

          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-slate-700">
              {attachment.name}
            </p>
            <p className="text-[11px] text-slate-400">
              {(attachment.size / 1024).toFixed(1)} KB
            </p>
          </div>

          <button
            type="button"
            onClick={() => setAttachment(null)}
            aria-label="Remove attachment"
            className="rounded-md p-1 text-slate-400 hover:bg-white hover:text-red-500"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="flex items-end gap-2">
        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleFileChange}
        />

        {/* Attachment button */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={sending || !!editing}
          aria-label="Attach file"
          title="Attach file"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-[#00AEEF] hover:bg-[#F2F9FC] hover:text-[#007FAE] disabled:cursor-not-allowed disabled:opacity-40"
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
          placeholder="Write a message…"
          aria-label="Message"
          className="max-h-36 min-h-[44px] flex-1 resize-none rounded-2xl border border-slate-200 bg-[#F7FBFD] px-4 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#00AEEF] focus:bg-white focus:ring-2 focus:ring-[#00AEEF]/20"
        />

        <button
          type="submit"
          disabled={(!text.trim() && !attachment) || sending}
          aria-label={editing ? "Save edit" : "Send message"}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#007FAE] text-white transition hover:bg-[#006a93] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
        >
          <Send size={18} />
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
