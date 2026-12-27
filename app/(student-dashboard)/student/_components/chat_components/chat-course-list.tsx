"use client";
import { useUnreadCounts } from "@/hooks/chat-unread.hooks";
import { UnreadBadge } from "./unread-badge";

import Link from "next/link";
import { ChevronRight, MessagesSquare } from "lucide-react";

export interface ChatCourseItem {
  id: string;
  code: string;
  title: string;
  href: string;
}

interface ChatCourseListProps {
  items: ChatCourseItem[];
  isLoading: boolean;
  emptyText?: string;
}

/** Landing view for "Chat Groups": one card per course for the current term. */
export function ChatCourseList({ items, isLoading, emptyText = "No courses available for chat yet." }: ChatCourseListProps) {
  const unread = useUnreadCounts();

  return (
    <div className="mx-auto w-full max-w-7xl p-4 md:p-6">
      <div className="mb-5">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Chat Groups</h1>
        <p className="mt-1 text-sm text-muted-foreground">One group per course for the current term. Pick a course to open its conversation.</p>
      </div>

      {isLoading && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />)}
        </div>
      )}

      {!isLoading && items.length === 0 && (
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
          {emptyText}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className="group flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition hover:border-primary hover:shadow-sm"
          >
            <span className="rounded-xl bg-secondary p-2.5 text-primary"><MessagesSquare size={20} /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-foreground">{item.code}</span>
              <span className="block truncate text-xs text-muted-foreground">{item.title}</span>
            </span>
            <UnreadBadge count={unread.byCourse[item.id]} />
            <ChevronRight size={18} className="text-slate-300 transition group-hover:text-primary" />
          </Link>
        ))}
      </div>
    </div>
  );
}
