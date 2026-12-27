"use client";

import { Check, CheckCheck } from "lucide-react";
import { MemberAvatar } from "./member-avatar";
import type { ChatMember, ChatMessage } from "@/types/chat.types";

interface ReadReceiptProps {
  message: ChatMessage;
  /** Active members other than the sender. */
  recipientCount: number;
  onClick: () => void;
  /**
   * "icon"  : tick shown inside the bubble footer (white/cyan on the blue bubble).
   * "label" : "Seen by 3" with tiny avatars, shown under the last bubble of a run.
   */
  variant?: "icon" | "label";
  membersById?: Map<string, ChatMember>;
}

/** Messenger-style status for the sender's own messages. */
export function ReadReceipt({
  message,
  recipientCount,
  onClick,
  variant = "label",
  membersById,
}: ReadReceiptProps) {
  const receipts = (message.readReceipts ?? []).filter(
    (receipt) => receipt.memberId !== message.senderId,
  );
  const seen = receipts.length;
  const everyone = recipientCount > 0 && seen >= recipientCount;

  const label = seen === 0 ? "Sent" : everyone ? "Seen by everyone" : `Seen by ${seen}`;

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={onClick}
        title={label}
        aria-label={`${label}. Show details`}
        className={`-mr-0.5 rounded p-0.5 transition hover:bg-white/15 ${seen > 0 ? "text-[#7FE6FF]" : "text-white/55"
          }`}
      >
        {seen === 0 ? <Check size={13} /> : <CheckCheck size={14} />}
      </button>
    );
  }

  const seers = membersById
    ? receipts
      .slice(0, 3)
      .map((receipt) => membersById.get(receipt.memberId))
      .filter((member): member is ChatMember => Boolean(member))
    : [];

  return (
    <button
      type="button"
      onClick={onClick}
      title="See who has seen this message"
      aria-label={`${label}. Show details`}
      className={`inline-flex items-center gap-1.5 rounded-full px-1.5 py-0.5 text-[11px] transition hover:bg-muted ${seen > 0 ? "font-medium text-primary" : "text-muted-foreground/70"
        }`}
    >
      {seers.length > 0 && (
        <span className="flex -space-x-1.5">
          {seers.map((member) => (
            <MemberAvatar
              key={member.id}
              user={member.user}
              className="h-4 w-4 ring-2 ring-white [&>span]:text-[7px]"
            />
          ))}
        </span>
      )}
      <span>{label}</span>
    </button>
  );
}
