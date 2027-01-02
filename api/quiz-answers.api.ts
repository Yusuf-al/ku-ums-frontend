import apiClinet from "@/lib/apiCilent"
import type {
  AnswerSheetData,
  QuizSummaryData,
  StudentAnswerSheetData,
} from "@/types/quiz-answers.types"

export function getStudentAnswersApi(assessmentId: string, studentId: string) {
  return apiClinet<{ data: StudentAnswerSheetData }>(
    `/course-assessment/assessment/${assessmentId}/quiz-answers/${studentId}`
  )
}

export function getQuizSummaryApi(assessmentId: string) {
  return apiClinet<{ data: QuizSummaryData }>(
    `/course-assessment/assessment/${assessmentId}/quiz-summary`
  )
}

export function getMyAnswersApi(quizId: string) {
  return apiClinet<{ data: AnswerSheetData }>(
    `/quiz-attempt/quizzes/${quizId}/my-answers`
  )
}
