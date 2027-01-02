import type {
  AssignedCourseData,
  AssessmentSection,
} from "@/types/assesment.types"
import type { AssessmentStudent } from "@/types/ca.types"
import { type ICourseResultSummary, WEIGHTS } from "@/types/result.types"
import {
  getAssessmentTypeLabel,
  getSectionLabel,
  isSectionExempt,
} from "./assesment.utils"
import { type ISheet, sheetFileName } from "./sheetDownload"

type SheetCourse = Pick<AssignedCourseData, "course" | "discipline" | "term">

const courseDetails = ({
  course,
  discipline,
  term,
}: SheetCourse): ISheet["details"] => [
  ["Course code", course.courseCode],
  ["Course title", course.title],
  ["Discipline", discipline.name],
  ["Term", `${term.name} (${term.academicSession})`],
  ["Credit", String(Number(course.credit))],
]

const NO_MARK_NOTE = '"-" means that no mark was entered.'

/**
 * Students who still need a mark before the marks sheet can be downloaded. A
 * finalized result is locked, so a mark missing there can no longer come.
 */
export const countMissingMarks = (students: AssessmentStudent[]) =>
  students.filter((s) => s.marksObtained === null && !s.isFinalized).length

export function buildAssessmentSheet(
  course: SheetCourse,
  assessment: {
    name: string
    type: string
    section: AssessmentSection | null
    maxMarks: number
  },
  students: AssessmentStudent[]
): ISheet {
  const { name, type, section, maxMarks } = assessment
  const isSectional = !isSectionExempt(type)

  return {
    title: "Assessment Marks Sheet",
    fileName: sheetFileName(
      "marks",
      course.course.courseCode,
      name,
      course.term.name
    ),
    details: [
      ...courseDetails(course),
      ["Assessment", name],
      ["Type", getAssessmentTypeLabel(type)],
      ["Section", getSectionLabel(type, section)],
      ["Full marks", String(maxMarks)],
      ["Students", String(students.length)],
    ],
    columns: [
      { header: "#", width: 10, excelWidth: 5, align: "center" },
      { header: "Student ID", width: 28, excelWidth: 12 },
      { header: "Name", excelWidth: 26 },
      {
        header: `Marks (${maxMarks})`,
        width: 24,
        excelWidth: 11,
        align: "center",
      },
      ...(isSectional
        ? [
            {
              header: `Scaled (${WEIGHTS.ASSESSMENT})`,
              width: 24,
              excelWidth: 11,
              align: "center" as const,
              decimals: 2,
            },
          ]
        : []),
      { header: "Remarks", width: 44, excelWidth: 18 },
    ],
    rows: students.map((student, index) => {
      const marks =
        student.marksObtained === null ? null : Number(student.marksObtained)
      return [
        index + 1,
        student.uid,
        student.name,
        marks,
        ...(isSectional
          ? [
              marks === null
                ? null
                : (Math.min(marks, maxMarks) * WEIGHTS.ASSESSMENT) / maxMarks,
            ]
          : []),
        student.remarks ?? "",
      ]
    }),
    notes: students.some((s) => s.marksObtained === null) ? [NO_MARK_NOTE] : [],
  }
}

/** For a course whose results are all finalized */
export function buildResultSheet(
  course: SheetCourse,
  { results, skippedNoEnrollment }: ICourseResultSummary
): ISheet {
  const marksColumn = (label: string, outOf: number) => ({
    header: `${label} (${outOf})`,
    width: 24,
    excelWidth: 11,
    align: "center" as const,
    decimals: 2,
  })

  // A recorded total stays as it was finalized, even if a rule changed later
  const changed = results.filter(
    (row) =>
      Math.abs(
        (row.finalExamMarks ?? 0) +
          row.attendance.marks +
          row.assessmentMarks -
          row.totalMarks
      ) > 0.011
  )
  const hasMissing = results.some(
    (row) =>
      row.finalExamMarks === null ||
      row.sectionScores.some((score) => !score.componentId)
  )

  return {
    title: "Course Result Sheet",
    fileName: sheetFileName(
      "result",
      course.course.courseCode,
      course.term.name
    ),
    landscape: true,
    details: [...courseDetails(course), ["Students", String(results.length)]],
    columns: [
      { header: "#", width: 10, excelWidth: 5, align: "center" },
      { header: "Student ID", width: 28, excelWidth: 12 },
      { header: "Name", excelWidth: 26 },
      marksColumn("Section 1", WEIGHTS.ASSESSMENT),
      marksColumn("Section 2", WEIGHTS.ASSESSMENT),
      marksColumn("Assessment", WEIGHTS.ASSESSMENT),
      marksColumn("Attendance", WEIGHTS.ATTENDANCE),
      marksColumn("Final exam", WEIGHTS.FINAL_EXAM),
      marksColumn("Total", WEIGHTS.TOTAL),
      { header: "Grade", width: 16, excelWidth: 8, align: "center" },
      {
        header: "Grade point",
        width: 18,
        excelWidth: 9,
        align: "center",
        decimals: 2,
      },
    ],
    rows: results.map((row, index) => {
      const sectionMarks = (section: AssessmentSection) => {
        const score = row.sectionScores.find((s) => s.section === section)
        return score?.componentId ? score.scaledMarks : null
      }
      return [
        index + 1,
        row.studentUID,
        row.studentName,
        sectionMarks("SECTION_1"),
        sectionMarks("SECTION_2"),
        row.assessmentMarks,
        row.attendance.marks,
        row.finalExamMarks,
        row.totalMarks,
        row.letterGrade,
        row.gradePoint,
      ]
    }),
    notes: [
      "Section marks are the best mark of each section. Assessment is the average of the two sections.",
      ...(hasMissing ? [`${NO_MARK_NOTE} It counts as 0.`] : []),
      ...(changed.length
        ? [
            `The total was recorded when the result was finalized, and the current marks or rules give another total for: ${changed.map((row) => row.studentUID).join(", ")}.`,
          ]
        : []),
      ...(skippedNoEnrollment.length
        ? [
            `${skippedNoEnrollment.length} registered student(s) without a term enrollment are not in this sheet.`,
          ]
        : []),
    ],
  }
}
