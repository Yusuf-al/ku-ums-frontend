import { notFound } from "next/navigation";

import { getTeacherProfileApi } from "@/api/teacher.api";
import { TeacherProfile } from "@/components/shared/teacherProfile/teacher-profile.types";
import TeacherProfileView from "@/components/shared/teacherProfile/teacher-profile-view";


interface PageProps {
    params: Promise<{
        teacherId: string;
    }>;
}

export default async function TeacherProfilePage({
    params,
}: PageProps) {
    const { teacherId } = await params;

    if (!teacherId) {
        notFound();
    }

    try {
        const response = await getTeacherProfileApi(teacherId);

        const teacher = response.data as TeacherProfile;

        if (!teacher?.id) {
            notFound();
        }

        return (
            <TeacherProfileView
                teacher={teacher}
                backHref="/staff/dashboard/teachers"
                backLabel="Back to Teachers"
            />
        );
    } catch (error) {
        console.error("Failed to load Teacher profile:", error);

        throw error;
    }
}