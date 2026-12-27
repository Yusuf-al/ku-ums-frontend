import { IStudentFullProfile } from "@/types/profile.types"
import { formatDate } from "./formateDate"
import { formatStatus } from "./formatStatus"

const BLUE: [number, number, number] = [7, 84, 119]
const LIGHT: [number, number, number] = [230, 245, 251]
const MARGIN = 14

const twoDigits = (value: number | null) =>
  value === null ? "-" : value.toFixed(2)

/**
 * Builds the result card in the browser and downloads it. The PDF library is
 * loaded on the first click only. Its built-in font covers Latin text.
 */
export async function downloadResultCard(student: IStudentFullProfile) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ])
  const { resultCard } = student
  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()

  let y = 20
  const tableEnd = () =>
    (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable
      .finalY

  doc.setTextColor(...BLUE)
  doc.setFont("helvetica", "bold").setFontSize(16)
  doc.text("Khulna University", pageWidth / 2, y, { align: "center" })
  doc.setTextColor(60).setFont("helvetica", "normal").setFontSize(11)
  doc.text("Result Card", pageWidth / 2, y + 7, { align: "center" })

  autoTable(doc, {
    startY: y + 13,
    margin: { left: MARGIN, right: MARGIN },
    theme: "plain",
    styles: { fontSize: 9.5, cellPadding: 1.2 },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 32 },
      1: { cellWidth: 70 },
      2: { fontStyle: "bold", cellWidth: 36 },
    },
    body: [
      ["Name", student.user.name, "CGPA", twoDigits(resultCard.cumulativeGpa)],
      [
        "Student ID",
        student.studentId,
        "Credits earned",
        `${resultCard.totalCreditsEarned} of ${resultCard.totalCreditsAttempted}`,
      ],
      [
        "Discipline",
        student.discipline.name,
        "Academic standing",
        formatStatus(resultCard.academicStanding),
      ],
      ["Session", student.admissionSession, "", ""],
    ],
  })
  y = tableEnd() + 8

  for (const { term, courses, ...summary } of resultCard.terms) {
    // Keep a term's heading together with the start of its table
    if (y > pageHeight - 50) {
      doc.addPage()
      y = 20
    }
    doc
      .setTextColor(...BLUE)
      .setFont("helvetica", "bold")
      .setFontSize(11)
    doc.text(`${term.name} (${term.academicSession})`, MARGIN, y)

    autoTable(doc, {
      startY: y + 3,
      margin: { left: MARGIN, right: MARGIN, bottom: 18 },
      styles: { fontSize: 9 },
      headStyles: { fillColor: BLUE },
      footStyles: { fillColor: LIGHT, textColor: BLUE },
      showFoot: "lastPage",
      columnStyles: {
        0: { cellWidth: 26 },
        2: { halign: "center", cellWidth: 18 },
        3: { halign: "center", cellWidth: 18 },
        4: { halign: "center", cellWidth: 24 },
      },
      didParseCell: ({ section, column, cell }) => {
        if (section === "head" && column.index > 1)
          cell.styles.halign = "center"
      },
      head: [["Code", "Course", "Credits", "Grade", "Grade point"]],
      body: courses.map((course) => [
        course.courseCode,
        course.title,
        course.credits,
        course.letterGrade ?? "-",
        twoDigits(course.gradePoint),
      ]),
      foot: [
        [
          {
            content: `Credits earned: ${summary.creditsEarned} of ${summary.creditsAttempted}     Term GPA: ${twoDigits(summary.termGpa)}     CGPA: ${twoDigits(summary.cumulativeGpa)}`,
            colSpan: 5,
            styles: { halign: "right" as const },
          },
        ],
      ],
    })
    y = tableEnd() + 10
  }

  const pages = doc.getNumberOfPages()
  doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(110)
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page)
    doc.text(
      `Published results only. Generated on ${formatDate(new Date())}.`,
      MARGIN,
      pageHeight - 10
    )
    doc.text(`Page ${page} of ${pages}`, pageWidth - MARGIN, pageHeight - 10, {
      align: "right",
    })
  }

  doc.save(`result-card-${student.studentId}.pdf`)
}
