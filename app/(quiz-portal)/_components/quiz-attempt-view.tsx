// "use client";

// import { useEffect, useRef, useState } from "react";
// import { useRouter } from "next/navigation";
// import {
//     AlertCircle,
//     ArrowLeft,
//     ArrowRight,
//     CheckCircle2,
//     ClipboardCheck,
//     Clock3,
//     RefreshCw,
// } from "lucide-react";

// import { saveQuizAnswer } from "@/api/quiz-attempt.api";
// import { Badge } from "@/components/ui/badge";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent } from "@/components/ui/card";
// import { useAttemptDraft } from "@/hooks/use-attempt-draft";
// import {
//     useResumeQuizAttempt,
//     useStartQuizAttempt,
//     useStudentQuiz,
//     useSubmitQuizAttempt,
// } from "@/hooks/quiz-attempt.hooks";
// import type { ResumedAttempt } from "@/types/quiz-attempt.types";

// import QuestionPalette from "./question-palette";
// import ReviewPanel from "./review-panel";

// /* ------------------------------ helpers ------------------------------ */

// function getErrorMessage(e: unknown, fallback: string) {
//     const err = e as any;
//     return (
//         err?.response?.data?.message ?? // axios-style
//         err?.data?.message ?? // client that attaches the parsed body
//         err?.message ?? // plain Error
//         fallback
//     );
// }

// function formatRemaining(ms: number) {
//     const total = Math.max(0, Math.floor(ms / 1000));
//     const h = Math.floor(total / 3600);
//     const m = Math.floor((total % 3600) / 60);
//     const s = total % 60;
//     const mm = String(m).padStart(2, "0");
//     const ss = String(s).padStart(2, "0");
//     return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
// }

// /* ------------------------------ loader ------------------------------ */

// export default function QuizAttemptView({ quizId }: { quizId: string }) {
//     const start = useStartQuizAttempt();
//     const startedRef = useRef(false);

//     // Start (or continue) the attempt once. The backend returns the existing
//     // IN_PROGRESS attempt, so a page reload lands on the same attempt id and
//     // therefore the same localStorage draft.
//     useEffect(() => {
//         if (startedRef.current) return;
//         startedRef.current = true;
//         start.mutate(quizId);
//         // eslint-disable-next-line react-hooks/exhaustive-deps
//     }, [quizId]);

//     const attemptId = start.data?.data?.id;
//     const resume = useResumeQuizAttempt(attemptId);
//     const quiz = useStudentQuiz(quizId);

//     if (start.isError) {
//         return (
//             <ErrorBox
//                 title="Unable to start the quiz"
//                 message={getErrorMessage(start.error, "Please try again.")}
//                 onRetry={() => start.mutate(quizId)}
//             />
//         );
//     }

//     if (resume.isError) {
//         return (
//             <ErrorBox
//                 title="Unable to load your attempt"
//                 message={getErrorMessage(resume.error, "Please try again.")}
//                 onRetry={() => resume.refetch()}
//             />
//         );
//     }

//     if (!resume.data) {
//         return (
//             <div className="space-y-5">
//                 <div className="h-20 animate-pulse rounded-2xl bg-slate-200" />
//                 <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
//                     <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
//                     <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
//                 </div>
//             </div>
//         );
//     }

//     return (
//         <AttemptRunner
//             key={resume.data.data.attemptId}
//             quizId={quizId}
//             title={quiz.data?.data?.title ?? "Quiz"}
//             attempt={resume.data.data}
//         />
//     );
// }

// function ErrorBox({
//     title,
//     message,
//     onRetry,
// }: {
//     title: string;
//     message: string;
//     onRetry: () => void;
// }) {
//     const router = useRouter();

//     return (
//         <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
//             <AlertCircle className="size-8 text-red-600" />
//             <h1 className="mt-3 text-xl font-semibold text-red-700">{title}</h1>
//             <p className="mt-2 max-w-md text-sm text-red-600">{message}</p>

