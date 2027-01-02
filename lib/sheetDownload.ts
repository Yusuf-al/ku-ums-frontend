import { formatDate } from "./formateDate"

export type SheetFormat = "pdf" | "excel"

export interface ISheetColumn {
  header: string
  /** Width in the PDF in mm; the column without one takes the rest */
  width?: number
  /** Width in Excel in characters */
  excelWidth: number
  align?: "left" | "center"
  /** Decimal places of the numbers in this column; default: as they are */
  decimals?: number
}

export interface ISheet {
  title: string
  /** Course, term and so on, shown above the table */
  details: [label: string, value: string][]
  columns: ISheetColumn[]
  /** null is shown as "-" */
  rows: (string | number | null)[][]
  notes: string[]
  /** Without the extension */
  fileName: string
  landscape?: boolean
}

const UNIVERSITY = "Khulna University"
const BLUE = "#075477"
const BORDER = "#C9D6DC"
const MARGIN = 14

const slug = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")

export const sheetFileName = (...parts: string[]) =>
  parts.map(slug).filter(Boolean).join("-")

/** The built-in PDF fonts only have Latin letters, so a Bangla name needs Excel */
export const fitsInPdf = (sheet: ISheet) =>
  !/[^\u0000-\u00FF\u2010-\u2026]/.test(
    JSON.stringify([sheet.details, sheet.rows, sheet.notes])
  )

const pdfText = (value: string) =>
  value
    .replace(/[\u2010-\u2015]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2026/g, "...")

async function downloadPdf(sheet: ISheet) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ])
  const doc = new jsPDF({
    orientation: sheet.landscape ? "landscape" : "portrait",
  })
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const tableEnd = () =>
    (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable
      .finalY

  doc.setTextColor(BLUE).setFont("helvetica", "bold").setFontSize(16)
  doc.text(UNIVERSITY, pageWidth / 2, 18, { align: "center" })
  doc.setTextColor(60).setFont("helvetica", "normal").setFontSize(11)
  doc.text(sheet.title, pageWidth / 2, 25, { align: "center" })

  // Two details side by side
  const details: string[][] = []
  for (let i = 0; i < sheet.details.length; i += 2) {
    details.push(
      [...sheet.details[i], ...(sheet.details[i + 1] ?? ["", ""])].map(pdfText)
    )
  }
  autoTable(doc, {
    startY: 31,
    margin: { left: MARGIN, right: MARGIN },
    theme: "plain",
    styles: { fontSize: 9.5, cellPadding: 1.2 },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 26 },
      1: { cellWidth: (pageWidth - 2 * MARGIN) / 2 - 20 },
      2: { fontStyle: "bold", cellWidth: 26 },
    },
    body: details,
  })

  autoTable(doc, {
    startY: tableEnd() + 4,
    margin: { left: MARGIN, right: MARGIN, top: 16, bottom: 18 },
    theme: "grid",
    rowPageBreak: "avoid",
    styles: { fontSize: 9, cellPadding: 1.8, valign: "middle" },
    headStyles: { fillColor: BLUE },
    columnStyles: Object.fromEntries(
      sheet.columns.map((column, index) => [
        index,
        {
          halign: column.align ?? "left",
          ...(column.width && { cellWidth: column.width }),
        },
      ])
    ),
    didParseCell: ({ section, column, cell }) => {
      if (section === "head")
        cell.styles.halign = sheet.columns[column.index].align ?? "left"
    },
    head: [sheet.columns.map((column) => pdfText(column.header))],
    body: sheet.rows.map((row) =>
      row.map((value, index) => {
        if (value === null) return "-"
        if (typeof value === "string") return pdfText(value)
        const { decimals } = sheet.columns[index]
        return decimals === undefined ? String(value) : value.toFixed(decimals)
      })
    ),
  })

  if (sheet.notes.length) {
    autoTable(doc, {
      startY: tableEnd() + 4,
      margin: { left: MARGIN, right: MARGIN, top: 16, bottom: 18 },
      theme: "plain",
      styles: { fontSize: 8.5, cellPadding: 0.8, textColor: 80 },
      body: sheet.notes.map((note) => [pdfText(note)]),
    })
  }

  const pages = doc.getNumberOfPages()
  doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(110)
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page)
    doc.text(`Generated on ${formatDate(new Date())}`, MARGIN, pageHeight - 10)
    doc.text(`Page ${page} of ${pages}`, pageWidth - MARGIN, pageHeight - 10, {
      align: "right",
    })
  }

  doc.save(`${sheet.fileName}.pdf`)
}

async function downloadExcel(sheet: ISheet) {
  const { default: writeExcelFile } = await import("write-excel-file/browser")
  const columnSpan = sheet.columns.length
  const line = {
    borderColor: BORDER,
    borderStyle: "thin",
    alignVertical: "center",
  } as const

  const data = [
    [
      {
        value: UNIVERSITY,
        columnSpan,
        fontWeight: "bold" as const,
        fontSize: 16,
        textColor: BLUE,
      },
    ],
    [{ value: sheet.title, columnSpan, fontSize: 12 }],
    [],
    // The label sits over the narrow "#" and the ID column
    ...sheet.details.map(([label, value]) => [
      { value: label, columnSpan: 2, fontWeight: "bold" as const },
      null,
      { value, columnSpan: columnSpan - 2 },
    ]),
    [],
    sheet.columns.map(({ header, align }) => ({
      ...line,
      value: header,
      align,
      wrap: true,
      fontWeight: "bold" as const,
      textColor: "#FFFFFF",
      backgroundColor: BLUE,
    })),
    // Marks stay numbers, so Excel can sort and add them up. IDs stay text.
    ...sheet.rows.map((row) =>
      row.map((value, index) => {
        const { align, decimals } = sheet.columns[index]
        if (typeof value !== "number")
          return { ...line, value: value ?? "-", align, wrap: true }
        return {
          ...line,
          value,
          align,
          ...(decimals && { format: `0.${"0".repeat(decimals)}` }),
        }
      })
    ),
    [],
    ...[...sheet.notes, `Generated on ${formatDate(new Date())}`].map(
      (value) => [{ value, columnSpan, textColor: "#505050" }]
    ),
  ]

  await writeExcelFile(data, {
    sheet: "Sheet",
    columns: sheet.columns.map(({ excelWidth }) => ({ width: excelWidth })),
    ...(sheet.landscape && { orientation: "landscape" as const }),
  }).toFile(`${sheet.fileName}.xlsx`)
}

/** Builds the file in the browser. The libraries load on the first download. */
export const downloadSheet = (sheet: ISheet, format: SheetFormat) =>
  format === "pdf" ? downloadPdf(sheet) : downloadExcel(sheet)
