import type { jsPDF } from "jspdf"

export const UNIVERSITY = "Khulna University"
const LOGO_URL = "/ku-logo.png"
/** Width of the logo for a height of 1 */
export const LOGO_RATIO = 260 / 350

const LOGO_HEIGHT = 18
const TOP = 10

/** null when the logo cannot be loaded: a file without it is better than none */
export async function loadLogo(): Promise<Blob | null> {
  try {
    const response = await fetch(LOGO_URL)
    return response.ok ? await response.blob() : null
  } catch {
    return null
  }
}

/**
 * The top of every PDF: logo, university and the name of the document. The text
 * under it can start at 34 mm.
 */
export async function drawPdfHeader(doc: jsPDF, title: string, margin: number) {
  const logo = await loadLogo()
  if (logo) {
    doc.addImage({
      imageData: new Uint8Array(await logo.arrayBuffer()),
      format: "PNG",
      x: margin,
      y: TOP,
      width: LOGO_HEIGHT * LOGO_RATIO,
      height: LOGO_HEIGHT,
      compression: "FAST",
    })
  }

  const center = doc.internal.pageSize.getWidth() / 2
  doc.setTextColor("#075477").setFont("helvetica", "bold").setFontSize(16)
  doc.text(UNIVERSITY, center, 18, { align: "center" })
  doc.setTextColor(60).setFont("helvetica", "normal").setFontSize(11)
  doc.text(title, center, 25, { align: "center" })
}