//             <div className="mt-5 flex gap-2">
//                 <Button
//                     type="button"
//                     variant="outline"
//                     onClick={() => router.push("/quiz-portal")}
//                 >
//                     Back to Quiz Portal
//                 </Button>
//                 <Button
//                     type="button"
//                     onClick={onRetry}
//                     className="bg-[#007FAE] hover:bg-[#17364D]"
//                 >
//                     <RefreshCw className="mr-2 size-4" />
//                     Try Again
//                 </Button>
//             </div>
//         </div>
//     );
// }

// /* ------------------------------ runner ------------------------------ */

// function AttemptRunner({
//     quizId,
//     title,
//     attempt,
// }: {
//     quizId: string;
//     title: string;
//     attempt: ResumedAttempt;
// }) {
//     const router = useRouter();
//     const { attemptId, questions, savedAnswers, deadline } = attempt;

//     const { answers, current, setAnswer, setCurrent, clear } = useAttemptDraft(
//         attemptId,
//         questions,
//         savedAnswers,
//     );

//     const [view, setView] = useState<"question" | "review">("question");
//     const [submitError, setSubmitError] = useState<string | null>(null);
//     const [done, setDone] = useState(false);

//     const submitMutation = useSubmitQuizAttempt();
//     const saveTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

//     const question = questions[current];
//     const isLast = current === questions.length - 1;
//     const answeredCount = questions.filter(
//         (q) => (answers[q.id]?.length ?? 0) > 0,
//     ).length;

//     /* ---- answering ---- */

//     const updateAnswer = (questionId: string, next: string[]) => {
//         // 1) instantly into state + localStorage
//         setAnswer(questionId, next);

//         // 2) quietly to the backend a moment later, so the server copy stays close
//         //    to the screen (it grades from its own copy, and refuses late saves)
//         clearTimeout(saveTimers.current[questionId]);
//         saveTimers.current[questionId] = setTimeout(() => {
//             saveQuizAnswer(attemptId, questionId, next).catch(() => { });
//         }, 800);
//     };

//     const choose = (optionId: string) => {
//         const prev = answers[question.id] ?? [];

//         if (question.type === "SINGLE_CHOICE") {
//             updateAnswer(question.id, [optionId]);
//         } else {
//             updateAnswer(
//                 question.id,
//                 prev.includes(optionId)
//                     ? prev.filter((id) => id !== optionId)
//                     : [...prev, optionId],
//             );
//         }
//     };

//     /* ---- navigation ---- */

//     const jumpTo = (index: number) => {
//         setCurrent(index);
//         setView("question");
//     };

//     /* ---- submit ---- */

//     const submit = (auto = false) => {
//         if (submitMutation.isPending || done) return;

//         setSubmitError(null);
//         Object.values(saveTimers.current).forEach(clearTimeout);

//         submitMutation.mutate(
//             {
//                 attemptId,
//                 questionIds: questions.map((q) => q.id),
//                 answers,
//                 ignoreSyncErrors: auto,
//             },
//             {
//                 onSuccess: () => {
//                     clear(); // remove the draft from localStorage
//                     setDone(true);
//                 },
//                 onError: (e) => {
//                     setView("review");
//                     setSubmitError(
//                         getErrorMessage(
//                             e,
//                             "Could not submit the quiz. Your answers are saved on this device, please try again.",
//                         ),
//                     );
//                 },
//             },
//         );
//     };

//     /* ---- countdown + auto submit ---- */

//     const endTime = new Date(deadline).getTime();
//     const [remaining, setRemaining] = useState(() => endTime - Date.now());
//     const expiredRef = useRef(false);
//     const submitRef = useRef(submit);
//     submitRef.current = submit;

//     useEffect(() => {
//         if (!Number.isFinite(endTime)) return;

//         const id = window.setInterval(() => {
//             const left = endTime - Date.now();
//             setRemaining(left);

