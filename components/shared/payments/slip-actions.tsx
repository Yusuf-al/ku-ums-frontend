"use client";

import { useState } from "react";
import { Download, Eye } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { downloadPaymentSlip, viewPaymentSlip } from "@/lib/paymentSlip.pdf";
import type { ITermPayment } from "@/types/payment.types";

/** View and download the slip of a paid bill as PDF */
export default function SlipActions({ payment }: { payment: ITermPayment }) {
    const [isBusy, setIsBusy] = useState(false);

    const run = async (action: (payment: ITermPayment) => Promise<void>) => {
        setIsBusy(true);
        try {
            await action(payment);
        } catch {
            toast.error("The PDF could not be created. Please try again.");
        } finally {
            setIsBusy(false);
        }
    };

    return (
        <div className="flex gap-2">
            <Button
                size="sm"
                variant="outline"
                isDisabled={isBusy}
                onClick={() => run(viewPaymentSlip)}
                aria-label={`View slip ${payment.slipNo}`}
            >
                <Eye />
                View
            </Button>
            <Button
                size="sm"
                variant="outline"
                isDisabled={isBusy}
                onClick={() => run(downloadPaymentSlip)}
                aria-label={`Download slip ${payment.slipNo}`}
            >
                <Download />
                PDF
            </Button>
        </div>
    );
}
