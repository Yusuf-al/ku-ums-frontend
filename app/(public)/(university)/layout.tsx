import type { ReactNode } from "react";

import UniversityHeader from "./_components/university-header";

/** Open to everyone: no AuthGuard and no RoleGuard here */
export default function UniversityLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-svh flex-col bg-canvas text-foreground">
            <UniversityHeader />
            <div className="flex-1">{children}</div>
            <footer className="border-t border-border bg-card px-4 py-4 text-center text-xs text-muted-foreground">
                © {new Date().getFullYear()} Khulna University · Learn | Lead | Live
            </footer>
        </div>
    );
}
