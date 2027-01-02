
"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Images, Settings2, Users } from "lucide-react";

import { MessageList } from "./message-list";
import { MessageComposer } from "./message-composer";
import { SeenByModal } from "./seen-by-modal";
import { ChatSettingsPanel } from "./chat-settings-panel";
import { ChatMediaPanel } from "./chat-media-panel";

import type { ChatAttachment, ChatGroup, ChatMessage } from "@/types/chat.types";

import {
  canManageGroup,
  canSendMessage,
  sendBlockedReason,
} from "@/lib/chat.permission";

import { POLICY_SHORT } from "@/lib/chat.constant";
import { useChatMembers, useChatRoom } from "@/hooks/chat.hooks";
import { Button } from "@/components/ui/button";

interface ChatRoomProps {
  group: ChatGroup;
  backHref?: string;
}

export function ChatRoom({ group, backHref }: ChatRoomProps) {
  const me = group.myMembership;
  const policy = group.policy?.messagePolicy ?? "ALL_MEMBERS";

  // No access token needed here. Socket authentication uses the cookie.
  const room = useChatRoom(group.id);

  const { data: members = [] } = useChatMembers(group.id);

  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [editing, setEditing] = useState<ChatMessage | null>(null);
  const [seenForId, setSeenForId] = useState<string | null>(null);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const membersById = useMemo(
    () => new Map(members.map((member) => [member.id, member])),
    [members],
  );

  const membersByUserId = useMemo(
    () => new Map(members.map((member) => [member.userId, member])),
    [members],
  );

  const activeCount = members.filter(
    (member) => member.status === "ACTIVE",
  ).length;

  const allowed = canSendMessage(
    me.role,
    policy,
    me.canSendMessage,
  );

  const manage = canManageGroup(me.role);

  const seenMessage = useMemo(
    () => room.messages.find((message) => message.id === seenForId) ?? null,
    [room.messages, seenForId],
  );

  const typingNames = room.typingUserIds
    .filter((id) => id !== me.userId)
    .map((id) => membersByUserId.get(id)?.user.name)
    .filter((name): name is string => Boolean(name));

  const clearContext = useCallback(() => {
    setReplyTo(null);
    setEditing(null);
  }, []);

  const handleSubmit = useCallback(
    async (content: string, attachment?: ChatAttachment) => {
      // Errors are rethrown so the composer can show them and keep the draft.
      if (editing) {
        await room.edit(editing.id, content);
      } else {
        await room.send({
          content,
          attachment: attachment ?? null,
          replyToMessageId: replyTo?.id ?? null,
        });
      }

      clearContext();
    },
    [editing, replyTo, room, clearContext],
  );

  return (
    <section className="flex h-[calc(100dvh-7rem)] sm:h-[calc(100dvh-7.5rem)] lg:h-[calc(100dvh-8.5rem)] min-h-[480px] flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <header className="flex items-center gap-3 border-b border-border px-3 py-3 sm:px-5">
        {backHref && (
          <Link
            href={backHref}
            aria-label="Back to chat groups"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted lg:hidden"
          >
            <ArrowLeft size={18} />
          </Link>
        )}

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
          <Users size={19} />
        </div>

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-sm font-bold text-foreground sm:text-base">
            {group.name}
          </h1>

          <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
            <span>
              {activeCount > 0 ? `${activeCount} members` : "Course group"}
            </span>

            <span aria-hidden>·</span>

            <span>{POLICY_SHORT[policy]}</span>

            <span aria-hidden>·</span>

            <span className="inline-flex items-center gap-1">
              <span
                className={`h-1.5 w-1.5 rounded-full ${room.connected ? "bg-emerald-500" : "bg-amber-400"
                  }`}
              />

              {room.connected ? "Live" : "Connecting…"}
            </span>
          </p>
        </div>

        <Button variant="outline" size="sm"
          type="button"
          aria-label="Media and files"
          onClick={() => setMediaOpen(true)}
        >
          <Images />
          <span className="hidden sm:inline">Media and files</span>
        </Button>

        {manage && (
          <Button variant="outline" size="sm"
            type="button"
            onClick={() => setSettingsOpen(true)}
          >
            <Settings2 />
            <span className="hidden sm:inline">Group settings</span>
          </Button>
        )}
      </header>

      {room.isError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 bg-red-50 px-4 py-2 text-xs text-red-700"
        >
          <span>
            {(room.error as Error)?.message ?? "Messages could not be loaded."}
          </span>

          <button
            onClick={() => room.refetch()}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      <MessageList
        messages={room.messages}
        membersById={membersById}
        myMemberId={me.id}
        recipientCount={Math.max(activeCount - 1, 0)}
        canSend={allowed}
        isLoading={room.isLoading}
        hasOlder={room.hasOlder}
        isFetchingOlder={room.isFetchingOlder}
        typingNames={typingNames}
        onLoadOlder={() => void room.fetchOlder()}
        onMarkRead={room.markRead}
        onReply={(message) => {
          setEditing(null);
          setReplyTo(message);
        }}
        onEdit={(message) => {
          setReplyTo(null);
          setEditing(message);
        }}
        onShowSeen={(message) => setSeenForId(message.id)}
      />

      <MessageComposer
        groupId={group.id}
        canSend={allowed}
        blockedReason={sendBlockedReason(me.role, policy)}
        replyTo={replyTo}
        editing={editing}
        membersById={membersById}
        onCancelContext={clearContext}
        onSubmit={handleSubmit}
        onTyping={room.notifyTyping}
      />

      <SeenByModal
        message={seenMessage}
        members={members}
        onClose={() => setSeenForId(null)}
      />

      <ChatMediaPanel
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        group={group}
      />

      {manage && (
        <ChatSettingsPanel
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          group={group}
          members={members}
        />
      )}
    </section>
  );
}
