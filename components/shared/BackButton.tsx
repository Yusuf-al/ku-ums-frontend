"use client";

import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import ButtonLink from "./ButtonLink";

interface BackButtonProps {
    /** Where to go. Without it, onClick decides. */
    href?: string;
    onClick?: () => void;
    children?: ReactNode;
    className?: string;
}

/** The one back button. It stands on its own line above the page title. */
export default function BackButton({
    href,
    onClick,
    children = "Back",
    className,
}: BackButtonProps) {
    const content = (
        <>
            <ArrowLeft />
            {children}
        </>
    );

    if (href) {
        return (
            <ButtonLink href={href} variant="outline" className={className}>
                {content}
            </ButtonLink>
        );
    }

    return (
        <Button type="button" variant="outline" className={className} onClick={onClick}>
            {content}
        </Button>
    );
}
