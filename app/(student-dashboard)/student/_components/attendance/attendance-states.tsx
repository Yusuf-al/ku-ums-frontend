import { AlertCircle, Info } from "lucide-react";

export function PageSkeleton() {
    return (
        <div className="space-y-6">
            <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {[0, 1, 2].map((i) => (
                    <div key={i} className="h-36 animate-pulse rounded-2xl bg-slate-100" />
                ))}
            </div>
        </div>
    );
}

export function MessageCard({
    tone = "info",
    title,
    description,
}: {
    tone?: "info" | "error";
    title: string;
    description: string;
}) {
    const isError = tone === "error";
    const Icon = isError ? AlertCircle : Info;

    return (
        <section
            className={`flex items-start gap-3 rounded-2xl border p-6 ${isError ? "border-red-200 bg-red-50 text-red-700" : "border-slate-200 bg-slate-50 text-slate-600"
                }`}
        >
            <Icon className="mt-0.5 size-5 shrink-0" />
            <div>
                <p className="text-sm font-semibold">{title}</p>
                <p className="mt-1 text-xs">{description}</p>
            </div>
        </section>
    );
}