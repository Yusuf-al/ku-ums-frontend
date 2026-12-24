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
    <div>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-[#123B59]">Chat Groups</h1>
        <p className="mt-1 text-sm text-slate-500">One group per course for the current term. Pick a course to open its conversation.</p>
      </div>

      {isLoading && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-100" />)}
        </div>
      )}

      {!isLoading && items.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          {emptyText}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-[#00AEEF] hover:shadow-sm"
          >
            <span className="rounded-xl bg-[#E8F7FD] p-2.5 text-[#007FAE]"><MessagesSquare size={20} /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-[#123B59]">{item.code}</span>
              <span className="block truncate text-xs text-slate-500">{item.title}</span>
            </span>
            <UnreadBadge count={unread.byCourse[item.id]} />
            <ChevronRight size={18} className="text-slate-300 transition group-hover:text-[#007FAE]" />
          </Link>
        ))}
      </div>
    </div>
  );
}
