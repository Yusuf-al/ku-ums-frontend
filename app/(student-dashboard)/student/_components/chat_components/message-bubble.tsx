"use client";

import { CornerUpLeft, Pencil } from "lucide-react";

import { MemberAvatar, RoleBadge } from "./member-avatar";
import { ReadReceipt } from "./read-receipt";
import { LinkifiedText } from "./linkified-text";
import { MessageAttachment } from "./message-attachment";

import type { ChatMember, ChatMessage } from "@/types/chat.types";
import { formatTime } from "@/lib/formateDate";


interface MessageBubbleProps {
  message: ChatMessage;
  mine: boolean;
  /** First bubble of a run from the same sender: shows name + role. */
  isFirst: boolean;
  /** Last bubble of a run: shows the avatar (and "Seen by" for own messages). */
  isLast: boolean;
  membersById: Map<string, ChatMember>;
  recipientCount: number;
  canSend: boolean;
  onReply: (message: ChatMessage) => void;
  onEdit: (message: ChatMessage) => void;
  onShowSeen: (message: ChatMessage) => void;
  onJumpTo: (messageId: string) => void;
}

/** Short label for a quoted message that has no text (attachment-only). */
function quotedFallback(type?: string, fileName?: string | null) {
  if (type === "IMAGE") return "📷 Photo";
  if (type === "FILE") return fileName ? `📎 ${fileName}` : "📎 File";
  return "Original message was deleted";
}

