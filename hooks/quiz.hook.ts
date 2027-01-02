// hooks/quiz.hook.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { courseAssessmentKey } from "@/hooks/ca.hook"
import {
  closeQuiz,
  createQuiz,
  createQuizQuestions,
  extractQuestionsFromFile,
  getQuiz,
  publishQuiz,
  updateQuiz,
  updateQuizQuestion,
} from "@/api/quiz.api"
import {
  QuestionInput,
  QuizDetailsResponse,
  QuizPayload,
} from "@/types/quiz.types"

export function useQuiz(quizId?: string) {
  return useQuery({
    queryKey: ["quiz", quizId],
    queryFn: () => getQuiz(quizId as string),
    enabled: !!quizId,
  })
}

export function useCreateQuiz(offeredCourseId: string, assessmentId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: QuizPayload) =>
      createQuiz(offeredCourseId, assessmentId, payload),
    onSuccess: () => {
      toast.success("Quiz created")
      qc.invalidateQueries({ queryKey: courseAssessmentKey(assessmentId) })
    },
    onError: (error: Error) =>
      toast.error(error.message || "Failed to create quiz"),
  })
}

export function useUpdateQuiz(quizId: string, assessmentId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: Partial<QuizPayload>) => updateQuiz(quizId, payload),
    onSuccess: () => {
      toast.success("Quiz updated")
      qc.invalidateQueries({ queryKey: ["quiz", quizId] })
      qc.invalidateQueries({ queryKey: courseAssessmentKey(assessmentId) })
    },
    onError: (error: Error) =>
      toast.error(error.message || "Failed to update quiz"),
  })
}

export function usePublishQuiz(quizId: string, assessmentId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => publishQuiz(quizId),
    onSuccess: () => {
      toast.success("Quiz published")
      qc.invalidateQueries({ queryKey: ["quiz", quizId] })
      qc.invalidateQueries({ queryKey: courseAssessmentKey(assessmentId) })
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to publish quiz")
    },
  })
}

export function useQuizWithQuestions(quizId: string) {
  return useQuery({
    queryKey: ["quiz", quizId],
    queryFn: async () => (await getQuiz(quizId)) as QuizDetailsResponse,
    enabled: !!quizId,
  })
}

export function useCloseQuiz(quizId: string, assessmentId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => closeQuiz(quizId),
    onSuccess: () => {
      toast.success("Quiz closed")
      qc.invalidateQueries({ queryKey: ["quiz", quizId] })
      qc.invalidateQueries({ queryKey: courseAssessmentKey(assessmentId) })
    },
    onError: () => toast.error("Failed to close quiz"),
  })
}

export function useCreateQuizQuestions(quizId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: QuestionInput[]) =>
      createQuizQuestions(quizId, payload),
    onSuccess: () => {
      toast.success("Questions created")
      qc.invalidateQueries({ queryKey: ["quiz", quizId] })
    },
    onError: (error: Error) =>
      toast.error(error.message || "Failed to create questions"),
  })
}

export function useUpdateQuizQuestion(quizId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      questionId,
      payload,
    }: {
      questionId: string
      payload: QuestionInput
    }) => updateQuizQuestion(quizId, questionId, payload),
    onSuccess: () => {
      toast.success("Question updated")
      qc.invalidateQueries({ queryKey: ["quiz", quizId] })
    },
    onError: (error: Error) =>
      toast.error(error.message || "Failed to update question"),
  })
}

export function useExtractQuizQuestions() {
  return useMutation({
    mutationFn: ({ file, prompt }: { file: File; prompt: string }) =>
      extractQuestionsFromFile(file, prompt),
  })
}
