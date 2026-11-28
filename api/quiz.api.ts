import apiClinet from "@/lib/apiCilent"
import { QuizPayload } from "@/types/quiz.types"

export function createQuiz(
  offeredCourseId: string,
  assessmentId: string,
  payload: QuizPayload
) {
  return apiClinet(
    `/quiz/offered-courses/${offeredCourseId}/assessments/${assessmentId}`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  )
}

export function getQuiz(quizId: string) {
  return apiClinet(`/quiz/${quizId}`)
}

export function updateQuiz(quizId: string, payload: Partial<QuizPayload>) {
  return apiClinet(`/quiz/${quizId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  })
}

export function publishQuiz(quizId: string) {
  return apiClinet(`/quiz/${quizId}/publish`, {
    method: "POST",
  })
}

export function closeQuiz(quizId: string) {
  return apiClinet(`/quiz/${quizId}/close`, {
    method: "POST",
  })
}
