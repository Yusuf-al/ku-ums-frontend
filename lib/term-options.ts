/** Year and term of an offered course, as the backend stores them */
export const ACADEMIC_YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year"]
export const ACADEMIC_TERMS = ["1st Term", "2nd Term", "Short Term"]

const currentYear = new Date().getFullYear()

export const yearOptions = [currentYear - 1, currentYear, currentYear + 1].map(
  (year) => ({
    label: String(year),
    value: String(year),
  })
)

export const academicSessionOptions = [
  `${currentYear - 1}-${currentYear}`,
  `${currentYear}-${currentYear + 1}`,
  `${currentYear + 1}-${currentYear + 2}`,
].map((session) => ({
  label: session,
  value: session,
}))
