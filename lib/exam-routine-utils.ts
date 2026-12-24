/** ofetch puts the server's JSON body on error.data */
export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  const err = error as { data?: { message?: string }; message?: string } | null

  return err?.data?.message || err?.message || fallback
}

/** "2027-01-10" -> "Sun, 10 Jan 2027", without time zone shifting */
export const formatExamDate = (date: string) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`))

export const groupByDate = <T extends { examDate: string }>(items: T[]) => {
  const groups = new Map<string, T[]>()

  for (const item of items) {
    groups.set(item.examDate, [...(groups.get(item.examDate) ?? []), item])
  }

  return [...groups]
}

/** Every date in the range except Friday and Saturday */
export const workingDatesBetween = (from: string, to: string) => {
  const dates: string[] = []
  const day = new Date(`${from}T00:00:00Z`)

  while (day.toISOString().slice(0, 10) <= to && dates.length < 200) {
    if (![5, 6].includes(day.getUTCDay())) {
      dates.push(day.toISOString().slice(0, 10))
    }
    day.setUTCDate(day.getUTCDate() + 1)
  }

  return dates
}
