import type { ReactNode } from "react";

/**
 * The width and the outer spacing of every dashboard page, in all four portals.
 * The shells put it around each page, so a page must not add its own.
 */
export default function PageContainer({ children }: { children: ReactNode }) {
    return <div className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">{children}</div>;
}
