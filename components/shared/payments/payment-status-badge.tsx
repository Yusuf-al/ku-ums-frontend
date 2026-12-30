import { Badge } from "@/components/ui/badge";
import type { ITermPayment } from "@/types/payment.types";

export default function PaymentStatusBadge({ status }: Pick<ITermPayment, "status">) {
    return (
        <Badge
            variant="outline"
            className={
                status === "PAID"
                    ? "border-green-200 bg-green-100 p-1 text-green-700"
                    : "border-yellow-200 bg-yellow-100 p-1 text-yellow-700"
            }
        >
            {status === "PAID" ? "Paid" : "Unpaid"}
        </Badge>
    );
}
