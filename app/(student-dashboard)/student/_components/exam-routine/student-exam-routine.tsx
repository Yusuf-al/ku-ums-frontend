"use client"

import { useMyExamRoutine } from "@/hooks/exam-schedule.hook"
import {
  formatExamDate,
  getApiErrorMessage,
  groupByDate,
} from "@/lib/exam-routine-utils"
import { CalendarDays, Clock, MapPin } from "lucide-react"

export function StudentExamRoutine() {
  const { data, isPending, isError, error, refetch } = useMyExamRoutine()
  const exams = data ?? []

  return (
    <div className="space-y-6 p-4 lg:p-6">
      <div>
        <h1 className="text-xl font-bold text-[#123B59]">Exam Routine</h1>
        <p className="mt-1 text-sm text-slate-500">
          Published exams for your registered courses. Times are Bangladesh
          time.
        </p>
      </div>

      {isPending && (
        <div className="h-48 animate-pulse rounded-2xl bg-slate-100" />
      )}

      {isError && (
        <div className="rounded-2xl bg-red-50 p-4 text-sm text-red-600">
          {getApiErrorMessage(error)}{" "}
          <button
            type="button"
            onClick={() => refetch()}
            className="font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {data && !exams.length && (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No exam routine has been published for your courses yet.
        </p>
      )}

      {groupByDate(exams).map(([date, items]) => (
        <section key={date}>
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
            <CalendarDays size={16} />
            {formatExamDate(date)}
          </h2>
          <ul className="space-y-2">
            {items.map((exam) => (
              <li
                key={`${exam.examSessionId}-${exam.course.courseCode}-${exam.examType}`}
                className="rounded-2xl border border-slate-200 bg-white p-4"
              >
                <p className="text-sm font-semibold text-[#123B59]">
                  {exam.course.courseCode} · {exam.course.title}
                </p>
                <p className="text-xs text-slate-500">
                  {exam.discipline.name} · {exam.examType}
                </p>
                <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">
                  <span className="flex items-center gap-1.5">
                    <Clock size={15} />
                    {exam.startTime}–{exam.endTime}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin size={15} />
                    Building {exam.room.buildingNumber}, Room{" "}
                    {exam.room.roomNumber}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
