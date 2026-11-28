"use client";

import Link from "next/link";
import { MessagesSquare } from "lucide-react";
import { ChatRoom } from "./chat-room";
import { useChatGroupByCourse } from "@/hooks/chat.hooks";


/** Resolves the chat group for a course and renders the room (works for students and teachers). */
export function CourseChatPage({ courseId, backHref }: { courseId: string; backHref?: string }) {
  const { data: group, isPending, isError, error, refetch } = useChatGroupByCourse(courseId);

  if (isPending) {
    return <div className="h-[calc(100dvh-7rem)] min-h-[480px] animate-pulse rounded-2xl bg-slate-100" />;
  }

  if (isError || !group) {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <span className="rounded-2xl bg-[#E8F7FD] p-3 text-[#007FAE]"><MessagesSquare size={26} /></span>
        <h1 className="mt-4 text-base font-bold text-[#123B59]">Chat group unavailable</h1>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          {(error as Error | null)?.message ?? "This course does not have a chat group you can access yet."}
        </p>
        <div className="mt-5 flex gap-2">
          <button onClick={() => refetch()} className="rounded-xl bg-[#007FAE] px-4 py-2 text-sm font-semibold text-white hover:bg-[#006a93]">
            Try again
          </button>
          {backHref && (
            <Link href={backHref} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">
              All chat groups
            </Link>
          )}
        </div>
      </div>
    );
  }

  return <ChatRoom group={group} backHref={backHref} />;
}
