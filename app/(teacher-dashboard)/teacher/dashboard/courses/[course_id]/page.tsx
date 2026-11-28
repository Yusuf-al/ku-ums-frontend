// Save as: app/.../courses/[course_id]/page.tsx
import { notFound } from "next/navigation";
import AssignedCourseView from "../../../_components/assign-courses/assigned-course-view";



interface PageProps {
    params: Promise<{
        course_id: string;
    }>;
}

// Server component: only reads the route param.
// Hooks (useForm, useQuery, ...) cannot run here, so all data fetching
// and the form live in the client components below.
export default async function AssignedCoursePage({ params }: PageProps) {
    const { course_id } = await params;

    if (!course_id) {
        notFound();
    }

    return <AssignedCourseView courseId={course_id} backHref="/teacher/dashboard/courses" />;
}