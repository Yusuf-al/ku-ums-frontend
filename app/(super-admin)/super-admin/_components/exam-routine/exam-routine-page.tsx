"use client"

import { useState } from "react"
import { useExamScheduleOptions } from "@/hooks/exam-schedule.hook"
import { getApiErrorMessage } from "@/lib/exam-routine-utils"
import { EXAM_TYPES, ExamType } from "@/types/exam-schedule.types"
import { CreateExamForm } from "./create-exam-form"
import { ExamCalendarPanel } from "./exam-calendar-panel"
import { ExamSessionList } from "./exam-session-list"
import { inputClass } from "./field"
import { GenerateRoutinePanel } from "./generate-routine-panel"

export function ExamRoutinePage() {
  const [examType, setExamType] = useState<ExamType>("FINAL")
  const options = useExamScheduleOptions()
  const data = options.data

  return (
    <div className="space-y-6 p-4 lg:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Exam Routine</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {data
              ? `${data.term.name}: ${data.term.startDate} to ${data.term.endDate}`
              : "Schedule examinations for the current term."}
          </p>
        </div>
        <select
          aria-label="Exam type"
          value={examType}
          onChange={(e) => setExamType(e.target.value as ExamType)}
          className={`${inputClass} max-w-48`}
        >
          {EXAM_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      {options.isPending && (
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      )}

      {options.isError && (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
          {getApiErrorMessage(options.error)}
        </p>
      )}

      {data && (
        <>
          <ExamCalendarPanel term={data.term} />
          <div className="grid items-start gap-6 xl:grid-cols-2">
            {/* key: drop the previous type's result when switching */}
            <GenerateRoutinePanel
              key={examType}
              examType={examType}
              term={data.term}
            />
            <CreateExamForm examType={examType} options={data} />
          </div>
          <ExamSessionList examType={examType} />
        </>
      )}
    </div>
  )
}
