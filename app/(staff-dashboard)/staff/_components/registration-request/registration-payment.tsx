import PaymentStatusBadge from "@/components/shared/payments/payment-status-badge";
import SlipActions from "@/components/shared/payments/slip-actions";
import { formatMethod, formatPaidAt, formatTaka } from "@/lib/payment.utils";
import type { IManagedPayment } from "@/types/payment.types";

/** The bill of one registration, for staff */
export default function RegistrationPayment({ payment }: { payment: IManagedPayment | null }) {
    if (!payment) {
        return (
            <p className="rounded-xl bg-muted/50 p-4 text-sm text-muted-foreground">
                No bill. The student registered before online payment was switched on.
            </p>
        );
    }

    const isPaid = payment.status === "PAID";
    const details = [
        ["Paid with", formatMethod(payment.method)],
        ["Paid on", formatPaidAt(payment.paidAt)],
        ["Transaction ID", payment.transactionId ?? "-"],
        ["Slip no.", payment.slipNo],
    ];

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <PaymentStatusBadge status={payment.status} />
                {isPaid ? (
                    <SlipActions payment={payment} />
                ) : (
                    <p className="text-sm text-muted-foreground">The student has not paid yet.</p>
                )}
            </div>

            {payment.needsReview && (
                <p className="text-sm text-amber-600">
                    Check this payment with the bank. It may be paid twice or marked as risky.
                </p>
            )}

            {isPaid && (
                <dl className="grid gap-4 rounded-xl bg-muted/50 p-4 sm:grid-cols-2">
                    {details.map(([label, value]) => (
                        <div key={label} className="space-y-1">
                            <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
                            <dd className="break-words text-sm font-semibold text-foreground">{value}</dd>
                        </div>
                    ))}
                </dl>
            )}

            <div className="flex items-center justify-between gap-4 rounded-lg border bg-muted/50 px-4 py-3 font-bold text-foreground">
                <span>Total amount</span>
                <span className="tabular-nums">{formatTaka(payment.amount)}</span>
            </div>
        </div>
    );
}
