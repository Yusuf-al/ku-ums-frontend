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
  description?: string
  instructions?: string
  startAt: string // ISO string
  endAt: string // ISO string
  durationMinutes?: number
  shuffleQuestions: boolean
  shuffleOptions: boolean
}
