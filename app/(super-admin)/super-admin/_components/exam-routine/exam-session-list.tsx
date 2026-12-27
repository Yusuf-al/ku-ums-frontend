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
import { Button } from "@/components/ui/button"
import { formatStatus } from "@/lib/formatStatus"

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
          <h2 className="text-base font-semibold text-foreground">
            {examType} routine
          </h2>
          <p className="text-sm text-muted-foreground">
            {items.length} session(s), {draftCount} draft. Students see only
            published sessions.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline"
            type="button"
            isDisabled={!draftCount || busy}
            onClick={() => setConfirm("discard")}
          >
            Discard drafts
          </Button>
          <Button
            type="button"
            isDisabled={!draftCount || busy}
            onClick={() => setConfirm("publish")}
          >
            Publish all drafts
          </Button>
        </div>
      </div>

      {sessions.isPending && (
        <div className="h-40 animate-pulse rounded-xl bg-muted" />
      )}

      {sessions.isError && (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
          {getApiErrorMessage(sessions.error)}
        </p>
      )}

      {sessions.isSuccess && !items.length && (
        <p className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
          No {examType} exams scheduled yet.
        </p>
      )}

      {groupByDate(items).map(([date, daySessions]) => (
        <div key={date}>
          <h3 className="mb-2 text-sm font-semibold text-foreground">
            {formatExamDate(date)}
          </h3>
          <ul className="space-y-2">
            {daySessions.map((session) => (
              <li
                key={session.id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-border bg-card p-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    {session.startTime}–{session.endTime} · Room{" "}
                    {session.room.buildingNumber}-{session.room.roomNumber}
                    <span
                      className={`ml-2 rounded-full px-2 py-0.5 text-[11px] ${session.status === "PUBLISHED" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}
                    >
                      {formatStatus(session.status)}
                    </span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {session.studentCount} of {session.room.capacity} seats
                  </p>
                  <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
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

                <div className="flex flex-wrap gap-2">
                  {session.status === "DRAFT" ? (
                    <>
                      <Button variant="outline"
                        type="button"
                        isDisabled={busy}
                        onClick={() => publish.mutate(session.id, notify)}
                      >
                        Publish
                      </Button>
                      <Button variant="outline"
                        type="button"
                        isDisabled={busy}
                        onClick={() => remove.mutate(session.id, notify)}
                      >
                        Delete
                      </Button>
                    </>
                  ) : (
                    <Button variant="outline"
                      type="button"
                      isDisabled={busy}
                      onClick={() => unpublish.mutate(session.id, notify)}
                    >
                      Unpublish
                    </Button>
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
