import { useQuery } from "@tanstack/react-query"

import {
  getMyAnswersApi,
  getQuizSummaryApi,
  getStudentAnswersApi,
} from "@/api/quiz-answers.api"

export function useStudentAnswers(assessmentId: string, studentId: string) {
  return useQuery({
    queryKey: ["quiz-answers", assessmentId, studentId],
    queryFn: () => getStudentAnswersApi(assessmentId, studentId),
    retry: false,
  })
}

export function useQuizSummary(assessmentId: string) {
  return useQuery({
    queryKey: ["quiz-summary", assessmentId],
    queryFn: () => getQuizSummaryApi(assessmentId),
    retry: false,
  })
}

export function useMyAnswers(quizId: string) {
  return useQuery({
    queryKey: ["my-quiz-answers", quizId],
    queryFn: () => getMyAnswersApi(quizId),
    retry: false,
  })
}
