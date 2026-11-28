"use client";

import { useMemo } from "react";
import { ChatModal } from "./chat-modal";
import { MemberAvatar, RoleBadge } from "./member-avatar";
import type { ChatMember, ChatMessage } from "@/types/chat.types";
import { formatDateTime } from "@/lib/formateDate";


interface SeenByModalProps {
  message: ChatMessage | null;
  members: ChatMember[];
  onClose: () => void;
}

export function SeenByModal({ message, members, onClose }: SeenByModalProps) {
  const { seen, unseen } = useMemo(() => {
    if (!message) return { seen: [], unseen: [] };

    const receipts = new Map(
      (message.readReceipts ?? []).map((r) => [r.memberId, r.seenAt]),
    );
    const others = members.filter(
      (m) => m.status === "ACTIVE" && m.id !== message.senderId,
    );

    return {
      seen: others
        .filter((m) => receipts.has(m.id))
        .map((m) => ({ member: m, seenAt: receipts.get(m.id) as string }))
        .sort((a, b) => +new Date(a.seenAt) - +new Date(b.seenAt)),
      unseen: others.filter((m) => !receipts.has(m.id)),
    };
  }, [message, members]);

  return (
    <ChatModal
      open={Boolean(message)}
      onClose={onClose}
      title="Message details"
      subtitle={message ? `Sent ${formatDateTime(message.createdAt)}` : undefined}
    >
      <section className="px-5 py-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#007FAE]">
          Seen by · {seen.length}
        </h3>
        <ul className="mt-2 divide-y divide-slate-100">
          {seen.length === 0 && (
            <li className="py-3 text-sm text-slate-400">Nobody has seen this yet.</li>
          )}
          {seen.map(({ member, seenAt }) => (
            <li key={member.id} className="flex items-center gap-3 py-2.5">
              <MemberAvatar user={member.user} className="h-9 w-9" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {member.user?.name ?? "Former member"}
                </p>
                <p className="text-xs text-slate-500">{formatDateTime(seenAt)}</p>
              </div>
              <RoleBadge role={member.role} />
            </li>
          ))}
        </ul>
      </section>

      {unseen.length > 0 && (
        <section className="border-t border-slate-100 px-5 py-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Not seen yet · {unseen.length}
          </h3>
          <ul className="mt-2 divide-y divide-slate-100">
            {unseen.map((member) => (
              <li key={member.id} className="flex items-center gap-3 py-2.5">
                <MemberAvatar user={member.user} className="h-9 w-9 opacity-60" />
                <p className="min-w-0 flex-1 truncate text-sm text-slate-600">
                  {member.user?.name ?? "Former member"}
                </p>
                <RoleBadge role={member.role} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </ChatModal>
  );
}