//             if (left <= 0 && !expiredRef.current) {
//                 expiredRef.current = true;
//                 submitRef.current(true);
//             }
//         }, 1000);

//         return () => window.clearInterval(id);
//     }, [endTime]);

//     const lowTime = Number.isFinite(remaining) && remaining <= 5 * 60 * 1000;

//     /* ---- finished ---- */

//     if (done) {
//         return (
//             <div className="mx-auto flex min-h-80 max-w-xl flex-col items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
//                 <CheckCircle2 className="size-12 text-emerald-600" />
//                 <h1 className="mt-4 text-2xl font-bold text-[#17364D]">
//                     Quiz submitted
//                 </h1>
//                 <p className="mt-2 text-sm text-slate-600">
//                     Your answers have been recorded for{" "}
//                     <span className="font-semibold">{title}</span>.
//                 </p>
//                 <Button
//                     type="button"
//                     onClick={() => router.push("/quiz-portal")}
//                     className="mt-6 bg-[#007FAE] hover:bg-[#17364D]"
//                 >
//                     Back to Quiz Portal
//                 </Button>
//             </div>
//         );
//     }

//     /* ---- render ---- */

//     return (
//         <div className="space-y-5">
//             {/* Header */}
//             <section className="rounded-2xl bg-gradient-to-r from-[#17364D] to-[#00AEEF] p-5 text-white shadow-sm sm:p-6">
//                 <div className="flex flex-wrap items-center justify-between gap-4">
//                     <div className="min-w-0">
//                         <p className="text-xs font-semibold uppercase tracking-wide text-white/75">
//                             Attempt {attempt.attemptNumber}
//                         </p>
//                         <h1 className="mt-1 truncate text-xl font-bold sm:text-2xl">
//                             {title}
//                         </h1>
//                     </div>

//                     <div
//                         className={`flex items-center gap-2 rounded-xl border px-4 py-2 ${lowTime
//                             ? "border-red-200 bg-red-500/90"
//                             : "border-white/20 bg-white/10"
//                             }`}
//                     >
//                         <Clock3 className="size-4" />
//                         <span className="font-mono text-lg font-semibold tabular-nums">
//                             {Number.isFinite(remaining)
//                                 ? formatRemaining(remaining)
//                                 : "--:--"}
//                         </span>
//                     </div>
//                 </div>

//                 <div className="mt-4">
//                     <div className="mb-1.5 flex justify-between text-xs text-white/80">
//                         <span>
//                             {view === "review"
//                                 ? "Review"
//                                 : `Question ${current + 1} of ${questions.length}`}
//                         </span>
//                         <span>
//                             {answeredCount}/{questions.length} answered
//                         </span>
//                     </div>
//                     <div className="h-1.5 overflow-hidden rounded-full bg-white/20">
//                         <div
//                             className="h-full rounded-full bg-white transition-all"
//                             style={{
//                                 width: `${(answeredCount / questions.length) * 100}%`,
//                             }}
//                         />
//                     </div>
//                 </div>
//             </section>

//             <div className="grid items-start gap-5 lg:grid-cols-[1fr_280px]">
//                 {/* Main column */}
//                 <div>
//                     {view === "review" ? (
//                         <ReviewPanel
//                             questions={questions}
//                             answers={answers}
//                             submitting={submitMutation.isPending}
//                             error={submitError}
//                             onEdit={jumpTo}
//                             onSubmit={() => submit(false)}
//                         />
//                     ) : (
//                         <Card className="border-slate-200 shadow-sm">
//                             <CardContent className="space-y-6 p-5 sm:p-6">
//                                 <div className="flex flex-wrap items-center justify-between gap-2">
//                                     <span className="text-sm font-semibold text-[#007FAE]">
//                                         Question {current + 1}
//                                     </span>

