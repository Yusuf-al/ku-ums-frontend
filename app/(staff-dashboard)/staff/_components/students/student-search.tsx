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
                className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground/70 transition-colors duration-200 group-focus-within:text-primary"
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
                className="bg-muted/50 pl-11 pr-12 duration-200 [&::-webkit-search-cancel-button]:hidden"
            />

            {value ? (
                <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={clear}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 w-8 -translate-y-1/2"
                >
                    <X />
                </Button>
            ) : (
                <kbd
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3.5 top-1/2 hidden -translate-y-1/2 select-none items-center rounded-lg border border-border bg-card px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground/70 sm:inline-flex"
                >
                    Search
                </kbd>
            )}
        </div>
    );
}