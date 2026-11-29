import apiClinet from "@/lib/apiCilent"
import { QuestionInput, QuizPayload } from "@/types/quiz.types"

export function createQuiz(
  offeredCourseId: string,
  assessmentId: string,
  payload: QuizPayload
) {
  return apiClinet(`/quiz/${offeredCourseId}/assessments/${assessmentId}`, {
    method: "POST",
    credentials: "include",
    body: JSON.stringify(payload),
  })
}

export function getQuiz(quizId: string) {
  return apiClinet(`/quiz/${quizId}`)
}

export function updateQuiz(quizId: string, payload: Partial<QuizPayload>) {
  return apiClinet(`/quiz/${quizId}`, {
    method: "PATCH",
    credentials: "include",
    body: JSON.stringify(payload),
  })
}

export function publishQuiz(quizId: string) {
  return apiClinet(`/quiz/${quizId}/publish`, {
    credentials: "include",
    method: "POST",
  })
}

export function createQuizQuestions(quizId: string, payload: QuestionInput[]) {
  return apiClinet(`/quiz/${quizId}/questions`, {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export function updateQuizQuestion(
  quizId: string,
  questionId: string,
  payload: QuestionInput
) {
  return apiClinet(`/quiz/${quizId}/questions/${questionId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  })
}

export function closeQuiz(quizId: string) {
  return apiClinet(`/quiz/${quizId}/close`, {
    credentials: "include",
    method: "POST",
  })
}
