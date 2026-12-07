// hooks/quiz-attempt.hooks.ts
import { useMutation, useQuery } from "@tanstack/react-query"

import {
  getStudentQuiz,
  resumeQuizAttempt,
  saveQuizAnswer,
  startQuizAttempt,
  submitQuizAttempt,
} from "@/api/quiz-attempt.api"
import type {
  AnswerMap,
  ResumeAttemptResponse,
  StartAttemptResponse,
} from "@/types/quiz-attempt.types"

export const studentQuizKeys = {
  all: ["student-quizzes"] as const,
  detail: (quizId: string) => [...studentQuizKeys.all, quizId] as const,
}

export const attemptKeys = {
  detail: (attemptId: string) => ["quiz-attempt", attemptId] as const,
}

export function useStudentQuiz(quizId: string) {
  return useQuery({
    queryKey: studentQuizKeys.detail(quizId),
    queryFn: () => getStudentQuiz(quizId),
    enabled: Boolean(quizId),
    retry: false,
    refetchOnWindowFocus: false,
  })
}

export function useStartQuizAttempt() {
  return useMutation({
    mutationFn: async (quizId: string) =>
      (await startQuizAttempt(quizId)) as StartAttemptResponse,
  })
}

// The attempt is loaded once. Never refetch it in the background, because the
// student's in-progress answers live in local state/localStorage.
export function useResumeQuizAttempt(attemptId?: string) {
  return useQuery({
    queryKey: attemptKeys.detail(attemptId ?? ""),
    queryFn: async () =>
      (await resumeQuizAttempt(attemptId as string)) as ResumeAttemptResponse,
    enabled: Boolean(attemptId),
    retry: false,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })
}

// Runs `worker` over `items` with at most `limit` requests in flight
async function runPool<T>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<unknown>
) {
  const errors: unknown[] = []
  let next = 0

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const item = items[next++]
        try {
          await worker(item)
        } catch (e) {
          errors.push(e)
        }
      }
    })
  )

  return errors
}

/**
 * Final submit:
 *  1. push every answer to the backend (the backend grades from ITS saved answers)
 *  2. submit the attempt
 * When the timer expired, sync errors are ignored (the server may already be
 * refusing late saves) and whatever was autosaved is graded.
 */
export function useSubmitQuizAttempt() {
  return useMutation({
    mutationFn: async ({
      attemptId,
      questionIds,
      answers,
      ignoreSyncErrors = false,
    }: {
      attemptId: string
      questionIds: string[]
      answers: AnswerMap
      ignoreSyncErrors?: boolean
    }) => {
      const errors = await runPool(questionIds, 4, (questionId) =>
        saveQuizAnswer(attemptId, questionId, answers[questionId] ?? [])
      )

      if (errors.length && !ignoreSyncErrors) throw errors[0]

      return submitQuizAttempt(attemptId)
    },
  })
}
