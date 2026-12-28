import Image from "next/image";

import { cn } from "@/lib/utils";
import styles from "./LoadingScreen.module.css";

/** Bottom to top */
const LAYERS = ["border", "frame", "u", "tree", "deer"] as const;

interface Props {
    message?: string;
    /** Inside a dashboard page: a small, finished logo in the content area */
    inline?: boolean;
}

/** The one loading page: the KU UMS logo builds up while the page gets ready */
export default function LoadingScreen({ message = "Loading...", inline = false }: Props) {
    return (
        <div
            role="status"
            className={cn(
                "flex flex-col items-center justify-center px-4",
                inline ? "min-h-[60vh]" : "fixed inset-0 z-50 bg-background",
            )}
        >
            <div
                aria-hidden
                className={cn(styles.logo, inline ? "w-28" : cn(styles.animated, "w-52 sm:w-60"))}
            >
                {LAYERS.map((layer) => (
                    <Image
                        key={layer}
                        src={`/loading/${layer}.png`}
                        alt=""
                        width={600}
                        height={600}
                        unoptimized
                        loading="eager"
                        className={cn(styles.layer, styles[layer])}
                    />
                ))}
                <Image
                    src="/loading/title.png"
                    alt=""
                    width={600}
                    height={160}
                    unoptimized
                    loading="eager"
                    className={styles.title}
                />
            </div>

            <div aria-hidden className="mt-4 h-1 w-40 overflow-hidden rounded-full bg-muted">
                <div className={cn(styles.bar, "h-full w-2/5 rounded-full bg-brand")} />
            </div>

            <p className="mt-4 max-w-sm text-center text-sm text-muted-foreground">{message}</p>
        </div>
    );
}
