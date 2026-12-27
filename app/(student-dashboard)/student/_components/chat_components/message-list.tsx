"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { ArrowDown, Loader2 } from "lucide-react";

import { MessageBubble } from "./message-bubble";

import type { ChatMember, ChatMessage } from "@/types/chat.types";
import { dayKey, formatDay } from "@/lib/formateDate";


interface MessageListProps {
  messages: ChatMessage[];
  membersById: Map<string, ChatMember>;
  myMemberId: string;
  recipientCount: number;
  canSend: boolean;
  isLoading: boolean;
  hasOlder: boolean;
  isFetchingOlder: boolean;
  typingNames: string[];

  onLoadOlder: () => void;
  onMarkRead: (ids: string[]) => void;
  onReply: (message: ChatMessage) => void;
  onEdit: (message: ChatMessage) => void;
  onShowSeen: (message: ChatMessage) => void;
}

const NEAR_BOTTOM_PX = 120;
const READ_THRESHOLD = 0.6;
const READ_DELAY = 400;
const GROUP_GAP_MS = 5 * 60_000;

/** True when `next` visually continues the run that `current` belongs to. */
function continuesRun(current: ChatMessage, next: ChatMessage) {
  return (
    current.senderId === next.senderId &&
    dayKey(current.createdAt) === dayKey(next.createdAt) &&
    new Date(next.createdAt).getTime() - new Date(current.createdAt).getTime() <=
    GROUP_GAP_MS
  );
}

