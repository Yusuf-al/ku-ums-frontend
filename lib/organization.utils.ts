/** The API answers with a text instead of a list when there is nothing yet */
export function toSortedList<T extends { name: string }>(data: unknown): T[] {
  return Array.isArray(data)
    ? [...(data as T[])].sort((a, b) => a.name.localeCompare(b.name))
    : []
}
