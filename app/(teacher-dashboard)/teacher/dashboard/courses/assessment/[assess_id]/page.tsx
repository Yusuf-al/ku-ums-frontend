// Save as: app/teacher/dashboard/courses/assessment/[assess_id]/page.tsx
import AssessmentView from "@/app/(teacher-dashboard)/teacher/_components/course-assessment/assessment-view";
import { notFound } from "next/navigation";



interface PageProps {
    params: Promise<{
        assess_id: string;
    }>;
}

// Server component: only reads the route param.
// Hooks cannot run here, so fetching + forms live in the client components.
export default async function AssessmentDataPage({ params }: PageProps) {
    const { assess_id } = await params;

    if (!assess_id) {
        notFound();
    }

    return <AssessmentView assessmentId={assess_id} />;
}