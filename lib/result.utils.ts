import {
  ICourseResultRow,
  ICourseResultSummary,
  RESULT_FLAGS,
  WEIGHTS,
} from "@/types/result.types"

/** Unsaved input of one student; undefined = not edited */
export interface IRowEdits {
  finalExam?: string
  attendance?: string
}

const getMarkError = (value: string, max: number) => {
  const marks = Number(value)

  if (!value.trim() || !Number.isFinite(marks)) return "Enter a mark"
  if (marks < 0 || marks > max) return `Must be 0–${max}`
  if (!/^\d*\.?\d{0,2}$/.test(value.trim())) return "Max 2 decimals"
  return null
}

/** Teacher input -> error message, or null when it is a valid mark */
export const getAttendanceError = (value: string) =>
  getMarkError(value, WEIGHTS.ATTENDANCE)

/** An empty final exam mark is valid: it means "not entered" */
export const getFinalExamError = (value: string) =>
  value.trim() ? getMarkError(value, WEIGHTS.FINAL_EXAM) : null

export const hasEditError = ({ finalExam, attendance }: IRowEdits) =>
  (finalExam !== undefined && getFinalExamError(finalExam) !== null) ||
  (attendance !== undefined && getAttendanceError(attendance) !== null)

/** Typing the automatic mark again means "no override" */
export const toOverride = (row: ICourseResultRow, value: string) =>
  Number(value) === row.attendance.autoMarks ? null : Number(value)

export const toFinalExamMarks = (value: string) =>
  value.trim() ? Number(value) : null

/** What an input shows for the saved mark */
export const savedInputs = (row: ICourseResultRow): Required<IRowEdits> => ({
  finalExam: row.finalExamMarks === null ? "" : String(row.finalExamMarks),
  attendance: String(row.attendance.marks),
})

const FINAL_NOT_ENTERED = "Final exam mark not entered"

/**
 * Applies unsaved edits to a row, using the grade rules sent by the backend.
 * An invalid input is left out until it is corrected.
 */
export function applyRowEdits(
  row: ICourseResultRow,
  edits: IRowEdits | undefined,
  { grading, offeredCourse }: ICourseResultSummary
): ICourseResultRow {
  if (!edits || row.isFinalized) return row

  let { finalExamMarks, attendance, warnings } = row

  if (edits.finalExam !== undefined && !getFinalExamError(edits.finalExam)) {
    finalExamMarks = toFinalExamMarks(edits.finalExam)
    warnings = warnings.filter(
      (w) => w !== RESULT_FLAGS.MISSING_FINAL_EXAM && w !== FINAL_NOT_ENTERED
    )
    if (finalExamMarks === null)
      warnings = [
        FINAL_NOT_ENTERED,
        RESULT_FLAGS.MISSING_FINAL_EXAM,
        ...warnings,
      ]
  }

  if (edits.attendance !== undefined && !getAttendanceError(edits.attendance)) {
    attendance = {
      ...attendance,
      marks: Number(edits.attendance),
      overrideMarks: toOverride(row, edits.attendance),
    }
  }

  const change =
    (finalExamMarks ?? 0) -
    (row.finalExamMarks ?? 0) +
    attendance.marks -
    row.attendance.marks
  const totalMarks = Math.round((row.totalMarks + change) * 100) / 100
  const grade =
    grading.scale.find((item) => totalMarks >= item.min) ??
    grading.scale[grading.scale.length - 1]

  return {
    ...row,
    finalExamMarks,
    attendance,
    warnings,
    totalMarks,
    letterGrade: grade.letter,
    gradePoint: grade.point,
    creditsEarned:
      grade.point >= grading.passMinGradePoint ? offeredCourse.credit : 0,
  }
}
