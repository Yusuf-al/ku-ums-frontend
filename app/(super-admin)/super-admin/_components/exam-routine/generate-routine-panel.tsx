"use client"

import { useState, type FormEvent } from "react"
import { useGenerateExamRoutine } from "@/hooks/exam-schedule.hook"
import { getApiErrorMessage } from "@/lib/exam-routine-utils"
import {
  ExamType,
  IExamScheduleOptions,
  IExamShift,
} from "@/types/exam-schedule.types"
import { toast } from "sonner"
import { Field, inputClass, Panel, primaryButtonClass } from "./field"

export function GenerateRoutinePanel({
  examType,
  term,
}: {
  examType: ExamType
  term: IExamScheduleOptions["term"]
}) {
  const generate = useGenerateExamRoutine()
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [shifts, setShifts] = useState<IExamShift[]>([
    { startTime: "10:00", endTime: "13:00" },
    { startTime: "14:00", endTime: "17:00" },
  ])

  const setShift = (index: number, key: keyof IExamShift, value: string) =>
    setShifts((current) =>
      current.map((shift, i) =>
        i === index ? { ...shift, [key]: value } : shift
      )
    )

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    generate.mutate(
      {
        examType,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        shifts,
      },
      {
        onSuccess: (res) => {
          toast.success(res.message)
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
      }
    )
  }

  const result = generate.data?.data

  return (
    <Panel
      title={`Auto-generate ${examType} routine`}
      description="Schedules every current-term course that has no exam of this type yet. Results are saved as drafts for you to review."
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="First day (default: today)">
            <input
              type="date"
              min={term.startDate}
              max={term.endDate}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Last day (default: term end)">
            <input
              type="date"
              min={startDate || term.startDate}
              max={term.endDate}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        {shifts.map((shift, index) => (
          <div key={index} className="grid gap-3 sm:grid-cols-2">
            <Field label={`Shift ${index + 1} starts`}>
              <input
                type="time"
                required
                value={shift.startTime}
                onChange={(e) => setShift(index, "startTime", e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label={`Shift ${index + 1} ends`}>
              <input
                type="time"
                required
                value={shift.endTime}
                onChange={(e) => setShift(index, "endTime", e.target.value)}
                className={inputClass}
              />
            </Field>
          </div>
        ))}

        <button
          type="submit"
          disabled={generate.isPending}
          className={primaryButtonClass}
        >
          {generate.isPending ? "Generating..." : "Generate draft routine"}
        </button>
      </form>

      {result && (
        <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
          <p className="font-semibold">
            Scheduled {result.scheduledCount} course(s).{" "}
            {result.unscheduled.length} not scheduled.
          </p>
          {result.unscheduled.length > 0 && (
            <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto">
              {result.unscheduled.map((item) => (
                <li key={item.offeredCourseId}>
                  <span className="font-semibold">
                    {item.discipline} {item.courseCode}
                  </span>
                  : {item.reason}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </Panel>
  )
}
