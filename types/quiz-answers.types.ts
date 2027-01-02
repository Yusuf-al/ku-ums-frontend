import type { QuestionType, QuizStatus } from "@/types/quiz.types"

export type AnswerResult = "CORRECT" | "PARTIAL" | "WRONG" | "UNANSWERED"

export interface ReviewOption {
  id: string
  optionText: string
  isCorrect: boolean
}

export interface ReviewQuestion {
  id: string
  questionText: string
  type: QuestionType
  marks: number
  options: ReviewOption[]
}

export interface ReviewAnswer {
  questionId: string
  selectedOptionIds: string[]
  marksAwarded: number
  result: AnswerResult
}

export interface ReviewAttempt {
  id: string
  attemptNumber: number
  startedAt: string
  submittedAt: string | null
  obtainedMarks: number
  answers: ReviewAnswer[]
}

interface ReviewQuiz {
  id: string
  title: string
  status: QuizStatus
  totalMarks: number
}

// GET /quiz-attempt/quizzes/:quizId/my-answers
export interface AnswerSheetData {
  quiz: ReviewQuiz
  questions: ReviewQuestion[]
  /** Latest first */
  attempts: ReviewAttempt[]
}

// GET /course-assessment/assessment/:id/quiz-answers/:studentId
export interface StudentAnswerSheetData extends AnswerSheetData {
  student: { id: string; uid: string; name: string }
}

export interface QuestionSummary extends Omit<ReviewQuestion, "options"> {
  correct: number
  partial: number
  wrong: number
  unanswered: number
  options: (ReviewOption & { pickedBy: number })[]
}

// GET /course-assessment/assessment/:id/quiz-summary
export interface QuizSummaryData {
  quiz: ReviewQuiz
  studentCount: number
  averageMarks: number | null
  questions: QuestionSummary[]
}
