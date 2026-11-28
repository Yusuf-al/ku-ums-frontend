"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useQueryFilter } from "@/hooks/queries.hook";

const DEBOUNCE_MS = 400;

export function StudentSearch() {
    const { getQuery, updateQuery } = useQueryFilter();

    const urlValue = getQuery("searchTerm") ?? "";

    // Local state keeps typing instant; the URL (and API call) updates after a short pause
    const [value, setValue] = useState(urlValue);
    const lastPushed = useRef(urlValue);

    // Sync from the URL when it changes externally (e.g. the Reset button)
    useEffect(() => {
        if (urlValue !== lastPushed.current) {
            lastPushed.current = urlValue;
            setValue(urlValue);
        }
    }, [urlValue]);

    // Debounced push to the URL
    useEffect(() => {
        if (value === lastPushed.current) return;

        const timer = setTimeout(() => {
            lastPushed.current = value;
            updateQuery("searchTerm", value.trim() ? value : null);
        }, DEBOUNCE_MS);

        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value]);

    const clear = () => {
        lastPushed.current = "";
        setValue("");
        updateQuery("searchTerm", null);
    };

    return (
        <div className="group relative w-full">
            <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400 transition-colors duration-200 group-focus-within:text-[#00AEEF]"
            />

            <Input
                value={value}
                onChange={(event) => setValue(event.target.value)}
                onKeyDown={(event) => {
                    if (event.key === "Escape" && value) {
                        event.preventDefault();
                        clear();
                    }
                }}
                type="search"
                placeholder="Search by name, email, student ID or discipline"
                aria-label="Search students"
                autoComplete="off"
                className="h-12 rounded-xl border-slate-200 bg-slate-50/60 pl-11 pr-12 text-sm text-slate-800 shadow-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 hover:bg-white focus-visible:border-[#00AEEF] focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-[#00AEEF]/10 [&::-webkit-search-cancel-button]:hidden"
            />

            {value ? (
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={clear}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 h-8 w-8 -translate-y-1/2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                    <X className="h-4 w-4" />
                </Button>
            ) : (
                <kbd
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3.5 top-1/2 hidden -translate-y-1/2 select-none items-center rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400 sm:inline-flex"
                >
                    Search
                </kbd>
            )}
        </div>
    );
}