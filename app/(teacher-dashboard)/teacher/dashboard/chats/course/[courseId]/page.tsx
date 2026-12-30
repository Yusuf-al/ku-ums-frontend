"use client";

import { useParams } from "next/navigation";
import { CourseChatPage } from "@/app/(student-dashboard)/student/_components/chat_components/course-chat-page";
import { TEACHER_CHATS_ROUTE } from "@/lib/chat.teacher";

export default function TeacherCourseChatPage() {
  const { courseId } = useParams<{ courseId: string }>();

  // If the course has no chat group (or the teacher is not a member), CourseChatPage
  // shows "Chat group unavailable" with a link back instead of opening a room.
  return <div className="space-y-5">
    <CourseChatPage courseId={courseId} backHref={TEACHER_CHATS_ROUTE} />
  </div>
}