//                                     <div className="flex flex-wrap gap-2">
//                                         <Badge
//                                             variant="outline"
//                                             className="border-slate-200 bg-slate-50 text-slate-700"
//                                         >
//                                             {Number(question.marks)}{" "}
//                                             {Number(question.marks) === 1 ? "mark" : "marks"}
//                                         </Badge>
//                                         {question.isRequired && (
//                                             <Badge
//                                                 variant="outline"
//                                                 className="border-red-200 bg-red-50 text-red-700"
//                                             >
//                                                 Required
//                                             </Badge>
//                                         )}
//                                     </div>
//                                 </div>

//                                 <div>
//                                     <h2 className="whitespace-pre-wrap text-lg font-semibold leading-7 text-[#17364D]">
//                                         {question.questionText}
//                                     </h2>
//                                     <p className="mt-1 text-sm text-slate-500">
//                                         {question.type === "SINGLE_CHOICE"
//                                             ? "Select one answer."
//                                             : "Select all that apply."}
//                                     </p>
//                                 </div>

//                                 <div className="space-y-3" role={question.type === "SINGLE_CHOICE" ? "radiogroup" : "group"}>
//                                     {question.options.map((option) => {
//                                         const checked =
//                                             answers[question.id]?.includes(option.id) ?? false;

//                                         return (
//                                             <label
//                                                 key={option.id}
//                                                 className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm transition ${checked
//                                                     ? "border-[#00AEEF] bg-[#00AEEF]/5 text-slate-900"
//                                                     : "border-slate-200 text-slate-700 hover:border-[#00AEEF]/50 hover:bg-slate-50"
//                                                     }`}
//                                             >
//                                                 <input
//                                                     type={
//                                                         question.type === "SINGLE_CHOICE"
//                                                             ? "radio"
//                                                             : "checkbox"
//                                                     }
//                                                     name={`question-${question.id}`}
//                                                     className="mt-0.5 size-4 shrink-0 accent-[#00AEEF]"
//                                                     checked={checked}
//                                                     onChange={() => choose(option.id)}
//                                                 />
//                                                 <span>{option.optionText}</span>
//                                             </label>
//                                         );
//                                     })}
//                                 </div>

//                                 {(answers[question.id]?.length ?? 0) > 0 && (
//                                     <button
//                                         type="button"
//                                         onClick={() => updateAnswer(question.id, [])}
//                                         className="text-sm text-slate-500 underline-offset-2 hover:text-red-600 hover:underline"
//                                     >
//                                         Clear answer
//                                     </button>
//                                 )}

//                                 {/* Previous / Next */}
//                                 <div className="flex items-center justify-between border-t border-slate-100 pt-5">
//                                     <Button
//                                         type="button"
//                                         variant="outline"
//                                         onClick={() => setCurrent(current - 1)}
//                                         isDisabled={current === 0}
//                                     >
//                                         <ArrowLeft className="mr-2 size-4" />
//                                         Previous
//                                     </Button>

//                                     {isLast ? (
//                                         <Button
//                                             type="button"
//                                             onClick={() => setView("review")}
//                                             className="bg-[#F58220] text-white hover:bg-[#df7015]"
//                                         >
//                                             <ClipboardCheck className="mr-2 size-4" />
//                                             Review answers
//                                         </Button>
//                                     ) : (
//                                         <Button
//                                             type="button"
//                                             onClick={() => setCurrent(current + 1)}
//                                             className="bg-[#007FAE] text-white hover:bg-[#17364D]"
//                                         >
//                                             Next
//                                             <ArrowRight className="ml-2 size-4" />
//                                         </Button>
//                                     )}
//                                 </div>
//                             </CardContent>
//                         </Card>
//                     )}
//                 </div>

//                 {/* Navigator */}
//                 <aside className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-4">
//                     <QuestionPalette
//                         questions={questions}
//                         answers={answers}
//                         current={current}
//                         showCurrent={view === "question"}
//                         onJump={jumpTo}
//                     />

