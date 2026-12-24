// components/.../question-json.ts
import type { QuestionType } from "@/types/quiz.types"

import type { DraftQuestion } from "./question-editor"

/* ---------------------------- sample template ---------------------------- */

export const SAMPLE_JSON = JSON.stringify(
  [
    {
      questionText: "Which data structure follows the LIFO principle?",
      type: "SINGLE_CHOICE",
      marks: 1,
      displayOrder: 1,
      isRequired: true,
      options: [
        {
          optionText: "Queue",
          isCorrect: false,
          displayOrder: 1,
        },
        {
          optionText: "Stack",
          isCorrect: true,
          displayOrder: 2,
        },
        {
          optionText: "Tree",
          isCorrect: false,
          displayOrder: 3,
        },
        {
          optionText: "Graph",
          isCorrect: false,
          displayOrder: 4,
        },
      ],
    },
    {
      questionText: "Which of these are programming languages?",
      type: "MULTIPLE_CHOICE",
      marks: 2,
      displayOrder: 2,
      isRequired: true,
      options: [
        {
          optionText: "JavaScript",
          isCorrect: true,
          displayOrder: 1,
        },
        {
          optionText: "Python",
          isCorrect: true,
          displayOrder: 2,
        },
        {
          optionText: "HTML",
          isCorrect: false,
          displayOrder: 3,
        },
      ],
    },
  ],
  null,
  2
)

/* ------------------------------- parsing -------------------------------- */

export type ParseStatus = "empty" | "syntax" | "invalid" | "valid"

export interface ParseResult {
  status: ParseStatus
  questions: DraftQuestion[]
  errors: string[]
}

const rid = () => Math.random().toString(36).slice(2, 10)

// Accept JSON pasted inside a ```json code fence
export function stripFences(raw: string) {
  return raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim()
}

function syntaxMessage(text: string, err: unknown) {
  const msg = err instanceof Error ? err.message : "Invalid JSON"
  const m = msg.match(/position (\d+)/)

  if (m) {
    const pos = Number(m[1])
    const before = text.slice(0, pos)
    const line = before.split("\n").length
    const col = pos - before.lastIndexOf("\n")
    return `Invalid JSON at line ${line}, column ${col}. ${msg}`
  }

  return `Invalid JSON. ${msg}`
}

export function parseQuestionJson(raw: string): ParseResult {
  const text = stripFences(raw)
  if (!text) return { status: "empty", questions: [], errors: [] }

  let data: unknown
  try {
    data = JSON.parse(text)
  } catch (e) {
    return { status: "syntax", questions: [], errors: [syntaxMessage(text, e)] }
  }

  if (!Array.isArray(data)) {
    return {
      status: "invalid",
      questions: [],
      errors: [
        "The JSON must be an array of questions, like [ { ... }, { ... } ].",
      ],
    }
  }
  if (data.length === 0) {
    return {
      status: "invalid",
      questions: [],
      errors: ["The array is empty. Add at least one question."],
    }
  }

  const errors: string[] = []
  const questions: DraftQuestion[] = []

  data.forEach((item, i) => {
    const label = `Question ${i + 1}`
    const fail = (message: string) => errors.push(`${label}: ${message}`)
    let ok = true
    const bad = (message: string) => {
      ok = false
      fail(message)
    }

    if (typeof item !== "object" || item === null || Array.isArray(item)) {
      return fail("must be an object")
    }
    const o = item as Record<string, unknown>

    // question
    // old names (question, text, is_correct, is_required) are still accepted
    const rawText = o.questionText ?? o.question
    const questionText = typeof rawText === "string" ? rawText.trim() : ""
    if (!questionText) bad('"questionText" is required')

    // marks (optional, default 1)
    let marks = 1
    if (o.marks !== undefined) {
      const m =
        typeof o.marks === "number"
          ? o.marks
          : typeof o.marks === "string" && o.marks.trim()
            ? Number(o.marks)
            : NaN
      if (!Number.isFinite(m) || m <= 0) {
        bad('"marks" must be a number greater than 0')
      } else {
        marks = m
      }
    }

    // type (optional, inferred from the correct options when missing)
    let type: QuestionType | undefined
    if (o.type !== undefined) {
      if (o.type === "SINGLE_CHOICE" || o.type === "MULTIPLE_CHOICE") {
        type = o.type
      } else {
        bad('"type" must be "SINGLE_CHOICE" or "MULTIPLE_CHOICE"')
      }
    }

    // isRequired (optional, default true)
    let isRequired = true
    const rawRequired = o.isRequired ?? o.is_required
    if (rawRequired !== undefined) {
      if (typeof rawRequired === "boolean") isRequired = rawRequired
      else bad('"isRequired" must be true or false')
    }

    // options
    if (!Array.isArray(o.options) || o.options.length < 2) {
      bad('"options" must be an array with at least 2 options')
      return
    }

    const options: { text: string; isCorrect: boolean }[] = []
    o.options.forEach((op: unknown, j: number) => {
      const on = `option ${j + 1}`

      if (typeof op !== "object" || op === null || Array.isArray(op)) {
        bad(`${on} must be an object`)
        return
      }
      const r = op as Record<string, unknown>

      const rawOption = r.optionText ?? r.text
      const optionText = typeof rawOption === "string" ? rawOption.trim() : ""
      if (!optionText) bad(`${on}: "optionText" is required`)
      const isCorrect = r.isCorrect ?? r.is_correct
      if (typeof isCorrect !== "boolean")
        bad(`${on}: "isCorrect" must be true or false`)

      options.push({ text: optionText, isCorrect: isCorrect === true })
    })

    if (!ok) return

    // correct-answer rules (same as the builder and the backend)
    const correct = options.filter((x) => x.isCorrect).length
    const finalType: QuestionType =
      type ?? (correct > 1 ? "MULTIPLE_CHOICE" : "SINGLE_CHOICE")

    if (correct === 0) {
      return fail('no correct answer is marked ("isCorrect": true)')
    }
    if (finalType === "SINGLE_CHOICE" && correct !== 1) {
      return fail(
        `type is SINGLE_CHOICE but ${correct} options are marked correct`
      )
    }

    questions.push({
      key: rid(),
      questionText,
      type: finalType,
      marks: String(marks),
      isRequired,
      options: options.map((x) => ({
        key: rid(),
        optionText: x.text,
        isCorrect: x.isCorrect,
      })),
    })
  })

  if (errors.length) return { status: "invalid", questions: [], errors }

  return { status: "valid", questions, errors: [] }
}
