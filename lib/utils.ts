export { cn } from "cn"

const generateTimeSlots = () => {
  const slots: string[] = []

  const startMinutes = 8 * 60 // 08:00 AM
  const endMinutes = 21 * 60 // 09:00 PM

  for (let minutes = startMinutes; minutes <= endMinutes; minutes += 30) {
    const hours = Math.floor(minutes / 60)
    const remainingMinutes = minutes % 60

    const period = hours >= 12 ? "PM" : "AM"

    const displayHour = hours % 12 || 12

    slots.push(
      `${String(displayHour).padStart(2, "0")}:${String(
        remainingMinutes
      ).padStart(2, "0")} ${period}`
    )
  }

  return slots
}

export const TIME_SLOTS = generateTimeSlots()
