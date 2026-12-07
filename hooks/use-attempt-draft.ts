// hooks/use-attempt-draft.ts
"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import type {
  AnswerMap,
  SavedAnswer,
  StudentQuestion,
} from "@/types/quiz-attempt.types"

interface DraftState {
  answers: AnswerMap
  current: number
}

const storageKey = (attemptId: string) => `quiz-attempt-draft:${attemptId}`

// Keep only option ids that really belong to the question
function cleanIds(question: StudentQuestion | undefined, ids: unknown) {
  if (!question || !Array.isArray(ids)) return []

  const valid = Array.from(
    new Set(ids.filter((x): x is string => typeof x === "string"))
  ).filter((id) => question.options.some((o) => o.id === id))

  return question.type === "SINGLE_CHOICE" ? valid.slice(0, 1) : valid
}

function init(
  attemptId: string,
  questions: StudentQuestion[],
  savedAnswers: SavedAnswer[]
): DraftState {
  // 1) a draft in localStorage wins (it is the newest thing the student did)
  try {
    const raw = window.localStorage.getItem(storageKey(attemptId))
    if (raw) {
      const parsed = JSON.parse(raw)
      const answers: AnswerMap = {}

      for (const q of questions) {
        const ids = cleanIds(q, parsed?.answers?.[q.id])
        if (ids.length) answers[q.id] = ids
      }

      const idx = Number(parsed?.current)
      return {
        answers,
        current:
          Number.isInteger(idx) && idx >= 0 && idx < questions.length ? idx : 0,
      }
    }
  } catch {
    // corrupted JSON or storage blocked: fall through to server answers
  }

  // 2) otherwise start from what the backend already saved
  const byId = new Map(questions.map((q) => [q.id, q]))
  const answers: AnswerMap = {}
  for (const s of savedAnswers) {
    const ids = cleanIds(byId.get(s.questionId), s.selectedOptionIds)
    if (ids.length) answers[s.questionId] = ids
  }

  return { answers, current: 0 }
}

export function useAttemptDraft(
  attemptId: string,
  questions: StudentQuestion[],
  savedAnswers: SavedAnswer[]
) {
  const [state, setState] = useState<DraftState>(() =>
    init(attemptId, questions, savedAnswers)
  )
  const cleared = useRef(false)

  // Persist on every change
  useEffect(() => {
    if (cleared.current) return
    try {
      window.localStorage.setItem(
        storageKey(attemptId),
        JSON.stringify({ ...state, updatedAt: Date.now() })
      )
    } catch {
      // quota exceeded / private mode: the quiz still works, just without persistence
    }
  }, [attemptId, state])

  const setAnswer = useCallback((questionId: string, optionIds: string[]) => {
    setState((s) => {
      const answers = { ...s.answers }
      if (optionIds.length) answers[questionId] = optionIds
      else delete answers[questionId]
      return { ...s, answers }
    })
  }, [])

  const setCurrent = useCallback((current: number) => {
    setState((s) => ({ ...s, current }))
  }, [])

  // Call after a successful submit
  const clear = useCallback(() => {
    cleared.current = true
    try {
      window.localStorage.removeItem(storageKey(attemptId))
    } catch {
      // ignore
    }
  }, [attemptId])

  return {
    answers: state.answers,
    current: state.current,
    setAnswer,
    setCurrent,
    clear,
  }
}
