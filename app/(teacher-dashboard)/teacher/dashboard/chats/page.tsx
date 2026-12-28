"use client";

import { ChatCourseList } from "@/app/(student-dashboard)/student/_components/chat_components/chat-course-list";
import { useTeacherChatCourses } from "@/hooks/teacher-chat.hooks";

export default function TeacherChatsPage() {
  // Only courses that already have a chat group are listed.
  const { items, isLoading } = useTeacherChatCourses();

  return (
    <ChatCourseList
      items={items}
      isLoading={isLoading}
      emptyText="None of your courses has a chat group yet. Open a course in My Courses to create one."
    />
  );
}
