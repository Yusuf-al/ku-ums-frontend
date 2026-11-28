"use client";


import { useStudentRegisterCourses } from "@/hooks/use-student";
import type { IRegisteredCourse } from "@/types/course.types";
import { ChatCourseList } from "../../_components/chat_components/chat-course-list";

export default function StudentChatsPage() {
    const { data, isPending } = useStudentRegisterCourses();
    const courses = Array.isArray(data?.data) ? (data.data as IRegisteredCourse[]) : [];

    return (
        <ChatCourseList
            isLoading={isPending}
            emptyText="You have no registered courses yet, so there are no chat groups."
            items={courses.map((item) => ({
                id: item.id,
                code: item.course.courseCode,
                title: item.course.title,
                href: `/student/dashboard/chats/course/${item.id}`,
            }))}
        />
    );
}
