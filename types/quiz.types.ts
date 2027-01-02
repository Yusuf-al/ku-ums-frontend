// types/quiz.types.ts
export type QuizStatus = "DRAFT" | "PUBLISHED" | "CLOSED"

export interface Quiz {
  id: string
  assessmentId: string
  offeredCourseId: string
  title: string
  description?: string | null
  instructions?: string | null
  startAt: string
  endAt: string
  durationMinutes?: number | null
  shuffleQuestions: boolean
  shuffleOptions: boolean
  status: QuizStatus
}

export interface QuizPayload {
  title: string
  description?: string | null
  instructions?: string | null
  startAt: string // ISO string
  endAt: string // ISO string
  durationMinutes?: number | null
  shuffleQuestions: boolean
  shuffleOptions: boolean
}

export type QuestionType = "SINGLE_CHOICE" | "MULTIPLE_CHOICE"

export interface QuestionOptionInput {
  optionText: string
  isCorrect: boolean
  displayOrder: number
}

export interface QuestionInput {
  questionText: string
  type: QuestionType
  marks: number
  displayOrder: number
  isRequired: boolean
  options: QuestionOptionInput[]
}

export interface QuizOption extends QuestionOptionInput {
  id: string
  questionId: string
}

export interface QuizQuestion extends Omit<QuestionInput, "options" | "marks"> {
  id: string
  quizId: string
  marks: number | string // Prisma Decimal can serialize as a string
  options: QuizOption[]
}

export interface QuizWithQuestions extends Quiz {
  questions: QuizQuestion[]
}

export interface QuizDetailsResponse {
  data: QuizWithQuestions
}

// AI extraction
export interface ExtractedQuestion {
  questionText: string
  type: QuestionType
  marks: number
  isRequired: boolean
  options: { optionText: string; isCorrect: boolean }[]
}

export interface ExtractQuestionsResponse {
  data: { questions: ExtractedQuestion[] }
}
