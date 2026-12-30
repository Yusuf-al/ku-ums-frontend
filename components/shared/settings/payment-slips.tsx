"use client";

import { ReceiptText } from "lucide-react";

import SlipActions from "@/components/shared/payments/slip-actions";
import SectionCard from "@/components/shared/profile/section-card";
import { useMySlips, usePaymentConfig } from "@/hooks/payment.hook";
import { formatMethod, formatPaidAt, formatTaka } from "@/lib/payment.utils";
import { getApiError } from "@/lib/profile.utils";

/** Student settings only: the slips of every paid term, completed ones too */
export default function PaymentSlips() {
    const { enabled } = usePaymentConfig();
    const { data: slips, isPending, error } = useMySlips();

    if (!enabled) return null;

    return (
        <SectionCard
            icon={ReceiptText}
            title="Payment slips"
            description="The registration fees you paid, for this term and earlier terms"
        >
            {isPending && <div className="h-16 animate-pulse rounded-lg bg-muted" />}

            {error && (
                <p className="text-sm text-destructive">
                    {getApiError(error, "Failed to load your payment slips.")}
                </p>
            )}

            {slips?.length === 0 && (
                <p className="text-sm text-muted-foreground">
                    You have no payment slips yet. A slip appears here after you pay a term fee.
                </p>
            )}

            {!!slips?.length && (
                <ul className="divide-y divide-border">
                    {slips.map((slip) => (
                        <li
                            key={slip.id}
                            className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                        >
                            <div>
                                <p className="font-semibold text-foreground">
                                    {slip.termName} ({slip.academicSession})
                                </p>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    {slip.academicYear}, {slip.academicTerm} · {formatMethod(slip.method)} ·{" "}
                                    {formatPaidAt(slip.paidAt)}
                                </p>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className="font-bold tabular-nums text-foreground">
                                    {formatTaka(slip.amount)}
                                </span>
                                <SlipActions payment={slip} />
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </SectionCard>
    );
}
