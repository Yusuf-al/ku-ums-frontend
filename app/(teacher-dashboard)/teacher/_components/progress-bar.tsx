export function ProgressBar({ value, color }: { value: number; color: string }) {
  const safeValue = Math.min(100, Math.max(0, value));

  return (
    <div
      role="img"
      aria-label={`${safeValue}% syllabus progress`}
      className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"
    >
      <div className="h-full rounded-full" style={{ width: `${safeValue}%`, backgroundColor: color }} />
    </div>
  );
}
