

import QuizQuestionsView from "@/app/(teacher-dashboard)/teacher/_components/quiz/quiz-questions-view";


export default async function QuizQuestionsPage({
    params,
}: {
    params: Promise<{ quizId: string }>;
}) {
    const { quizId } = await params;
    return <QuizQuestionsView quizId={quizId} />;
}