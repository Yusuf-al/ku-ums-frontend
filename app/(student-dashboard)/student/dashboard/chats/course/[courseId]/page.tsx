"use client";

import { CourseChatPage } from "@/app/(student-dashboard)/student/_components/chat_components/course-chat-page";
import { useParams } from "next/navigation";


export default function StudentCourseChatPage() {
    const { courseId } = useParams<{ courseId: string }>();
    return <div className="mx-auto w-full max-w-[1800px] space-y-5 px-[clamp(0.5rem,1.5vw,1.5rem)] py-4">

        <CourseChatPage courseId={courseId} backHref="/student/dashboard/chats" />
    </div>
}