//                     <Button
//                         type="button"
//                         variant={view === "review" ? "default" : "outline"}
//                         onClick={() => setView("review")}
//                         className="w-full"
//                     >
//                         <ClipboardCheck className="mr-2 size-4" />
//                         Review &amp; submit
//                     </Button>
//                 </aside>
//             </div>
//         </div>
//     );
// }
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    ClipboardCheck,
    Clock3,
    RefreshCw,
    ShieldAlert,
} from "lucide-react";

import { saveQuizAnswer } from "@/api/quiz-attempt.api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAttemptDraft } from "@/hooks/use-attempt-draft";

import {
    useResumeQuizAttempt,
    useStartQuizAttempt,
    useStudentQuiz,
    useSubmitQuizAttempt,
} from "@/hooks/quiz-attempt.hooks";
import type { ResumedAttempt } from "@/types/quiz-attempt.types";

import QuestionPalette from "./question-palette";
import ReviewPanel from "./review-panel";
import TabSwitchWarning from "./tab-switch-warning";
import { useTabSwitchGuard } from "./use-tab-switch-guard";

/* ------------------------------ helpers ------------------------------ */

function getErrorMessage(e: unknown, fallback: string) {
    const err = e as any;
    return (
        err?.response?.data?.message ?? // axios-style
        err?.data?.message ?? // client that attaches the parsed body
        err?.message ?? // plain Error
        fallback
    );
}

