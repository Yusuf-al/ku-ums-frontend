import type { ReactNode } from "react"

export const inputClass =
  "w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-brand focus:outline-none disabled:bg-muted/50"

export const primaryButtonClass =
  "rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-[#006A92] disabled:cursor-not-allowed disabled:opacity-50"

export const secondaryButtonClass =
  "rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted/50 disabled:cursor-not-allowed disabled:opacity-50"

export function Field({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-semibold text-muted-foreground">{label}</span>
      {children}
    </label>
  )
}

export function Panel({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
      <p className="mt-1 mb-4 text-sm text-muted-foreground">{description}</p>
      {children}
    </section>
  )
}
