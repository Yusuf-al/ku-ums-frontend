// api/quiz-attempt.api.ts
import apiClinet from "@/lib/apiCilent"

export async function getStudentQuiz(quizId: string) {
  return apiClinet(`/quiz-attempt/quizzes/${quizId}`, {
    credentials: "include",
  })
}

// Idempotent on the backend: returns the active attempt if one is IN_PROGRESS
export function startQuizAttempt(quizId: string) {
  return apiClinet(`/quiz-attempt/quizzes/${quizId}/start`, {
    method: "POST",
    credentials: "include",
  })
}

export function resumeQuizAttempt(attemptId: string) {
  return apiClinet(`/quiz-attempt/attempts/${attemptId}`, {
    credentials: "include",
  })
}

export function saveQuizAnswer(
  attemptId: string,
  questionId: string,
  selectedOptionIds: string[]
) {
  return apiClinet(
    `/quiz-attempt/attempts/${attemptId}/answers/${questionId}`,
    {
      method: "PUT",
      credentials: "include",
      body: JSON.stringify({ selectedOptionIds }),
    }
  )
}

export function submitQuizAttempt(attemptId: string) {
  return apiClinet(`/quiz-attempt/attempts/${attemptId}/submit`, {
    method: "POST",
    credentials: "include",
  })
}
