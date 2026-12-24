"use client";

import { useState } from "react";
import { CreateExamSessionForm } from "./create-exam-session-form";
import { ExamSessionReview } from "./exam-session-review";
import { usePublishExamSchedule } from "@/hooks/exam-schedule.hook";
import { IExamSession } from "@/types/exam-schedule.types";
import { getApiErrorMessage } from "@/lib/exam-routine-utils";


export function ExamRoutinePage() {
  const [reviewSession, setReviewSession] = useState<IExamSession | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const publishMutation = usePublishExamSchedule();

  async function confirmPublish() {
    if (!reviewSession) return;
    setError("");
    try {
      const published = await publishMutation.mutateAsync(reviewSession.id);
      setReviewSession(null);
      setNotice(`Exam session ${published.id} has been published successfully.`);
    } catch (err) { setError(getApiErrorMessage(err)); }
  }

  return <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-6xl">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-xs font-bold uppercase tracking-[.2em] text-indigo-600">Super Admin / Academic Management</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Exam Routine & Scheduling</h1><p className="mt-2 max-w-2xl text-sm text-slate-600">Create course examinations, allocate rooms and review draft sessions before publishing the routine.</p></div>
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900"><span className="font-bold">Auto-generation unavailable</span><p className="mt-1 max-w-xs">The uploaded backend has no routine-builder endpoint yet.</p></div>
      </div>
      {notice && <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}<button className="float-right font-bold" onClick={() => setNotice("")}>×</button></div>}
      {error && <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-start justify-between"><div><h2 className="text-lg font-bold text-slate-900">Create single / shared-course exam</h2><p className="mt-1 text-sm text-slate-500">One room and time slot can accommodate courses from up to three disciplines.</p></div><span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">Draft session</span></div>
          <CreateExamSessionForm onCreated={session => { setReviewSession(session); setNotice(""); }} />
        </section>
        <aside className="space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-lg">✦</span><h2 className="font-bold text-slate-900">Generate exam routine</h2></div><p className="mt-3 text-sm leading-6 text-slate-600">Automatically distribute active-term courses into conflict-free exam sessions.</p><button disabled className="mt-4 w-full cursor-not-allowed rounded-xl bg-slate-200 px-4 py-3 text-sm font-semibold text-slate-500" title="Add a backend routine generation endpoint first">Generate routine · Coming soon</button><p className="mt-2 text-xs text-slate-400">Requires a backend generation endpoint and a draft-batch response.</p></section>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="font-bold text-slate-900">Backend validation</h2><ul className="mt-3 space-y-3 text-sm text-slate-600">{["Date must be an approved EXAM_DAY within the term", "Room must be active and have enough seats", "Room cannot have overlapping sessions", "Selected courses cannot already have overlapping exams", "Students cannot have simultaneous examinations", "Maximum 3 disciplines per shared session"].map(item => <li key={item} className="flex gap-2"><span className="mt-0.5 text-emerald-600">✓</span><span>{item}</span></li>)}</ul></section>
          <p className="px-1 text-xs leading-5 text-slate-400">Publishing uses the backend publish endpoint. The uploaded service currently contains a TODO for revalidating constraints at publish time.</p>
        </aside>
      </div>
    </div>
    {reviewSession && <ExamSessionReview session={reviewSession} onClose={() => setReviewSession(null)} onConfirm={confirmPublish} isPublishing={publishMutation.isPending} />}
  </main>;
}
