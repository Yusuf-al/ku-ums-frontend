"use client";

import { formatDate, formatTime } from "@/lib/formateDate";
import { IExamSession } from "@/types/exam-schedule.types";


export function getSessionCourseCount(session: IExamSession): number {
  return session.courses?.length ?? 0;
}

interface Props { session: IExamSession; onConfirm: () => void; onClose: () => void; isPublishing: boolean; }

export function ExamSessionReview({ session, onConfirm, onClose, isPublishing }: Props) {
  const uniqueDisciplines = [...new Map(session.courses.map(({ offeredCourse }) => [offeredCourse.discipline.code, offeredCourse.discipline])).values()];
  const knownStudentCount = session.courses.reduce((sum, item) => sum + (item.offeredCourse.studentCount ?? 0), 0);
  const hasStudentCounts = session.courses.every(item => typeof item.offeredCourse.studentCount === "number");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4" role="dialog" aria-modal="true" aria-labelledby="exam-review-title">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div><p className="text-xs font-semibold uppercase tracking-[.18em] text-indigo-600">Review draft</p><h2 id="exam-review-title" className="mt-1 text-xl font-bold text-slate-900">Review exam session</h2><p className="mt-1 text-sm text-slate-500">Check the room and course allocations before publishing.</p></div>
          <button onClick={onClose} className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100" aria-label="Close review">✕</button>
        </div>
        <div className="grid gap-3 p-6 sm:grid-cols-3">
          <Info label="Exam date" value={formatDate(session.examDate)} />
          <Info label="Time" value={`${formatTime(session.startTime)} – ${formatTime(session.endTime)}`} />
          <Info label="Room" value={`${session.room.buildingNumber} · ${session.room.roomNumber}`} />
          <Info label="Disciplines" value={uniqueDisciplines.map(d => d.code).join(", ")} />
          <Info label="Courses in session" value={String(getSessionCourseCount(session))} />
          <Info label="Room capacity" value={`${session.room.capacity} seats`} />
        </div>
        <div className="mx-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-semibold">Student count / clash report is not returned by the current backend.</p>
          <p className="mt-1">{hasStudentCounts ? `${knownStudentCount} enrolled students (summed course counts; may include duplicates).` : "Student count is unavailable, so capacity and zero-student-clash status cannot be independently displayed here."}</p>
        </div>
        <div className="p-6 pt-5">
          <h3 className="mb-3 text-sm font-semibold text-slate-900">Assigned courses</h3>
          <div className="overflow-hidden rounded-xl border border-slate-200">
            {session.courses.map((item, index) => <div key={item.offeredCourse.id} className={`flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${index ? "border-t border-slate-100" : ""}`}>
              <div><p className="font-semibold text-slate-800">{item.offeredCourse.course.courseCode} · {item.offeredCourse.course.title}</p><p className="text-xs text-slate-500">{item.offeredCourse.discipline.name} ({item.offeredCourse.discipline.code})</p></div>
              <span className="w-fit rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">{item.examType}</span>
            </div>)}
          </div>
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button onClick={onClose} className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Back to page</button>
            <button onClick={onConfirm} disabled={isPublishing || session.status !== "DRAFT"} className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">{isPublishing ? "Publishing…" : "Confirm & Submit"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">{label}</p><p className="mt-1 text-sm font-semibold text-slate-900">{value || "—"}</p></div>;
}
