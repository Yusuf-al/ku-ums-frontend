"use client";

import { useParams } from "next/navigation";

import ButtonLink from "@/components/shared/ButtonLink";
import LoadingScreen from "@/components/shared/LoadingScreen";
import { useSingleOfferedCourse } from "@/hooks/courses.hook";
import { OfferedCourseDetails } from "@/types/course.types";
import OfferedCourseView from "../../../_components/offered-courses/offered-course-view";

const BACK_HREF = "/staff/dashboard/offered-courses";

// Loaded in the browser: only the browser has the login cookie that the backend asks for
export default function OfferedCoursePage() {
    const { offeredCourseId } = useParams<{ offeredCourseId: string }>();
    const { data, isPending, error } = useSingleOfferedCourse(offeredCourseId);

    const offeredCourse: OfferedCourseDetails | undefined = data?.data;

    if (isPending) {
        return <LoadingScreen inline message="Loading the offered course..." />;
    }

    if (!offeredCourse?.id) {
        return (
            <div className="flex min-h-72 flex-col items-center justify-center gap-4 text-center">
                <p className="text-sm text-muted-foreground">
                    {error?.message || "The offered course could not be loaded."}
                </p>
                <ButtonLink href={BACK_HREF}>Back to offered courses</ButtonLink>
            </div>
        );
    }

    return (
        <OfferedCourseView
            offeredCourse={offeredCourse}
            backHref={BACK_HREF}
            backLabel="Back to offered courses"
        />
    );
}
