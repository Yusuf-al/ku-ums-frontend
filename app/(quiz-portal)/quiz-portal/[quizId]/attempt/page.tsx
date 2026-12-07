import QuizAttemptView from "@/app/(quiz-portal)/_components/quiz-attempt-view";



interface QuizAttemptPageProps {
    params: Promise<{
        quizId: string;
    }>;
}

export default async function QuizAttemptPage({
    params,
}: QuizAttemptPageProps) {
    const { quizId } = await params;

    return <QuizAttemptView quizId={quizId} />;
}