/** "IN_PROGRESS" -> "In progress". For every status, type or day shown as text. */
export function formatStatus(value?: string | null) {
  if (!value) return "Unknown"
  const text = value.replaceAll("_", " ").toLowerCase()
  return text.charAt(0).toUpperCase() + text.slice(1)
}
