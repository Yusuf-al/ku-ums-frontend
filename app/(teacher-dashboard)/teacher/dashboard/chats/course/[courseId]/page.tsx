"use client";

import { useParams } from "next/navigation";
import { CourseChatPage } from "@/app/(student-dashboard)/student/_components/chat_components/course-chat-page";
import { TEACHER_CHATS_ROUTE } from "@/lib/chat.teacher";

export default function TeacherCourseChatPage() {
  const { courseId } = useParams<{ courseId: string }>();

  // If the course has no chat group (or the teacher is not a member), CourseChatPage
  // shows "Chat group unavailable" with a link back instead of opening a room.
  return <div className="mx-auto w-full max-w-[1800px] space-y-5 px-[clamp(0.5rem,1.5vw,1.5rem)] py-4">
    <CourseChatPage courseId={courseId} backHref={TEACHER_CHATS_ROUTE} />
  </div>
}
