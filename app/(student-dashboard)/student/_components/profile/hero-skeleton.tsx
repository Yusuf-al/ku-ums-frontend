export default function HeroSkeleton() {
    return (
        <section className="animate-pulse rounded-2xl bg-gradient-to-r from-[#006D9E] via-[#00AEEF] to-[#32B9E9] p-6 sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                <div className="h-28 w-28 rounded-full bg-white/25" />
                <div className="flex-1 space-y-3">
                    <div className="h-5 w-32 rounded bg-white/25" />
                    <div className="h-8 w-64 rounded bg-white/25" />
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {[0, 1, 2, 3].map((i) => <div key={i} className="h-16 rounded-xl bg-white/20" />)}
                    </div>
                </div>
            </div>
        </section>
    );
}