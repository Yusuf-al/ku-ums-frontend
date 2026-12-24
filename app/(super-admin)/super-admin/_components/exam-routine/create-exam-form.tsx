"use client"

import { useState, type FormEvent } from "react"
import { useCreateExamSchedule } from "@/hooks/exam-schedule.hook"
import { getApiErrorMessage } from "@/lib/exam-routine-utils"
import { ExamType, IExamScheduleOptions } from "@/types/exam-schedule.types"
import { toast } from "sonner"
import { Field, inputClass, Panel, primaryButtonClass } from "./field"

const emptyForm = {
  offeredCourseId: "",
  roomId: "",
  examDate: "",
  startTime: "10:00",
  endTime: "13:00",
}

export function CreateExamForm({
  examType,
  options,
}: {
  examType: ExamType
  options: IExamScheduleOptions
}) {
  const create = useCreateExamSchedule()
  const [form, setForm] = useState(emptyForm)

  const set = (key: keyof typeof emptyForm, value: string) =>
    setForm((current) => ({ ...current, [key]: value }))

  const unscheduled = options.courses.filter(
    (course) => !course.scheduledExamTypes.includes(examType)
  )

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    create.mutate(
      { ...form, examType },
      // Keep date, time and room so the next shared course is quick to add
      {
        onSuccess: (res) => {
          toast.success(res.message)
          set("offeredCourseId", "")
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
      }
    )
  }

  return (
    <Panel
      title={`Add one ${examType} exam`}
      description="To seat 2–3 disciplines together, add each course with the same room, date and times."
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        <Field label="Offered course">
          <select
            required
            value={form.offeredCourseId}
            onChange={(e) => set("offeredCourseId", e.target.value)}
            className={inputClass}
          >
            <option value="">
              {unscheduled.length
                ? "Select a course"
                : "All courses are scheduled"}
            </option>
            {unscheduled.map((course) => (
              <option key={course.id} value={course.id}>
                {course.discipline.code} {course.courseCode} · {course.title} (
                {course.studentCount} students)
              </option>
            ))}
          </select>
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Room">
            <select
              required
              value={form.roomId}
              onChange={(e) => set("roomId", e.target.value)}
              className={inputClass}
            >
              <option value="">Select a room</option>
              {options.rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.buildingNumber}-{room.roomNumber} ({room.capacity}{" "}
                  seats)
                </option>
              ))}
            </select>
          </Field>
          <Field label="Date">
            <input
              type="date"
              required
              min={options.term.startDate}
              max={options.term.endDate}
              value={form.examDate}
              onChange={(e) => set("examDate", e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Starts">
            <input
              type="time"
              required
              value={form.startTime}
              onChange={(e) => set("startTime", e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Ends">
            <input
              type="time"
              required
              value={form.endTime}
              onChange={(e) => set("endTime", e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        <button
          type="submit"
          disabled={create.isPending}
          className={primaryButtonClass}
        >
          {create.isPending ? "Saving..." : "Save as draft"}
        </button>
      </form>
    </Panel>
  )
}
