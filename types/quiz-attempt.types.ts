// types/quiz-attempt.types.ts
import type { QuestionType } from "@/types/quiz.types"

export interface StudentOption {
  id: string
  optionText: string
  displayOrder: number
}

export interface StudentQuestion {
  id: string
  questionText: string
  type: QuestionType
  marks: number | string
  displayOrder: number
  isRequired: boolean
  options: StudentOption[]
}

export interface SavedAnswer {
  questionId: string
  selectedOptionIds: string[]
}

// GET /quiz-attempt/attempts/:attemptId
export interface ResumedAttempt {
  attemptId: string
  attemptNumber: number
  deadline: string
  questions: StudentQuestion[]
  savedAnswers: SavedAnswer[]
}

export interface ResumeAttemptResponse {
  data: ResumedAttempt
}

// POST /quiz-attempt/quizzes/:quizId/start
export interface StartAttemptResponse {
  data: { id: string; attemptNumber: number; status: string }
}

export type AnswerMap = Record<string, string[]>
