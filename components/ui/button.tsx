"use client"

import type * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import {
  Button as ButtonPrimitive,
  Link as LinkPrimitive,
  type ButtonProps as ButtonPrimitiveProps,
  type LinkProps as LinkPrimitiveProps,
} from "react-aria-components"

/**
 * The only place where buttons are styled. Pages pick a variant and a size and
 * use className for layout (width, margin) only.
 *
 * default      deep blue, the main action
 * outline      other actions: Cancel, Back, View
 * secondary    light blue, for actions inside a list or a card
 * ghost        toolbar and icon buttons
 * inverse      on the dark banner
 * destructive  confirms something that cannot be undone
 * danger       opens such a confirmation, e.g. Delete in a row
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-none border border-transparent bg-clip-padding text-xs font-semibold tracking-widest whitespace-nowrap uppercase transition-colors outline-none select-none focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-action font-bold text-white hover:bg-action-hover",
        outline:
          "border-border bg-card text-foreground hover:border-primary/40 hover:bg-secondary hover:text-secondary-foreground aria-expanded:bg-secondary",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-primary/15 aria-expanded:bg-primary/15",
        ghost:
          "text-muted-foreground hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
        inverse: "border-white/40 bg-white/10 text-white hover:bg-white/20",
        destructive:
          "bg-destructive font-bold text-white hover:bg-destructive/90 focus-visible:ring-destructive/30 dark:bg-destructive/60",
        danger:
          "border-destructive/30 bg-card text-destructive hover:bg-destructive/10 focus-visible:ring-destructive/30",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 gap-2.5 px-6",
        xs: "h-7 gap-1.5 px-3 text-[11px] [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-2 px-4 text-[11px] [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-11 gap-2.5 px-8",
        icon: "size-10",
        "icon-xs": "size-7 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-9",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: Omit<ButtonPrimitiveProps, "className"> &
  React.RefAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    className?: string
  }) {
  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

function LinkButton({
  className,
  variant = "default",
  size = "default",
  ...props
}: Omit<LinkPrimitiveProps, "className"> &
  VariantProps<typeof buttonVariants> & {
    className?: string
  }) {
  return (
    <LinkPrimitive
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, LinkButton, buttonVariants }
