import type { ReactNode } from "react";
import Link from "next/link";
import { ClipboardList, GraduationCap } from "lucide-react";

import AuthGuard from "@/components/shared/AuthGuard";
import RoleGuard from "@/components/shared/RoleGuard";

interface QuizPortalLayoutProps {
    children: ReactNode;
}

export default function QuizPortalLayout({
    children,
}: QuizPortalLayoutProps) {
    return (
        <div className="min-h-screen bg-muted/50 text-foreground">
            <header className="border-b border-border bg-card">
                <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
                    <Link
                        href="/quiz-portal"
                        className="flex min-w-0 items-center gap-3"
                    >
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <GraduationCap className="size-6" />
                        </div>

                        <div className="min-w-0">
                            <p className="truncate text-base font-bold text-foreground sm:text-lg">
                                KU Quiz Portal
                            </p>
                            <p className="hidden text-xs text-muted-foreground sm:block">
                                Student assessment portal
                            </p>
                        </div>
                    </Link>

                    <Link
                        href="/student/dashboard"
                        className="inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-primary"
                    >
                        <ClipboardList className="size-4" />
                        <span className="hidden sm:inline">Student Dashboard</span>
                    </Link>
                </div>
            </header>

            <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
                <AuthGuard>
                    <RoleGuard roles={["STUDENT"]}>{children}</RoleGuard>
                </AuthGuard>
            </main>

            <footer className="border-t border-border bg-card">
                <div className="mx-auto max-w-7xl px-4 py-4 text-center text-xs text-muted-foreground sm:px-6 lg:px-8">
                    Khulna University · Student Quiz Portal
                </div>
            </footer>
        </div>
    );
}