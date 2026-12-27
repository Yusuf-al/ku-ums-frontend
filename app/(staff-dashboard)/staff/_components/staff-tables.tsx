"use client";

import {
  CalendarDays,
  GraduationCap,
  Mail,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

import type { Student } from "./types";

interface StudentTableProps {
  students: Student[];
}

const statusStyles: Record<Student["status"], string> = {
  ACTIVE: "border-emerald-200 bg-emerald-50 text-emerald-700",
  INACTIVE: "border-border bg-muted text-muted-foreground",
  SUSPENDED: "border-red-200 bg-red-50 text-red-700",
};

const statusDot: Record<Student["status"], string> = {
  ACTIVE: "bg-emerald-500",
  INACTIVE: "bg-slate-400",
  SUSPENDED: "bg-red-500",
};

const avatarPalette = [
  "bg-secondary text-primary",
  "bg-emerald-100 text-emerald-800",
  "bg-violet-100 text-violet-800",
  "bg-orange-100 text-orange-800",
  "bg-secondary text-primary",
  "bg-rose-100 text-rose-800",
];

function getAvatarColor(name: string) {
  const hash = [...name].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return avatarPalette[hash % avatarPalette.length];
}

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "S"
  );
}

function formatStatus(status: string) {
  return status.charAt(0) + status.slice(1).toLowerCase();
}

// One shared grid template keeps header and rows perfectly aligned.
const GRID_COLS =
  "md:grid-cols-[minmax(240px,2fr)_140px_minmax(200px,2fr)_170px_130px]";

function StatusBadge({ status }: { status: Student["status"] }) {
  return (
    <Badge
      variant="outline"
      className={`gap-2 rounded-full px-2.5 py-1 font-medium ${statusStyles[status]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${statusDot[status]}`} />
      {formatStatus(status)}
    </Badge>
  );
}

function EmptyState() {
  return (
    <div className="flex h-56 flex-col items-center justify-center gap-2 text-center">
      <div className="rounded-full bg-muted p-4">
        <Users className="h-7 w-7 text-muted-foreground/70" />
      </div>
      <p className="font-semibold text-foreground">No students found</p>
      <p className="text-sm text-muted-foreground">
        Students will appear here when records are available.
      </p>
    </div>
  );
}

function StudentRow({ student }: { student: Student }) {
  const name = student.user?.name ?? "Unknown";
  const email = student.user?.email ?? "—";

  return (
    <div
      role="row"
      className={`group grid grid-cols-1 gap-4 px-5 py-4 transition-colors hover:bg-secondary md:items-center ${GRID_COLS}`}
    >
      {/* Student */}
      <div role="cell" className="flex min-w-0 items-center gap-3">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ring-4 ring-white ${getAvatarColor(name)}`}
        >
          {getInitials(name)}
        </div>
        <div className="min-w-0">
          <p className="truncate font-semibold text-foreground">{name}</p>
          <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
            <Mail className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{email}</span>
          </p>
        </div>
      </div>

      {/* Student ID */}
      <div role="cell" className="flex items-center justify-between md:block">
        <span className="text-xs font-semibold text-muted-foreground/70 md:hidden">
          Student ID
        </span>
        <span className="inline-flex rounded-lg border border-border bg-muted/50 px-2.5 py-1 font-mono text-xs font-semibold text-foreground">
          {student.studentId}
        </span>
      </div>

      {/* Discipline */}
      <div role="cell" className="flex items-start gap-2.5">
        <div className="mt-0.5 rounded-lg bg-violet-50 p-2 text-violet-600">
          <GraduationCap className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium leading-5 text-foreground">
            {student.discipline?.name ?? "—"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Code: {student.discipline?.code ?? "—"}
          </p>
        </div>
      </div>

      {/* Admission session */}
      <div
        role="cell"
        className="flex items-center gap-2 whitespace-nowrap text-sm text-muted-foreground"
      >
        <CalendarDays className="h-4 w-4 text-muted-foreground/70" />
        {student.admissionSession}
      </div>

      {/* Status */}
      <div role="cell">
        <StatusBadge status={student.status} />
      </div>
    </div>
  );
}

export function StudentTable({ students }: StudentTableProps) {
  return (
    <Card className="gap-0 py-0">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-secondary p-3 text-primary">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-foreground">
              Student Directory
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Student profiles and academic information
            </p>
          </div>
        </div>

        <Badge
          variant="outline"
          className="rounded-full border-primary/30 bg-secondary px-3 py-1 text-primary"
        >
          {students.length} {students.length === 1 ? "Student" : "Students"}
        </Badge>
      </div>

      {/* List */}
      <div className="overflow-x-auto">
        <div role="table" aria-label="Student directory" className="min-w-0 md:min-w-[900px]">
          {/* Column headers (desktop only) */}
          <div
            role="row"
            className={`hidden gap-4 bg-muted/50 px-5 py-3 text-xs font-semibold text-muted-foreground md:grid ${GRID_COLS}`}
          >
            <div role="columnheader">Student</div>
            <div role="columnheader">Student ID</div>
            <div role="columnheader">Discipline</div>
            <div role="columnheader">Admission Session</div>
            <div role="columnheader">Status</div>
          </div>

          <div role="rowgroup" className="divide-y divide-border">
            {students.length === 0 ? (
              <EmptyState />
            ) : (
              students.map((student) => (
                <StudentRow key={student.id} student={student} />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      {students.length > 0 && (
        <div className="border-t border-border bg-muted/50 px-5 py-3">
          <p className="text-xs text-muted-foreground">
            Showing{" "}
            <span className="font-semibold text-foreground">
              {students.length}
            </span>{" "}
            student records
          </p>
        </div>
      )}
    </Card>
  );
}