function formatRemaining(ms: number) {
    const total = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const mm = String(m).padStart(2, "0");
    const ss = String(s).padStart(2, "0");
    return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

// Why the quiz was submitted
type SubmitMode = "manual" | "timeout" | "tab-switch";

const TAB_GRACE_SECONDS = 5;

/* ------------------------------ loader ------------------------------ */

export default function QuizAttemptView({ quizId }: { quizId: string }) {
    const start = useStartQuizAttempt();
    const startedRef = useRef(false);

    // Start (or continue) the attempt once. The backend returns the existing
    // IN_PROGRESS attempt, so a page reload lands on the same attempt id and
    // therefore the same localStorage draft.
    useEffect(() => {
        if (startedRef.current) return;
        startedRef.current = true;
        start.mutate(quizId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [quizId]);

    const attemptId = start.data?.data?.id;
    const resume = useResumeQuizAttempt(attemptId);
    const quiz = useStudentQuiz(quizId);

    if (start.isError) {
        return (
            <ErrorBox
                title="Unable to start the quiz"
                message={getErrorMessage(start.error, "Please try again.")}
                onRetry={() => start.mutate(quizId)}
            />
        );
    }

    if (resume.isError) {
        return (
            <ErrorBox
                title="Unable to load your attempt"
                message={getErrorMessage(resume.error, "Please try again.")}
                onRetry={() => resume.refetch()}
            />
        );
    }

    if (!resume.data) {
        return (
            <div className="space-y-5">
                <div className="h-20 animate-pulse rounded-2xl bg-slate-200" />
                <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
                    <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
                    <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
                </div>
            </div>
        );
    }

    return (
        <AttemptRunner
            key={resume.data.data.attemptId}
            quizId={quizId}
            title={quiz.data?.data?.title ?? "Quiz"}
            attempt={resume.data.data}
        />
    );
}

function ErrorBox({
    title,
    message,
    onRetry,
}: {
    title: string;
    message: string;
    onRetry: () => void;
}) {
    const router = useRouter();

    return (
        <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <AlertCircle className="size-8 text-red-600" />
            <h1 className="mt-3 text-xl font-semibold text-red-700">{title}</h1>
            <p className="mt-2 max-w-md text-sm text-red-600">{message}</p>

            <div className="mt-5 flex gap-2">
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push("/quiz-portal")}
                >
                    Back to Quiz Portal
                </Button>
                <Button
                    type="button"
                    onClick={onRetry}
                    className="bg-[#007FAE] hover:bg-[#17364D]"
                >
                    <RefreshCw className="mr-2 size-4" />
                    Try Again
                </Button>
            </div>
        </div>
    );
}

/* ------------------------------ runner ------------------------------ */

function AttemptRunner({
    quizId,
    title,
    attempt,
}: {
    quizId: string;
    title: string;
    attempt: ResumedAttempt;
}) {
    const router = useRouter();
    const { attemptId, questions, savedAnswers, deadline } = attempt;

    const { answers, current, setAnswer, setCurrent, clear } = useAttemptDraft(
        attemptId,
        questions,
        savedAnswers,
    );

    const [view, setView] = useState<"question" | "review">("question");
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [done, setDone] = useState(false);
    const [submitReason, setSubmitReason] = useState<SubmitMode>("manual");

    const submitMutation = useSubmitQuizAttempt();
    const saveTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

    const question = questions[current];
    const isLast = current === questions.length - 1;
    const answeredCount = questions.filter(
        (q) => (answers[q.id]?.length ?? 0) > 0,
    ).length;

    /* ---- answering ---- */

    const updateAnswer = (questionId: string, next: string[]) => {
        // 1) instantly into state + localStorage
        setAnswer(questionId, next);

        // 2) quietly to the backend a moment later, so the server copy stays close
        //    to the screen (it grades from its own copy, and refuses late saves)
        clearTimeout(saveTimers.current[questionId]);
        saveTimers.current[questionId] = setTimeout(() => {
            saveQuizAnswer(attemptId, questionId, next).catch(() => { });
        }, 800);
    };

    const choose = (optionId: string) => {
        const prev = answers[question.id] ?? [];

        if (question.type === "SINGLE_CHOICE") {
            updateAnswer(question.id, [optionId]);
        } else {
            updateAnswer(
                question.id,
                prev.includes(optionId)
                    ? prev.filter((id) => id !== optionId)
                    : [...prev, optionId],
            );
        }
    };

    /* ---- navigation ---- */

    const jumpTo = (index: number) => {
        setCurrent(index);
        setView("question");
    };

    /* ---- submit ---- */

    const submit = (mode: SubmitMode = "manual") => {
        if (submitMutation.isPending || done) return;

        setSubmitError(null);
        Object.values(saveTimers.current).forEach(clearTimeout);

        submitMutation.mutate(
            {
                attemptId,
                questionIds: questions.map((q) => q.id),
                answers,
                // only a timed-out attempt may ignore failed saves (the server
                // refuses late saves). Tab-switch submits stay strict.
                ignoreSyncErrors: mode === "timeout",
            },
            {
                onSuccess: () => {
                    setSubmitReason(mode);
                    clear(); // remove the draft from localStorage
                    setDone(true);
                },
                onError: (e) => {
                    setView("review");
                    setSubmitError(
                        getErrorMessage(
                            e,
                            "Could not submit the quiz. Your answers are saved on this device, please try again.",
                        ),
                    );
                },
            },
        );
    };

    /* ---- countdown + auto submit ---- */

    const endTime = new Date(deadline).getTime();
    const [remaining, setRemaining] = useState(() => endTime - Date.now());
    const expiredRef = useRef(false);
    const submitRef = useRef(submit);
    submitRef.current = submit;

    useEffect(() => {
        if (!Number.isFinite(endTime)) return;

        const id = window.setInterval(() => {
            const left = endTime - Date.now();
            setRemaining(left);

            if (left <= 0 && !expiredRef.current) {
                expiredRef.current = true;
                submitRef.current("timeout");
            }
        }, 1000);

        return () => window.clearInterval(id);
    }, [endTime]);

    const lowTime = Number.isFinite(remaining) && remaining <= 5 * 60 * 1000;

    /* ---- anti-cheat: leaving the quiz window ---- */

    const guard = useTabSwitchGuard({
        enabled: !done && !submitMutation.isPending,
        graceSeconds: TAB_GRACE_SECONDS,
        onExpire: () => submitRef.current("tab-switch"),
    });

    /* ---- finished ---- */

    if (done) {
        return (
            <div className="mx-auto flex min-h-80 max-w-xl flex-col items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
                <CheckCircle2 className="size-12 text-emerald-600" />
                <h1 className="mt-4 text-2xl font-bold text-[#17364D]">
                    Quiz submitted
                </h1>
                <p className="mt-2 text-sm text-slate-600">
                    Your answers have been recorded for{" "}
                    <span className="font-semibold">{title}</span>.
                </p>

                {submitReason === "tab-switch" && (
                    <p className="mt-3 rounded-lg bg-amber-100 px-3 py-2 text-sm text-amber-800">
                        Your quiz was submitted automatically because you left the quiz
                        window for more than {TAB_GRACE_SECONDS} seconds.
                    </p>
                )}

                {submitReason === "timeout" && (
                    <p className="mt-3 rounded-lg bg-amber-100 px-3 py-2 text-sm text-amber-800">
                        Your quiz was submitted automatically because time ran out.
                    </p>
                )}
                <Button
                    type="button"
                    onClick={() => router.push("/quiz-portal")}
                    className="mt-6 bg-[#007FAE] hover:bg-[#17364D]"
                >
                    Back to Quiz Portal
                </Button>
            </div>
        );
    }

    /* ---- render ---- */

    return (
        <div className="space-y-5">
            <TabSwitchWarning
                secondsLeft={guard.secondsLeft}
                totalSeconds={TAB_GRACE_SECONDS}
            />

            {/* Header */}
            <section className="rounded-2xl bg-gradient-to-r from-[#17364D] to-[#00AEEF] p-5 text-white shadow-sm sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wide text-white/75">
                            Attempt {attempt.attemptNumber}
                        </p>
                        <h1 className="mt-1 truncate text-xl font-bold sm:text-2xl">
                            {title}
                        </h1>
                    </div>

                    <div
                        className={`flex items-center gap-2 rounded-xl border px-4 py-2 ${lowTime
                            ? "border-red-200 bg-red-500/90"
                            : "border-white/20 bg-white/10"
                            }`}
                    >
                        <Clock3 className="size-4" />
                        <span className="font-mono text-lg font-semibold tabular-nums">
                            {Number.isFinite(remaining)
                                ? formatRemaining(remaining)
                                : "--:--"}
                        </span>
                    </div>
                </div>

                <div className="mt-4">
                    <div className="mb-1.5 flex justify-between text-xs text-white/80">
                        <span>
                            {view === "review"
                                ? "Review"
                                : `Question ${current + 1} of ${questions.length}`}
                        </span>
                        <span>
                            {answeredCount}/{questions.length} answered
                        </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/20">
                        <div
                            className="h-full rounded-full bg-white transition-all"
                            style={{
                                width: `${(answeredCount / questions.length) * 100}%`,
                            }}
                        />
                    </div>
                </div>
            </section>

            <p
                className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-sm ${guard.awayCount > 0
                    ? "border-amber-200 bg-amber-50 text-amber-800"
                    : "border-slate-200 bg-white text-slate-600"
                    }`}
            >
                <ShieldAlert className="mt-0.5 size-4 shrink-0" />
                <span>
                    {guard.awayCount > 0 &&
                        `You left the quiz window ${guard.awayCount} time${guard.awayCount > 1 ? "s" : ""}. `}
                    Stay on this page. Leaving the tab or window for more than{" "}
                    {TAB_GRACE_SECONDS} seconds submits your quiz automatically.
                </span>
            </p>

            <div className="grid items-start gap-5 lg:grid-cols-[1fr_280px]">
                {/* Main column */}
                <div>
                    {view === "review" ? (
                        <ReviewPanel
                            questions={questions}
                            answers={answers}
                            submitting={submitMutation.isPending}
                            error={submitError}
                            onEdit={jumpTo}
                            onSubmit={() => submit("manual")}
                        />
                    ) : (
                        <Card className="border-slate-200 shadow-sm">
                            <CardContent className="space-y-6 p-5 sm:p-6">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-sm font-semibold text-[#007FAE]">
                                        Question {current + 1}
                                    </span>

                                    <div className="flex flex-wrap gap-2">
                                        <Badge
                                            variant="outline"
                                            className="border-slate-200 bg-slate-50 text-slate-700"
                                        >
                                            {Number(question.marks)}{" "}
                                            {Number(question.marks) === 1 ? "mark" : "marks"}
                                        </Badge>
                                        {question.isRequired && (
                                            <Badge
                                                variant="outline"
                                                className="border-red-200 bg-red-50 text-red-700"
                                            >
                                                Required
                                            </Badge>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <h2 className="whitespace-pre-wrap text-lg font-semibold leading-7 text-[#17364D]">
                                        {question.questionText}
                                    </h2>
                                    <p className="mt-1 text-sm text-slate-500">
                                        {question.type === "SINGLE_CHOICE"
                                            ? "Select one answer."
                                            : "Select all that apply."}
                                    </p>
                                </div>

                                <div className="space-y-3" role={question.type === "SINGLE_CHOICE" ? "radiogroup" : "group"}>
                                    {question.options.map((option) => {
                                        const checked =
                                            answers[question.id]?.includes(option.id) ?? false;

                                        return (
                                            <label
                                                key={option.id}
                                                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm transition ${checked
                                                    ? "border-[#00AEEF] bg-[#00AEEF]/5 text-slate-900"
                                                    : "border-slate-200 text-slate-700 hover:border-[#00AEEF]/50 hover:bg-slate-50"
                                                    }`}
                                            >
                                                <input
                                                    type={
                                                        question.type === "SINGLE_CHOICE"
                                                            ? "radio"
                                                            : "checkbox"
                                                    }
                                                    name={`question-${question.id}`}
                                                    className="mt-0.5 size-4 shrink-0 accent-[#00AEEF]"
                                                    checked={checked}
                                                    onChange={() => choose(option.id)}
                                                />
                                                <span>{option.optionText}</span>
                                            </label>
                                        );
                                    })}
                                </div>

                                {(answers[question.id]?.length ?? 0) > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => updateAnswer(question.id, [])}
                                        className="text-sm text-slate-500 underline-offset-2 hover:text-red-600 hover:underline"
                                    >
                                        Clear answer
                                    </button>
                                )}

                                {/* Previous / Next */}
                                <div className="flex items-center justify-between border-t border-slate-100 pt-5">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setCurrent(current - 1)}
                                        isDisabled={current === 0}
                                    >
                                        <ArrowLeft className="mr-2 size-4" />
                                        Previous
                                    </Button>

                                    {isLast ? (
                                        <Button
                                            type="button"
                                            onClick={() => setView("review")}
                                            className="bg-[#F58220] text-white hover:bg-[#df7015]"
                                        >
                                            <ClipboardCheck className="mr-2 size-4" />
                                            Review answers
                                        </Button>
                                    ) : (
                                        <Button
                                            type="button"
                                            onClick={() => setCurrent(current + 1)}
                                            className="bg-[#007FAE] text-white hover:bg-[#17364D]"
                                        >
                                            Next
                                            <ArrowRight className="ml-2 size-4" />
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* Navigator */}
                <aside className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-4">
                    <QuestionPalette
                        questions={questions}
                        answers={answers}
                        current={current}
                        showCurrent={view === "question"}
                        onJump={jumpTo}
                    />

                    <Button
                        type="button"
                        variant={view === "review" ? "default" : "outline"}
                        onClick={() => setView("review")}
                        className="w-full"
                    >
                        <ClipboardCheck className="mr-2 size-4" />
                        Review &amp; submit
                    </Button>
                </aside>
            </div>
        </div>
    );
}