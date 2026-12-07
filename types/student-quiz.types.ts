export interface IStudentQuizOption {
  id: string
  optionText: string
  displayOrder: number
}

export interface IStudentQuizQuestion {
  id: string
  questionText: string
  type: string
  marks: string | number
  displayOrder: number
  isRequired: boolean
  options: IStudentQuizOption[]
}

export interface IStudentQuiz {
  id: string
  title: string
  description: string | null
  instructions: string | null
  startAt: string
  endAt: string
  durationMinutes: number
  maxAttempts: number
  questions: IStudentQuizQuestion[]
}

export interface IStudentQuizResponse {
  message: string
  data: IStudentQuiz
}