export function MessageBubble({
  message,
  mine,
  isFirst,
  isLast,
  membersById,
  recipientCount,
  canSend,
  onReply,
  onEdit,
  onShowSeen,
  onJumpTo,
}: MessageBubbleProps) {
  // Prefer the relation returned by the API, fall back to the members list.
  const sender = message.sender ?? membersById.get(message.senderId);
  const senderUser = sender?.user;
  const senderName = senderUser?.name ?? "Former member";

  const quoted = message.replyTo;
  const quotedName = quoted
    ? (quoted.sender?.user?.name ??
      membersById.get(quoted.senderId)?.user?.name ??
      "Member")
    : "";
  const quotedText = quoted?.content?.trim()
    ? quoted.content
    : quotedFallback(quoted?.type, quoted?.fileName);

  const hasAttachment = Boolean(message.fileUrl);
  const hasText = Boolean(message.content?.trim());
  const mediaOnly = hasAttachment && !hasText;

  // Messenger-style grouping: tighten the corners that touch a neighbouring bubble.
  const shape = mine
    ? `rounded-2xl ${isFirst ? "" : "rounded-tr-md"} ${isLast ? "" : "rounded-br-md"}`
    : `rounded-2xl ${isFirst ? "" : "rounded-tl-md"} ${isLast ? "" : "rounded-bl-md"}`;

  const tone = mine
    ? "bg-primary text-white"
    : "border border-border bg-card text-foreground";

  // Reserves room on the last text line for the absolutely positioned time/ticks.
  const spacer = mine
    ? message.editedAt
      ? "w-[6.75rem]"
      : "w-[4.5rem]"
    : message.editedAt
      ? "w-[5.25rem]"
      : "w-11";

  return (
    <div
      id={`msg-${message.id}`}
      data-message-id={message.id}
      // Focusable so tapping a bubble reveals its actions on touch screens.
      tabIndex={0}
      className={`group flex items-end gap-2 outline-none ${mine ? "flex-row-reverse" : ""} ${isFirst ? "mt-3" : "mt-0.5"
        }`}
    >
      {/* Avatar column: avatar sits on the last bubble of the run */}
      <div className="w-8 shrink-0 self-end">
        {!mine &&
          isLast &&
          (senderUser ? (
            <MemberAvatar user={senderUser} className="h-8 w-8" />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-muted-foreground">
              ?
            </div>
          ))}
      </div>

      <div
        className={`flex min-w-0 max-w-[85%] flex-col sm:max-w-[72%] ${mine ? "items-end" : "items-start"
          }`}
      >
        {/* Name + role on the first bubble of a run */}
        {!mine && isFirst && (
          <div className="mb-1 flex items-center gap-1.5 px-1">
            <span className="text-xs font-semibold text-foreground">{senderName}</span>
            {sender?.role && <RoleBadge role={sender.role} />}
          </div>
        )}

        <div className={`flex items-center gap-1.5 ${mine ? "flex-row-reverse" : ""}`}>
          <div className={`min-w-0 px-3 py-2 text-sm leading-relaxed shadow-sm ${shape} ${tone}`}>
            {/* Quoted parent message */}
            {quoted && (
              <button
                type="button"
                onClick={() => onJumpTo(quoted.id)}
                aria-label={`Go to the message from ${quotedName}`}
                className={`mb-1.5 flex w-full min-w-[9rem] flex-col rounded-lg border-l-[3px] px-2.5 py-1.5 text-left text-xs transition ${mine
                  ? "border-white/80 bg-white/15 hover:bg-white/25"
                  : "border-primary bg-secondary hover:bg-secondary"
                  }`}
              >
                <span className={`font-semibold ${mine ? "text-white" : "text-primary"}`}>
                  {quotedName}
                </span>
                <span
                  className={`line-clamp-2 break-words ${mine ? "text-white/85" : "text-muted-foreground"}`}
                >
                  {quotedText}
                </span>
              </button>
            )}

            {/* Text + inline meta (time, edited, ticks) */}
            {hasAttachment && (
              <div className={hasText ? "mb-1.5" : ""}>
                <MessageAttachment message={message} mine={mine} />
              </div>
            )}

            <div className={mediaOnly ? "mt-1 flex justify-end" : "relative"}>
              {hasText && (
                <p className="whitespace-pre-wrap break-words">
                  <LinkifiedText text={message.content ?? ""} mine={mine} />
                  <span aria-hidden className={`inline-block align-bottom ${spacer}`} />
                </p>
              )}

              <span
                className={`${mediaOnly ? "" : "absolute -bottom-0.5 right-0"} flex items-center gap-1 text-[10px] leading-none ${mine ? "text-white/75" : "text-muted-foreground/70"
                  }`}
              >
                {message.editedAt && <span>edited</span>}
                <span>{formatTime(message.createdAt)}</span>
                {mine && (
                  <ReadReceipt
                    variant="icon"
                    message={message}
                    recipientCount={recipientCount}
                    onClick={() => onShowSeen(message)}
                  />
                )}
              </span>
            </div>
          </div>

          {/* Actions: hover on desktop, tap-to-reveal on small screens (no permanent clutter) */}
          <div className="hidden shrink-0 gap-0.5 group-focus-within:flex sm:flex sm:opacity-0 sm:transition sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
            {canSend && (
              <button
                type="button"
                aria-label="Reply"
                title="Reply"
                onClick={() => onReply(message)}
                className="rounded-full p-1.5 text-muted-foreground/70 transition hover:bg-card hover:text-primary hover:shadow-sm hover:ring-1 hover:ring-border"
              >
                <CornerUpLeft size={14} />
              </button>
            )}
            {mine && message.type === "TEXT" && (
              <button
                type="button"
                aria-label="Edit"
                title="Edit"
                onClick={() => onEdit(message)}
                className="rounded-full p-1.5 text-muted-foreground/70 transition hover:bg-card hover:text-primary hover:shadow-sm hover:ring-1 hover:ring-border"
              >
                <Pencil size={14} />
              </button>
            )}
          </div>
        </div>

        {/* "Seen by" under the last own bubble of a run */}
        {mine && isLast && (
          <div className="mt-1 px-1">
            <ReadReceipt
              variant="label"
              message={message}
              recipientCount={recipientCount}
              membersById={membersById}
              onClick={() => onShowSeen(message)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
