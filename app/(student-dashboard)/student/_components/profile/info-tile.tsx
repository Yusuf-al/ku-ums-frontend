export default function InfoTile({ icon: Icon, label, value, sub }: { icon: React.ElementType; label: string; value: string; sub?: string }) {
    return (
        <div className="flex items-start gap-3 rounded-xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-sm transition hover:bg-white/15">
            <div className="rounded-lg bg-white/15 p-2"><Icon size={17} /></div>
            <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-white/65">{label}</p>
                <p className="mt-0.5 truncate text-sm font-semibold" title={value}>{value}</p>
                {sub && <p className="text-[11px] text-white/70">{sub}</p>}
            </div>
        </div>
    );
}
