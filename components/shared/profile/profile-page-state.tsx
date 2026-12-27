import { Button } from "@/components/ui/button";
import BackButton from "@/components/shared/BackButton";
import { getApiError } from "@/lib/profile.utils";

interface Props {
    isPending: boolean;
    error: unknown;
    onRetry: () => void;
    backHref?: string;
    backLabel?: string;
}

/** What a profile page shows until there is a profile */
export default function ProfilePageState({ isPending, error, onRetry, backHref, backLabel }: Props) {
    return (
        <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8" aria-busy={isPending}>
            {backHref && <BackButton href={backHref}>{backLabel}</BackButton>}

            {isPending ? (
                <>
                    <div className="h-56 animate-pulse rounded-xl border bg-card" />
                    <div className="h-80 animate-pulse rounded-xl border bg-card" />
                </>
            ) : (
                <div className="rounded-xl border bg-card px-6 py-16 text-center">
                    <h1 className="font-semibold">This profile could not be loaded</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {getApiError(error, "The profile was not found.")}
                    </p>
                    <Button variant="outline" className="mt-4" onClick={onRetry}>
                        Try again
                    </Button>
                </div>
            )}
        </main>
    );
}
