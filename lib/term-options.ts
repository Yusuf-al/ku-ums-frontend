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
