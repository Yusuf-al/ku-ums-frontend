export function UnreadBadge({ count }: { count?: number }) {
  if (!count) return null

  return (
    <span
      aria-label={`${count} unread messages`}
      className="inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-[#106F98] px-1.5 text-[11px] font-bold text-white"
    >
      {count > 99 ? "99+" : count}
    </span>
  )
}
