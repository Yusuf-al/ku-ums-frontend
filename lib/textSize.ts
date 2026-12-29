/** The text size chosen on the settings page, kept in this browser like the theme */
export const TEXT_SIZE_KEY = "text-size"

export const TEXT_SIZES = [
  { value: "small", label: "Small", sample: "text-[13px]" },
  { value: "default", label: "Default", sample: "text-base" },
  { value: "large", label: "Large", sample: "text-lg" },
  { value: "extra-large", label: "Extra large", sample: "text-xl" },
] as const

export type TextSize = (typeof TEXT_SIZES)[number]["value"]

/** Runs before the first paint, so the page does not jump to another size */
export const TEXT_SIZE_SCRIPT = `try{var s=localStorage.getItem("${TEXT_SIZE_KEY}");if(s)document.documentElement.dataset.textSize=s}catch(e){}`

export function getTextSize(): TextSize {
  const current = document.documentElement.dataset.textSize
  return TEXT_SIZES.find((size) => size.value === current)?.value ?? "default"
}

export function setTextSize(size: TextSize) {
  document.documentElement.dataset.textSize = size
  try {
    localStorage.setItem(TEXT_SIZE_KEY, size)
  } catch {
    // Storage can be blocked: the size then lasts until the page is reloaded
  }
}
