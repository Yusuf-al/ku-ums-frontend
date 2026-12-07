import type { ReactNode } from "react";
import Link from "next/link";
import { ClipboardList, GraduationCap } from "lucide-react";

interface QuizPortalLayoutProps {
    children: ReactNode;
}

export default function QuizPortalLayout({
    children,
}: QuizPortalLayoutProps) {
    return (
        <div className="min-h-screen bg-slate-50 text-[#17364D]">
            <header className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
                    <Link
                        href="/quiz-portal"
                        className="flex min-w-0 items-center gap-3"
                    >
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#00AEEF]/10 text-[#00AEEF]">
                            <GraduationCap className="size-6" />
                        </div>

                        <div className="min-w-0">
                            <p className="truncate text-base font-bold text-[#17364D] sm:text-lg">
                                KU Quiz Portal
                            </p>
                            <p className="hidden text-xs text-slate-500 sm:block">
                                Student assessment portal
                            </p>
                        </div>
                    </Link>

                    <Link
                        href="/student/dashboard"
                        className="inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-[#007FAE]"
                    >
                        <ClipboardList className="size-4" />
                        <span className="hidden sm:inline">Student Dashboard</span>
                    </Link>
                </div>
            </header>

            <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
                {children}
            </main>

            <footer className="border-t border-slate-200 bg-white">
                <div className="mx-auto max-w-7xl px-4 py-4 text-center text-xs text-slate-500 sm:px-6 lg:px-8">
                    Khulna University · Student Quiz Portal
                </div>
            </footer>
        </div>
    );
}