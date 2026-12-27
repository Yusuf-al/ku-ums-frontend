import { LoaderCircle, ShieldCheck } from "lucide-react";

export function LoadingScreen({ message }: { message: string }) {
    return (
        <div className="flex min-h-[70vh] items-center justify-center bg-muted/50 px-4">
            <div className="flex w-full max-w-sm flex-col items-center rounded-xl border border-border bg-card p-8 shadow-sm">
                <div className="relative mb-5 flex h-16 w-16 items-center justify-center rounded-xl bg-primary/10">
                    <ShieldCheck className="h-8 w-8 text-primary" />
                    <LoaderCircle className="absolute -right-2 -top-2 h-6 w-6 animate-spin text-highlight" />
                </div>

                <h2 className="text-lg font-semibold text-foreground">
                    Verifying Account
                </h2>

                <p className="mt-2 text-center text-sm leading-6 text-muted-foreground">
                    {message}
                </p>

                <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full w-1/2 animate-pulse rounded-full bg-brand" />
                </div>
            </div>
        </div>
    );
}