export function MessageList({
  messages,
  membersById,
  myMemberId,
  recipientCount,
  canSend,
  isLoading,
  hasOlder,
  isFetchingOlder,
  typingNames,
  onLoadOlder,
  onMarkRead,
  onReply,
  onEdit,
  onShowSeen,
}: MessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const nearBottom = useRef(true);
  const prevScrollHeight = useRef<number | null>(null);
  const lastId = useRef<string | null>(null);
  const loadOlderLock = useRef(false);

  const [showJump, setShowJump] = useState(false);

  // --------------------------------------------------
  // De-duplicate, drop malformed entries, sort oldest -> newest
  // --------------------------------------------------

  const uniqueMessages = useMemo(() => {
    const map = new Map<string, ChatMessage>();

    for (const message of messages) {
      if (message?.id && message.createdAt) {
        map.set(message.id, message);
      }
    }

    return Array.from(map.values()).sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    );
  }, [messages]);

  // --------------------------------------------------
  // Scroll helpers
  // --------------------------------------------------

  const scrollToBottom = useCallback((smooth = false) => {
    const element = scrollRef.current;
    if (!element) return;

    element.scrollTo({
      top: element.scrollHeight,
      behavior: smooth ? "smooth" : "auto",
    });
  }, []);

  const handleScroll = useCallback(() => {
    const element = scrollRef.current;
    if (!element) return;

    const distanceFromBottom =
      element.scrollHeight - element.scrollTop - element.clientHeight;

    nearBottom.current = distanceFromBottom < NEAR_BOTTOM_PX;
    setShowJump(!nearBottom.current);

    if (
      element.scrollTop < 80 &&
      hasOlder &&
      !isFetchingOlder &&
      !loadOlderLock.current
    ) {
      loadOlderLock.current = true;
      prevScrollHeight.current = element.scrollHeight;
      onLoadOlder();
    }
  }, [hasOlder, isFetchingOlder, onLoadOlder]);

  // --------------------------------------------------
  // Maintain scroll position
  // --------------------------------------------------

  useLayoutEffect(() => {
    const element = scrollRef.current;
    if (!element || uniqueMessages.length === 0) return;

    // Older messages were prepended: keep the reader where they were.
    if (prevScrollHeight.current !== null) {
      element.scrollTop += element.scrollHeight - prevScrollHeight.current;
      prevScrollHeight.current = null;
      loadOlderLock.current = false;
      return;
    }

    const newest = uniqueMessages[uniqueMessages.length - 1];
    const firstLoad = lastId.current === null;
    const isNewTail = newest.id !== lastId.current;

    lastId.current = newest.id;

    if (firstLoad) {
      scrollToBottom();
      return;
    }

    if (isNewTail && (nearBottom.current || newest.senderId === myMemberId)) {
      scrollToBottom(true);
    }
  }, [uniqueMessages, myMemberId, scrollToBottom]);

  useEffect(() => {
    if (!isFetchingOlder) {
      loadOlderLock.current = false;
    }
  }, [isFetchingOlder]);

  // The typing indicator adds height below the last message. If the reader is at
  // (or near) the bottom, scroll it into view; a reader scrolled up in the history
  // is left where they are.
  const someoneIsTyping = typingNames.length > 0;

  useLayoutEffect(() => {
    if (someoneIsTyping && nearBottom.current) {
      scrollToBottom();
    }
  }, [someoneIsTyping, scrollToBottom]);

  // --------------------------------------------------
  // Read tracking
  // --------------------------------------------------

  const pending = useRef(new Set<string>());
  const requested = useRef(new Set<string>());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const observer = useRef<IntersectionObserver | null>(null);

  const flush = useCallback(() => {
    if (document.visibilityState !== "visible" || pending.current.size === 0) {
      return;
    }

    const ids = [...pending.current];
    pending.current.clear();
    onMarkRead(ids);
  }, [onMarkRead]);

  const schedule = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, READ_DELAY);
  }, [flush]);

  const getObserver = useCallback(() => {
    if (!observer.current) {
      observer.current = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;

            const id = (entry.target as HTMLElement).dataset.messageId;
            if (!id || requested.current.has(id)) continue;

            requested.current.add(id);
            pending.current.add(id);
            observer.current?.unobserve(entry.target);
          }

          schedule();
        },
        { threshold: READ_THRESHOLD },
      );
    }

    return observer.current;
  }, [schedule]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") flush();
    };

    document.addEventListener("visibilitychange", onVisible);

    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      observer.current?.disconnect();
      observer.current = null;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [flush]);

  // Observe incoming messages that I have not read yet.
  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;

    const byId = new Map(uniqueMessages.map((message) => [message.id, message]));

    element
      .querySelectorAll<HTMLElement>("[data-message-id]")
      .forEach((messageElement) => {
        const id = messageElement.dataset.messageId;
        if (!id || requested.current.has(id)) return;

        const message = byId.get(id);
        if (!message || message.senderId === myMemberId) return;

        const alreadyRead = (message.readReceipts ?? []).some(
          (receipt) => receipt.memberId === myMemberId,
        );

        if (!alreadyRead) getObserver().observe(messageElement);
      });
  }, [uniqueMessages, myMemberId, getObserver]);

  // --------------------------------------------------
  // Jump to replied message
  // --------------------------------------------------

  const jumpTo = useCallback((id: string) => {
    const element = document.getElementById(`msg-${id}`);
    if (!element) return;

    element.scrollIntoView({ behavior: "smooth", block: "center" });
    element.classList.add("rounded-xl", "bg-secondary");

    setTimeout(() => {
      element.classList.remove("rounded-xl", "bg-secondary");
    }, 1200);
  }, []);

  // --------------------------------------------------
  // Group by day and by sender run
  // --------------------------------------------------

  const rows = useMemo(
    () =>
      uniqueMessages.map((message, index) => {
        const prev = uniqueMessages[index - 1];
        const next = uniqueMessages[index + 1];

        return {
          message,
          newDay: !prev || dayKey(prev.createdAt) !== dayKey(message.createdAt),
          isFirst: !prev || !continuesRun(prev, message),
          isLast: !next || !continuesRun(message, next),
        };
      }),
    [uniqueMessages],
  );

  const typingLabel = useMemo(() => {
    if (typingNames.length === 0) return null;
    if (typingNames.length === 1) return `${typingNames[0]} is typing…`;
    if (typingNames.length === 2)
      return `${typingNames[0]} and ${typingNames[1]} are typing…`;
    return "Several people are typing…";
  }, [typingNames]);

  // --------------------------------------------------
  // Render
  // --------------------------------------------------

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="h-full overflow-y-auto bg-secondary px-3 py-4 sm:px-5"
        aria-live="polite"
        aria-label="Messages"
      >
        {isFetchingOlder && (
          <div className="flex justify-center py-2 text-muted-foreground/70">
            <Loader2 size={16} className="animate-spin" />
          </div>
        )}

        {!hasOlder && uniqueMessages.length > 0 && (
          <p className="pb-2 text-center text-[11px] text-muted-foreground/70">
            Beginning of the conversation
          </p>
        )}

        {isLoading && (
          <div className="space-y-4">
            {[0, 1, 2, 3].map((item) => (
              <div
                key={`skeleton-${item}`}
                className={`flex ${item % 2 ? "justify-end" : ""}`}
              >
                <div className="h-12 w-2/3 max-w-xs animate-pulse rounded-2xl bg-muted" />
              </div>
            ))}
          </div>
        )}

        {!isLoading && uniqueMessages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <p className="text-sm font-semibold text-foreground">No messages yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Be the first to start the conversation.
            </p>
          </div>
        )}

        {rows.map(({ message, newDay, isFirst, isLast }) => (
          <Fragment key={message.id}>
            {newDay && (
              <div className="my-4 flex justify-center first:mt-0">
                <span className="rounded-full bg-card px-3 py-1 text-[11px] font-medium text-muted-foreground shadow-sm ring-1 ring-border">
                  {formatDay(message.createdAt)}
                </span>
              </div>
            )}

            <MessageBubble
              message={message}
              mine={message.senderId === myMemberId}
              isFirst={isFirst}
              isLast={isLast}
              membersById={membersById}
              recipientCount={recipientCount}
              canSend={canSend}
              onReply={onReply}
              onEdit={onEdit}
              onShowSeen={onShowSeen}
              onJumpTo={jumpTo}
            />
          </Fragment>
        ))}

        {typingLabel && (
          <div className="mt-3 flex items-center gap-2 pl-10">
            <span className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-border bg-card px-3 py-2.5 shadow-sm">
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400"
                  style={{ animationDelay: `${dot * 150}ms` }}
                />
              ))}
            </span>
            <span className="text-xs text-muted-foreground/70">{typingLabel}</span>
          </div>
        )}
      </div>

      {showJump && (
        <button
          type="button"
          onClick={() => scrollToBottom(true)}
          aria-label="Scroll to latest message"
          className="absolute bottom-3 right-4 rounded-full bg-card p-2 text-primary shadow-md ring-1 ring-border hover:bg-secondary"
        >
          <ArrowDown size={18} />
        </button>
      )}
    </div>
  );
}