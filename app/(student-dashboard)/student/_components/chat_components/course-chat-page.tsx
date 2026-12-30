"use client";

import { MessagesSquare } from "lucide-react";
import { ChatRoom } from "./chat-room";
import { useChatGroupByCourse } from "@/hooks/chat.hooks";
import { Button } from "@/components/ui/button";
import ButtonLink from "@/components/shared/ButtonLink";


/** Resolves the chat group for a course and renders the room (works for students and teachers). */
export function CourseChatPage({ courseId, backHref }: { courseId: string; backHref?: string }) {
  const { data: group, isPending, isError, error, refetch } = useChatGroupByCourse(courseId);

  if (isPending) {
    return <div className="h-[calc(100dvh-7rem)] sm:h-[calc(100dvh-7.5rem)] lg:h-[calc(100dvh-8.5rem)] min-h-[480px] animate-pulse rounded-xl bg-muted" />;
  }

  if (isError || !group) {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-border bg-card p-8 text-center">
        <span className="rounded-xl bg-secondary p-3 text-primary"><MessagesSquare size={26} /></span>
        <h1 className="mt-4 text-base font-bold text-foreground">Chat group unavailable</h1>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          {(error as Error | null)?.message ?? "This course does not have a chat group you can access yet."}
        </p>
        <div className="mt-5 flex gap-2">
          <Button onClick={() => refetch()} >
            Try again
          </Button>
          {backHref && (
            <ButtonLink variant="outline" href={backHref}>
              All chat groups
            </ButtonLink>
          )}
        </div>
      </div>
    );
  }

  return <ChatRoom group={group} backHref={backHref} />;
}
