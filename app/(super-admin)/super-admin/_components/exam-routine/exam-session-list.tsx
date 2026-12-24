"use client"

import { useState } from "react"
import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog"
import {
  useDeleteExamSession,
  useDiscardExamDrafts,
  useExamSessions,
  usePublishExamRoutine,
  usePublishExamSession,
  useUnpublishExamSession,
} from "@/hooks/exam-schedule.hook"
import {
  formatExamDate,
  getApiErrorMessage,
  groupByDate,
} from "@/lib/exam-routine-utils"
import { ExamType } from "@/types/exam-schedule.types"
import { toast } from "sonner"
import { primaryButtonClass, secondaryButtonClass } from "./field"

export function ExamSessionList({ examType }: { examType: ExamType }) {
  const sessions = useExamSessions(examType)
  const publishAll = usePublishExamRoutine()
  const discard = useDiscardExamDrafts()
  const publish = usePublishExamSession()
  const unpublish = useUnpublishExamSession()
  const remove = useDeleteExamSession()
  const [confirm, setConfirm] = useState<"publish" | "discard" | null>(null)

  const items = sessions.data ?? []
  const draftCount = items.filter((s) => s.status === "DRAFT").length
  const busy =
    publishAll.isPending ||
    discard.isPending ||
    publish.isPending ||
    unpublish.isPending ||
    remove.isPending

  const notify = {
    onSuccess: (res: { message: string }) => {
      toast.success(res.message)
    },
    onError: (error: Error) => {
      toast.error(getApiErrorMessage(error))
    },
  }

  function handleConfirm() {
    const mutation = confirm === "publish" ? publishAll : discard
    mutation.mutate(examType, {
      ...notify,
      onSettled: () => setConfirm(null),
    })
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#123B59]">
            {examType} routine
          </h2>
          <p className="text-sm text-slate-500">
            {items.length} session(s), {draftCount} draft. Students see only
            published sessions.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={!draftCount || busy}
            onClick={() => setConfirm("discard")}
            className={secondaryButtonClass}
          >
            Discard drafts
          </button>
          <button
            type="button"
            disabled={!draftCount || busy}
            onClick={() => setConfirm("publish")}
            className={primaryButtonClass}
          >
            Publish all drafts
          </button>
        </div>
      </div>

      {sessions.isPending && (
        <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
      )}

      {sessions.isError && (
        <p className="rounded-2xl bg-red-50 p-4 text-sm text-red-600">
          {getApiErrorMessage(sessions.error)}
        </p>
      )}

      {sessions.isSuccess && !items.length && (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          No {examType} exams scheduled yet.
        </p>
      )}

      {groupByDate(items).map(([date, daySessions]) => (
        <div key={date}>
          <h3 className="mb-2 text-sm font-semibold text-slate-700">
            {formatExamDate(date)}
          </h3>
          <ul className="space-y-2">
            {daySessions.map((session) => (
              <li
                key={session.id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#123B59]">
                    {session.startTime}–{session.endTime} · Room{" "}
                    {session.room.buildingNumber}-{session.room.roomNumber}
                    <span
                      className={`ml-2 rounded-full px-2 py-0.5 text-[11px] ${session.status === "PUBLISHED" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}
                    >
                      {session.status}
                    </span>
                  </p>
                  <p className="text-xs text-slate-500">
                    {session.studentCount} of {session.room.capacity} seats
                  </p>
                  <ul className="mt-2 space-y-1 text-sm text-slate-600">
                    {session.courses.map((course) => (
                      <li key={course.offeredCourseId}>
                        <span className="font-semibold">
                          {course.discipline.code} {course.courseCode}
                        </span>{" "}
                        {course.title} ({course.studentCount})
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex gap-2">
                  {session.status === "DRAFT" ? (
                    <>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => publish.mutate(session.id, notify)}
                        className={secondaryButtonClass}
                      >
                        Publish
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => remove.mutate(session.id, notify)}
                        className={secondaryButtonClass}
                      >
                        Delete
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => unpublish.mutate(session.id, notify)}
                      className={secondaryButtonClass}
                    >
                      Unpublish
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <ConfirmSubmitDialog
        open={confirm !== null}
        onOpenChange={(open) => !open && setConfirm(null)}
        onConfirm={handleConfirm}
        title={
          confirm === "publish"
            ? `Publish ${draftCount} draft session(s)?`
            : `Discard ${draftCount} draft session(s)?`
        }
        description={
          confirm === "publish"
            ? "Enrolled students will see these exams. Every rule is checked again first."
            : "The draft sessions will be deleted. Published sessions stay."
        }
        confirmText={confirm === "publish" ? "Publish" : "Discard"}
        isLoading={publishAll.isPending || discard.isPending}
      />
    </section>
  )
}
