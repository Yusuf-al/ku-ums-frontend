export const formatTaka = (amount: number) =>
  `৳${amount.toLocaleString("en-US", { maximumFractionDigits: 2 })}`

/** Payment times are shown in university time, wherever the browser is */
export const formatPaidAt = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Dhaka",
      })
    : "-"

/** "BKASH-BKash" -> "BKash", "VISA-Dutch Bangla" -> "VISA (Dutch Bangla)" */
export function formatMethod(method: string | null) {
  if (!method) return "-"
  const [brand, ...rest] = method.split("-")
  const name = rest.join("-").trim()
  if (!name) return brand
  return name.toLowerCase().startsWith(brand.toLowerCase())
    ? name
    : `${brand} (${name})`
}
