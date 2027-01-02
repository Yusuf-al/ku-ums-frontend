import StudentAnswersView from "@/app/(teacher-dashboard)/teacher/_components/quiz/student-answers-view";

interface PageProps {
    params: Promise<{ assess_id: string; studentId: string }>;
}

export default async function StudentAnswersPage({ params }: PageProps) {
    const { assess_id, studentId } = await params;

    return <StudentAnswersView assessmentId={assess_id} studentId={studentId} />;
}
