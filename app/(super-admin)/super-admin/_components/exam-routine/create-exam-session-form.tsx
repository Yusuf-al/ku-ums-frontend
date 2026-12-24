"use client";

import { useCreateExamSchedule, useExamRooms, useOfferedCourseOptions } from "@/hooks/exam-schedule.hook";
import { getApiErrorMessage } from "@/lib/exam-routine-utils";
import { ExamType, ICreateExamSchedule, IExamSession } from "@/types/exam-schedule.types";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";


interface Props { onCreated: (session: IExamSession) => void; }
const EXAM_TYPES: ExamType[] = ["MIDTERM", "FINAL", "QUIZ", "LAB", "VIVA", "IMPROVEMENT", "RETAKE", "OTHER"];

export function CreateExamSessionForm({ onCreated }: Props) {
  const { data: courses = [], isLoading: coursesLoading, error: coursesError } = useOfferedCourseOptions();
  const { data: rooms = [], isLoading: roomsLoading, error: roomsError } = useExamRooms();
  const createMutation = useCreateExamSchedule();
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  const [roomId, setRoomId] = useState("");
  const [examDate, setExamDate] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("12:00");
  const [examType, setExamType] = useState<ExamType>("FINAL");
  const [title, setTitle] = useState("");
  const [localError, setLocalError] = useState("");

  const selected = useMemo(() => courses.filter(c => selectedCourses.includes(c.id)), [courses, selectedCourses]);
  const disciplineCount = new Set(selected.map(c => c.discipline.id ?? c.discipline.code)).size;
  const selectedRoom = rooms.find(room => room.id === roomId);

  const toggleCourse = (id: string) => setSelectedCourses(current => current.includes(id) ? current.filter(x => x !== id) : [...current, id]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLocalError("");
    if (!selectedCourses.length) return setLocalError("Select at least one offered course.");
    if (disciplineCount > 3) return setLocalError("A shared exam session can include courses from a maximum of 3 disciplines.");
    if (!examDate || !roomId) return setLocalError("Select an exam date and room.");
    if (startTime >= endTime) return setLocalError("Start time must be earlier than end time.");
    const payload: ICreateExamSchedule = {
      ...(title.trim() ? { title: title.trim() } : {}), roomId, examDate,
      startTime: new Date(`${examDate}T${startTime}:00`).toISOString(),
      endTime: new Date(`${examDate}T${endTime}:00`).toISOString(),
      offeredCourseIds: selectedCourses, examType,
    };
    try { const session = await createMutation.mutateAsync(payload); onCreated(session); }
    catch (error) { setLocalError(getApiErrorMessage(error)); }
  }

  return <form onSubmit={handleSubmit} className="space-y-6">
    <div className="grid gap-4 md:grid-cols-2">
      <Field label="Exam title (optional)"><input value={title} onChange={e => setTitle(e.target.value)} maxLength={150} placeholder="e.g. Final Examination – Spring 2026" className={inputClass} /></Field>
      <Field label="Exam type"><select value={examType} onChange={e => setExamType(e.target.value as ExamType)} className={inputClass}>{EXAM_TYPES.map(type => <option key={type}>{type}</option>)}</select></Field>
      <Field label="Exam date"><input type="date" value={examDate} onChange={e => setExamDate(e.target.value)} className={inputClass} /></Field>
      <Field label="Room"><select value={roomId} onChange={e => setRoomId(e.target.value)} className={inputClass}><option value="">Select an active room</option>{rooms.filter(r => r.isActive).map(room => <option key={room.id} value={room.id}>{room.buildingNumber} · {room.roomNumber} ({room.capacity} seats)</option>)}</select>{selectedRoom && <span className="mt-1 block text-xs text-slate-500">Capacity: {selectedRoom.capacity} students</span>}</Field>
      <Field label="Start time"><input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className={inputClass} /></Field>
      <Field label="End time"><input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className={inputClass} /></Field>
    </div>
    <div>
      <div className="mb-2 flex items-center justify-between"><label className="text-sm font-semibold text-slate-800">Offered courses</label><span className="text-xs text-slate-500">{selectedCourses.length} selected · up to 3 disciplines</span></div>
      <div className="max-h-64 space-y-2 overflow-y-auto rounded-xl border border-slate-200 p-3">
        {coursesLoading ? <p className="p-3 text-sm text-slate-500">Loading offered courses…</p> : courses.length ? courses.map(course => <label key={course.id} className="flex cursor-pointer items-start gap-3 rounded-lg p-3 hover:bg-slate-50"><input type="checkbox" checked={selectedCourses.includes(course.id)} onChange={() => toggleCourse(course.id)} className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600" /><span className="min-w-0"><span className="block text-sm font-semibold text-slate-800">{course.course.courseCode} · {course.course.title}</span><span className="block text-xs text-slate-500">{course.discipline.name} ({course.discipline.code}){course.term?.name ? ` · ${course.term.name}` : ""}</span></span></label>) : <p className="p-3 text-sm text-slate-500">No offered courses found.</p>}
      </div>
      {disciplineCount > 1 && <p className="mt-2 text-xs text-indigo-700">Shared-room session: {disciplineCount} disciplines selected.</p>}
    </div>
    {(coursesError || roomsError) && <ErrorText>{getApiErrorMessage(coursesError ?? roomsError)}</ErrorText>}
    {localError && <ErrorText>{localError}</ErrorText>}
    {createMutation.isPending && <p className="text-xs text-slate-500">The server is validating calendar eligibility, room capacity, room overlap, duplicate course scheduling and student clashes.</p>}
    <div className="flex justify-end"><button type="submit" disabled={createMutation.isPending || coursesLoading || roomsLoading || !courses.length || !rooms.length} className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">{createMutation.isPending ? "Creating draft…" : "Create draft & review"}</button></div>
  </form>;
}

const inputClass = "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";
function Field({ label, children }: { label: string; children: ReactNode }) { return <div><label className="text-sm font-semibold text-slate-700">{label}</label>{children}</div>; }
function ErrorText({ children }: { children: ReactNode }) { return <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{children}</div>; }
