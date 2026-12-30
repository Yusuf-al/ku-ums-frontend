import { formatMethod, formatPaidAt, formatTaka } from "@/lib/payment.utils";
import type { IManagedPayment } from "@/types/payment.types";
import PaymentStatusBadge from "./payment-status-badge";
import SlipActions from "./slip-actions";

interface Props {
    payments: IManagedPayment[];
    withDiscipline: boolean;
}

export default function TermPaymentsTable({ payments, withDiscipline }: Props) {
    const headings = [
        "Student",
        ...(withDiscipline ? ["Discipline"] : []),
        "Admission Session",
        "Year / Term",
        "Amount",
        "Paid with",
        "Slip",
    ];

    return (
        <div className="overflow-hidden rounded-xl border bg-card">
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-muted/50 text-left text-muted-foreground">
                        <tr>
                            {headings.map((heading) => (
                                <th key={heading} className="whitespace-nowrap px-5 py-4 font-semibold">
                                    {heading}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody className="divide-y">
                        {payments.map((payment) => (
                            <tr key={payment.id} className="transition-colors hover:bg-muted/50">
                                <td className="whitespace-nowrap px-5 py-4">
                                    <p className="font-medium text-foreground">{payment.studentName}</p>
                                    <p className="text-xs text-muted-foreground">ID {payment.studentId}</p>
                                </td>
                                {withDiscipline && (
                                    <td className="min-w-[140px] px-5 py-4">{payment.disciplineName}</td>
                                )}
                                <td className="whitespace-nowrap px-5 py-4">
                                    {payment.admissionSession ?? "-"}
                                </td>
                                <td className="whitespace-nowrap px-5 py-4">
                                    {payment.academicYear} / {payment.academicTerm}
                                </td>
                                <td className="whitespace-nowrap px-5 py-4">
                                    <p className="mb-1 font-semibold tabular-nums">{formatTaka(payment.amount)}</p>
                                    <PaymentStatusBadge status={payment.status} />
                                    {payment.needsReview && (
                                        <p className="mt-1 whitespace-nowrap text-xs text-amber-600">
                                            Check with the bank
                                        </p>
                                    )}
                                </td>
                                <td className="whitespace-nowrap px-5 py-4">
                                    {payment.status === "PAID" ? (
                                        <>
                                            <p>{formatMethod(payment.method)}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {payment.transactionId}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {formatPaidAt(payment.paidAt)}
                                            </p>
                                        </>
                                    ) : (
                                        "-"
                                    )}
                                </td>
                                <td className="px-5 py-4">
                                    {payment.status === "PAID" ? (
                                        <SlipActions payment={payment} />
                                    ) : (
                                        <span className="text-xs text-muted-foreground">Not paid yet</span>
                                    )}
                                </td>
                            </tr>
                        ))}

                        {payments.length === 0 && (
                            <tr>
                                <td
                                    colSpan={headings.length}
                                    className="px-5 py-12 text-center text-muted-foreground"
                                >
                                    No payments found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
