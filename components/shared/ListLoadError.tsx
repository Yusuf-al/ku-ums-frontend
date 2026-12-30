/** Below a dropdown whose list did not load */
export default function ListLoadError({
    message,
    onRetry,
}: {
    message: string;
    onRetry: () => void;
}) {
    return (
        <p role="alert" className="text-sm text-destructive">
            {message}{" "}
            <button
                type="button"
                onClick={onRetry}
                className="font-semibold underline underline-offset-2"
            >
                Try again
            </button>
        </p>
    );
}
