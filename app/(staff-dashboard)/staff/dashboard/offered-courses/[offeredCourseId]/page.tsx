import { notFound } from "next/navigation";

import { getofferedCourseApi } from "@/api/course.api";
import OfferedCourseView from "../../../_components/offered-courses/offered-course-view";
import { OfferedCourseDetails } from "@/types/course.types";

interface PageProps {
    params: Promise<{
        offeredCourseId: string;
    }>;
}

export default async function OfferedCoursePage({ params }: PageProps) {
    const { offeredCourseId } = await params;

    if (!offeredCourseId) {
        notFound();
    }

    let offeredCourse: OfferedCourseDetails | undefined;

    try {
        const response = await getofferedCourseApi(offeredCourseId);

        offeredCourse = response.data;
    } catch (error) {
        console.error("Failed to load offered course:", error);
        throw error;
    }

    if (!offeredCourse?.id) {
        notFound();
    }

    return (
        <OfferedCourseView
            offeredCourse={offeredCourse}
            backHref="/staff/dashboard/offered-courses"
            backLabel="Back to offered courses"
        />
    );
}