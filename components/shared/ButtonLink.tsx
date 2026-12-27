"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import type { VariantProps } from "class-variance-authority";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ButtonLinkProps = ComponentProps<typeof Link> &
    VariantProps<typeof buttonVariants>;

/** A link that looks like a button. Use this instead of a Link inside a Button. */
export default function ButtonLink({
    className,
    variant,
    size,
    ...props
}: ButtonLinkProps) {
    return (
        <Link className={cn(buttonVariants({ variant, size }), className)} {...props} />
    );
}
