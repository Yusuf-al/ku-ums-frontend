import type { ITermPayment } from "@/types/payment.types"
import { formatMethod, formatPaidAt } from "./payment.utils"

const BLUE: [number, number, number] = [7, 84, 119]
const LIGHT: [number, number, number] = [230, 245, 251]
const MARGIN = 14

/** The built-in PDF font has no Taka sign */
const money = (amount: number) =>
  `BDT ${amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}`

/** The PDF library is loaded on the first click only */
async function buildSlip(payment: ITermPayment) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ])
  const doc = new jsPDF()
  const center = doc.internal.pageSize.getWidth() / 2
  const tableEnd = () =>
    (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable
      .finalY

  doc.setTextColor(...BLUE)
  doc.setFont("helvetica", "bold").setFontSize(16)
  doc.text("Khulna University", center, 20, { align: "center" })
  doc.setTextColor(60).setFont("helvetica", "normal").setFontSize(11)
  doc.text("Term Registration Payment Slip", center, 27, { align: "center" })

  autoTable(doc, {
    startY: 34,
    margin: { left: MARGIN, right: MARGIN },
    theme: "plain",
    styles: { fontSize: 9.5, cellPadding: 1.2 },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 32 },
      1: { cellWidth: 62 },
      2: { fontStyle: "bold", cellWidth: 32 },
    },
    body: [
      ["Name", payment.studentName, "Slip no.", payment.slipNo],
      ["Student ID", payment.studentId, "Status", "Paid"],
      ["Discipline", payment.disciplineName, "Paid on", formatPaidAt(payment.paidAt)],
      [
        "Admission session",
        payment.admissionSession ?? "-",
        "Paid with",
        formatMethod(payment.method),
      ],
      [
        "Term",
        `${payment.termName} (${payment.academicSession})`,
        "Transaction ID",
        payment.transactionId ?? "-",
      ],
      ["Year / Term", `${payment.academicYear} / ${payment.academicTerm}`, "", ""],
    ],
  })

  autoTable(doc, {
    startY: tableEnd() + 6,
    margin: { left: MARGIN, right: MARGIN },
    styles: { fontSize: 9 },
    headStyles: { fillColor: BLUE },
    columnStyles: {
      0: { cellWidth: 30 },
      2: { halign: "center", cellWidth: 20 },
    },
    head: [["Code", "Course", "Credits"]],
    body: payment.courses.map((course) => [
      course.courseCode,
      course.title,
      course.credits,
    ]),
  })

  autoTable(doc, {
    startY: tableEnd() + 6,
    margin: { left: MARGIN, right: MARGIN },
    styles: { fontSize: 9 },
    headStyles: { fillColor: BLUE },
    footStyles: { fillColor: LIGHT, textColor: BLUE, fontSize: 11 },
    showFoot: "lastPage",
    columnStyles: { 1: { halign: "right", cellWidth: 45 } },
    didParseCell: ({ section, column, cell }) => {
      if (section !== "body" && column.index === 1) cell.styles.halign = "right"
    },
    head: [["Fee", "Amount"]],
    body: payment.feeItems.map((item) => [item.label, money(item.amount)]),
    foot: [["Total paid", money(payment.amount)]],
  })

  doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(110)
  doc.text(
    "Created by the university management system. No signature is needed.",
    MARGIN,
    doc.internal.pageSize.getHeight() - 10
  )
  return doc
}

const fileName = (payment: ITermPayment) =>
  `payment-slip-${payment.studentId}-${payment.slipNo}.pdf`

export async function downloadPaymentSlip(payment: ITermPayment) {
  const doc = await buildSlip(payment)
  doc.save(fileName(payment))
}

/** Opens the PDF in a new tab */
export async function viewPaymentSlip(payment: ITermPayment) {
  // Opened during the click, or the browser blocks it as a pop-up
  const tab = window.open("", "_blank")
  try {
    const doc = await buildSlip(payment)
    if (!tab) {
      doc.save(fileName(payment))
      return
    }
    const url = URL.createObjectURL(doc.output("blob"))
    tab.location.href = url
    // Long enough for the tab to load it
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
  } catch (error) {
    tab?.close()
    throw error
  }
}
