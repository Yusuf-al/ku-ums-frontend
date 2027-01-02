import QuestionSummaryView from "@/app/(teacher-dashboard)/teacher/_components/quiz/question-summary-view";

interface PageProps {
    params: Promise<{ assess_id: string }>;
}

export default async function QuestionSummaryPage({ params }: PageProps) {
    const { assess_id } = await params;

    return <QuestionSummaryView assessmentId={assess_id} />;
}
