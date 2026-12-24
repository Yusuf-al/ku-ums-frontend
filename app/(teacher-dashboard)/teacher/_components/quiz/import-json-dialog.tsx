"use client";

import { useDeferredValue, useMemo, useState } from "react";
import {
    AlertCircle,
    CheckCircle2,
    ClipboardCopy,
    FileJson,
    Upload,
    Wand2,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import Modal from "./modal";
import { inputClass, type DraftQuestion } from "./question-editor";
import {
    parseQuestionJson,
    SAMPLE_JSON,
    stripFences,
} from "./question-json";

interface Props {
    onImported: (drafts: DraftQuestion[]) => void;
    disabled?: boolean;
}

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB
const MAX_SHOWN_ERRORS = 8;

export default function ImportJsonDialog({ onImported, disabled }: Props) {
    const [open, setOpen] = useState(false);
    const [text, setText] = useState("");
    const [fileError, setFileError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const [copyFailed, setCopyFailed] = useState(false);

    // Live validation (deferred so typing stays smooth with big files)
    const deferred = useDeferredValue(text);
    const result = useMemo(() => parseQuestionJson(deferred), [deferred]);
    const checking = deferred !== text;

    const canConvert = !checking && result.status === "valid";

    /* ---- actions ---- */

    const close = () => {
        setOpen(false);
        setFileError(null);
    };

    const handleFile = async (file: File | undefined) => {
        setFileError(null);
        if (!file) return;

        if (!/\.json$/i.test(file.name)) {
            return setFileError("Only .json files are supported");
        }
        if (file.size > MAX_FILE_SIZE) {
            return setFileError("File is too large (max 2 MB)");
        }

        try {
            setText(await file.text());
        } catch {
            setFileError("Could not read the file");
        }
    };

    const copyTemplate = async () => {
        setCopyFailed(false);
        try {
            await navigator.clipboard.writeText(SAMPLE_JSON);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopyFailed(true);
        }
    };

    const prettify = () => {
        try {
            setText(JSON.stringify(JSON.parse(stripFences(text)), null, 2));
        } catch {
            // not valid JSON yet, the status panel already explains why
        }
    };

    const convert = () => {
        if (!canConvert) return;
        onImported(result.questions);
        setOpen(false);
        setText("");
    };

    const shownErrors = result.errors.slice(0, MAX_SHOWN_ERRORS);
    const hiddenErrors = result.errors.length - shownErrors.length;

    return (
        <>
            <Button
                type="button"
                variant="outline"
                className="rounded-lg"
                onClick={() => setOpen(true)}
                isDisabled={disabled}
            >
                <FileJson className="mr-2 h-4 w-4" />
                Import from JSON
            </Button>

            <Modal
                open={open}
                onClose={close}
                maxWidth="max-w-3xl"
                title="Import questions from JSON"
                description="Paste JSON or upload a .json file. The questions load into the builder, where you can edit them before saving."
                footer={
                    <>
                        <Button type="button" variant="outline" onClick={close}>
                            Cancel
                        </Button>
                        <Button type="button" onClick={convert} isDisabled={!canConvert}>
                            <Wand2 className="mr-2 h-4 w-4" />
                            {canConvert
                                ? `Convert / Load ${result.questions.length} question${result.questions.length > 1 ? "s" : ""}`
                                : "Convert / Load Questions"}
                        </Button>
                    </>
                }
            >
                <div className="space-y-4">
                    {/* Toolbar */}
                    <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex cursor-pointer items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                            <Upload className="mr-2 h-4 w-4" />
                            Upload .json file
                            <input
                                type="file"
                                accept=".json,application/json"
                                className="hidden"
                                onChange={(e) => {
                                    handleFile(e.target.files?.[0]);
                                    e.target.value = ""; // allow re-selecting the same file
                                }}
                            />
                        </label>

                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="rounded-lg"
                            onClick={prettify}
                            isDisabled={result.status === "syntax" || result.status === "empty"}
                        >
                            Format JSON
                        </Button>

                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="rounded-lg"
                            onClick={() => setText(SAMPLE_JSON)}
                        >
                            Load sample
                        </Button>

                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="rounded-lg"
                            onClick={copyTemplate}
                        >
                            <ClipboardCopy className="mr-1.5 h-4 w-4" />
                            {copied ? "Copied!" : "Copy template"}
                        </Button>
                    </div>

                    {copyFailed && (
                        <p className="text-sm text-amber-700">
                            Couldn&apos;t copy automatically. Open &quot;Expected format&quot;
                            below and copy the example manually.
                        </p>
                    )}
                    {fileError && <p className="text-sm text-red-600">{fileError}</p>}

                    {/* Editor */}
                    <textarea
                        rows={14}
                        spellCheck={false}
                        className={`${inputClass} font-mono text-xs leading-5 ${result.status === "syntax" || result.status === "invalid"
                            ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
                            : ""
                            }`}
                        placeholder='Paste your JSON here, e.g. [ { "questionText": "...", "options": [ ... ] } ]'
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        aria-invalid={
                            result.status === "syntax" || result.status === "invalid"
                        }
                    />

                    {/* Live status */}
                    {result.status === "empty" && (
                        <p className="text-sm text-slate-500">
                            Waiting for JSON. Paste it above or upload a file.
                        </p>
                    )}

                    {!checking && result.status === "valid" && (
                        <p className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            Valid JSON. {result.questions.length} question
                            {result.questions.length > 1 ? "s" : ""} ready to load.
                        </p>
                    )}

                    {!checking &&
                        (result.status === "syntax" || result.status === "invalid") && (
                            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                                <p className="flex items-center gap-2 font-medium">
                                    <AlertCircle className="h-4 w-4 shrink-0" />
                                    {result.status === "syntax"
                                        ? "JSON syntax error"
                                        : `${result.errors.length} problem${result.errors.length > 1 ? "s" : ""} found`}
                                </p>
                                <ul className="mt-2 list-disc space-y-1 pl-6">
                                    {shownErrors.map((err, i) => (
                                        <li key={i}>{err}</li>
                                    ))}
                                </ul>
                                {hiddenErrors > 0 && (
                                    <p className="mt-2 pl-6">...and {hiddenErrors} more.</p>
                                )}
                            </div>
                        )}

                    {/* Format help */}
                    <details className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
                        <summary className="cursor-pointer font-medium text-slate-700">
                            Expected format
                        </summary>

                        <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-600">
                            <li>
                                The JSON is an array of questions, and each one has{" "}
                                <code>questionText</code> and <code>options</code>.
                            </li>
                            <li>
                                <code>type</code> is <code>SINGLE_CHOICE</code> or{" "}
                                <code>MULTIPLE_CHOICE</code>. If you leave it out, it&apos;s
                                worked out from the correct options.
                            </li>
                            <li>
                                <code>marks</code> is optional (default 1).{" "}
                                <code>isRequired</code> is optional (default true).
                            </li>
                            <li>
                                Each option has <code>optionText</code> and <code>isCorrect</code>.{" "}
                                <code>displayOrder</code> is optional and ignored. Options keep the
                                order you write them in.
                            </li>
                            <li>
                                Single choice needs exactly one correct option, multiple choice
                                at least one.
                            </li>
                            <li>
                                <code>displayOrder</code> is optional on questions too. Questions
                                keep their order in the array.
                            </li>
                        </ul>

                        <pre className="mt-3 max-h-64 overflow-auto rounded-lg bg-slate-900 p-3 text-xs leading-5 text-slate-100">
                            {SAMPLE_JSON}
                        </pre>
                    </details>
                </div>
            </Modal>
        </>
    );
}