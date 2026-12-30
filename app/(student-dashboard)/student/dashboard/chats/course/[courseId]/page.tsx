"use client";

import { CourseChatPage } from "@/app/(student-dashboard)/student/_components/chat_components/course-chat-page";
import { useParams } from "next/navigation";


export default function StudentCourseChatPage() {
    const { courseId } = useParams<{ courseId: string }>();
    return <div className="space-y-5">

        <CourseChatPage courseId={courseId} backHref="/student/dashboard/chats" />
    </div>
}
