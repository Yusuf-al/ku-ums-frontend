"use client";
import { useUnreadCounts } from "@/hooks/chat-unread.hooks";
import { UnreadBadge } from "./unread-badge";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, MessagesSquare } from "lucide-react";
import type { ChatCourseItem } from "./chat-course-list";

interface ChatGroupsNavProps {
  pathname: string;
  /** Base route of the chat section, e.g. "/teacher/dashboard/chats". */
  chatsRoute: string;
  items: ChatCourseItem[];
  isLoading: boolean;
  onNavigate: () => void;
  emptyText?: string;
}

/**
 * Collapsible "Chat Groups" sidebar entry with one link per course.
 * Same look and behaviour as the student sidebar's inline version, but generic,
 * so the student and teacher sidebars can share it.
 */
export function ChatGroupsNav({
  pathname,
  chatsRoute,
  items,
  isLoading,
  onNavigate,
  emptyText = "No chat groups yet.",
}: ChatGroupsNavProps) {
  const sectionActive = pathname === chatsRoute || pathname.startsWith(`${chatsRoute}/`);
  // Starts open when the user lands on a chat page; afterwards the user controls it.
  const [open, setOpen] = useState(sectionActive);
  const unread = useUnreadCounts();

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${sectionActive
          ? "bg-secondary font-semibold text-primary"
          : "text-muted-foreground hover:bg-muted/50 hover:text-primary"
          }`}
      >
        <MessagesSquare size={19} />
        <span className="flex-1 text-left">Chat Groups</span>
        {!open && <UnreadBadge count={unread.total} />}
        <ChevronDown size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="ml-5 mt-1 space-y-0.5 border-l border-border pl-3">
          {isLoading &&
            [0, 1, 2].map((i) => (
              <div key={i} className="h-8 animate-pulse rounded-lg bg-muted" />
            ))}

          {!isLoading && items.length === 0 && (
            <p className="px-2 py-2 text-xs text-muted-foreground/70">{emptyText}</p>
          )}

          {items.map((item) => {
            const active = pathname === item.href;

            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                title={item.title}
                className={`flex items-center gap-2 rounded-lg px-2 py-2 text-xs transition ${active
                  ? "bg-secondary font-semibold text-primary"
                  : "text-muted-foreground hover:bg-muted/50 hover:text-primary"
                  }`}
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{item.code}</span>
                  <span className="block truncate text-[11px] font-normal text-muted-foreground">
                    {item.title}
                  </span>
                </span>
                <UnreadBadge count={unread.byCourse[item.id]} />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
