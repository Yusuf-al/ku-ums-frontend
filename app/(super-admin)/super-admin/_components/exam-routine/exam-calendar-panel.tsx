"use client"

import { useState, type FormEvent } from "react"
import {
  useDeleteExamCalendarDay,
  useExamCalendar,
  useSaveExamCalendar,
} from "@/hooks/exam-schedule.hook"
import {
  formatExamDate,
  getApiErrorMessage,
  workingDatesBetween,
} from "@/lib/exam-routine-utils"
import {
  CalendarDayType,
  IExamScheduleOptions,
} from "@/types/exam-schedule.types"
import { X } from "lucide-react"
import { toast } from "sonner"
import { Field, inputClass, Panel } from "./field"
import { Button } from "@/components/ui/button"

const DAY_TYPES: Record<CalendarDayType, string> = {
  EXAM_DAY: "Exam day",
  HOLIDAY: "Holiday",
  NON_EXAM_DAY: "Non-exam day",
  BLOCKED: "Blocked",
}

export function ExamCalendarPanel({
  term,
}: {
  term: IExamScheduleOptions["term"]
}) {
  const calendar = useExamCalendar()
  const save = useSaveExamCalendar()
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [type, setType] = useState<CalendarDayType>("EXAM_DAY")

  const [title, setTitle] = useState("")
  const remove = useDeleteExamCalendarDay()

  const days = calendar.data ?? []

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const dates = workingDatesBetween(from, to || from)

    if (!dates.length) {
      toast.error("That range has no working days")
      return
    }

    save.mutate(
      dates.map((date) => ({ date, type, title: title.trim() || undefined })),
      {
        onSuccess: (res) => {
          toast.success(res.message)
          setTitle("")
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
      }
    )
  }

  function handleRemove(date: string) {
    remove.mutate(date, {
      onSuccess: () => toast.success(`${formatExamDate(date)} removed`),
      onError: (error) => toast.error(getApiErrorMessage(error)),
    })
  }

  return (
    <Panel
      title="Academic calendar"
      description="Students and teachers see the holidays and exam days in the mobile app. Exams can only be placed on exam days, and teachers cannot move a class to a holiday. Fridays and Saturdays are skipped."
    >
      <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Field label="From">
          <input
            type="date"
            required
            min={term.startDate}
            max={term.endDate}
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="To (optional)">
          <input
            type="date"
            min={from || term.startDate}
            max={term.endDate}
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Mark as">
          <select
            value={type}
            onChange={(e) => setType(e.target.value as CalendarDayType)}
            className={inputClass}
          >
            {Object.entries(DAY_TYPES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Name (optional)">
          <input
            maxLength={150}
            placeholder="e.g. Victory Day"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Button
          type="submit"
          isDisabled={save.isPending}
          className="self-end"
        >
          {save.isPending ? "Saving..." : "Save days"}
        </Button>
      </form>

      {calendar.isError && (
        <p className="mt-3 text-sm text-red-600">
          {getApiErrorMessage(calendar.error)}
        </p>
      )}

      {days.length > 0 && (
        <ul className="mt-4 flex max-h-40 flex-wrap gap-2 overflow-y-auto">
          {days.map((day) => (
            <li
              key={day.date}
              className={`flex items-center gap-1.5 rounded-lg py-1 pr-1 pl-2 text-xs ${day.type === "EXAM_DAY" ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}
            >
              <span>
                {formatExamDate(day.date)} · {DAY_TYPES[day.type]}
                {day.title ? `: ${day.title}` : ""}
              </span>
              <button
                type="button"
                aria-label={`Remove ${formatExamDate(day.date)}`}
                disabled={remove.isPending}
                onClick={() => handleRemove(day.date)}
                className="rounded p-0.5 hover:bg-black/10 disabled:opacity-50"
              >
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}
