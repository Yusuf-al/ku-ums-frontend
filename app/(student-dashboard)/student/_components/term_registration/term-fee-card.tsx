"use client";

import { Suspense, useEffect } from "react";
import { CreditCard, Loader2, ReceiptText } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import PaymentStatusBadge from "@/components/shared/payments/payment-status-badge";
import SlipActions from "@/components/shared/payments/slip-actions";
import SectionCard from "@/components/shared/profile/section-card";
import { Button } from "@/components/ui/button";
import { useMyPayment, usePaymentConfig, useStartPayment } from "@/hooks/payment.hook";
import { formatStatus } from "@/lib/formatStatus";
import { formatTaka } from "@/lib/payment.utils";
import { getApiError } from "@/lib/profile.utils";

/** ?payment=... is where the payment page sends the student back to */
const OUTCOMES: Record<string, () => void> = {
    paid: () => toast.success("Payment received. Your slip is ready."),
    failed: () => toast.error("The payment failed. You can try again."),
    cancelled: () => toast.info("The payment was cancelled. You can pay later."),
    pending: () =>
        toast.info("We are still checking your payment. Refresh this page in a minute."),
};

function usePaymentOutcome() {
    const outcome = useSearchParams().get("payment");
    const pathname = usePathname();
    const router = useRouter();

    useEffect(() => {
        if (!outcome) return;
        // After the toaster is there, and once: the address is cleaned right after
        const timer = setTimeout(() => {
            OUTCOMES[outcome]?.();
            router.replace(pathname, { scroll: false });
        });
        return () => clearTimeout(timer);
    }, [outcome, pathname, router]);
}

/** The student's bill of the current term. Nothing before registering or while payments are off */
export default function TermFeeCard() {
    return (
        <Suspense>
            <FeeCard />
        </Suspense>
    );
}

function FeeCard() {
    usePaymentOutcome();
    const { canPayOnline } = usePaymentConfig();
    const { data: bill } = useMyPayment();
    const { mutateAsync: startPayment, isPending, isSuccess } = useStartPayment();

    if (!bill) return null;

    const isActive =
        bill.registrationStatus === "PENDING" || bill.registrationStatus === "APPROVED";
    if (bill.status === "UNPAID" && !isActive) return null;

    const handlePay = async () => {
        try {
            const { data } = await startPayment();
            window.location.assign(data.paymentUrl);
        } catch (error) {
            toast.error(getApiError(error, "The payment page could not be opened."));
        }
    };

    return (
        <SectionCard
            icon={ReceiptText}
            title="Term fee"
            description={`${bill.termName} (${bill.academicSession}) · ${bill.credits} credits`}
            action={<PaymentStatusBadge status={bill.status} />}
        >
            <dl className="divide-y divide-border text-sm">
                {bill.feeItems.map((item) => (
                    <div key={item.label} className="flex justify-between gap-4 py-2">
                        <dt className="text-muted-foreground">{item.label}</dt>
                        <dd className="tabular-nums text-foreground">{formatTaka(item.amount)}</dd>
                    </div>
                ))}
                <div className="flex justify-between gap-4 py-3 text-base font-bold text-foreground">
                    <dt>Total</dt>
                    <dd className="tabular-nums">{formatTaka(bill.amount)}</dd>
                </div>
            </dl>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-5 text-muted-foreground">
                    Registration:{" "}
                    {bill.registrationStatus ? formatStatus(bill.registrationStatus) : "-"}.{" "}
                    {bill.status === "PAID"
                        ? "All your slips are in Settings."
                        : canPayOnline
                            ? "Pay with bKash, Nagad, Rocket or a card."
                            : "Online payment is not open yet."}
                </p>

                {bill.status === "PAID" ? (
                    <SlipActions payment={bill} />
                ) : (
                    <Button
                        type="button"
                        onClick={handlePay}
                        // Stays off while the browser leaves for the payment page
                        isDisabled={!canPayOnline || isPending || isSuccess}
                    >
                        {isPending || isSuccess ? <Loader2 className="animate-spin" /> : <CreditCard />}
                        Pay {formatTaka(bill.amount)}
                    </Button>
                )}
            </div>
        </SectionCard>
    );
}
