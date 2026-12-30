"use client";

import {
    Eye,
    GraduationCap,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import PaymentStatusBadge from "@/components/shared/payments/payment-status-badge";
import { usePaymentConfig } from "@/hooks/payment.hook";
import { IRegistrationRequest } from "@/types/term.types";
import { formatStatus } from "@/lib/formatStatus";



interface RegistrationRequestTableProps {
    requests: IRegistrationRequest[];
    onView: (request: IRegistrationRequest) => void;
}

const getStatusStyle = (status: string) => {
    switch (status) {
        case "APPROVED":
            return "bg-green-100 text-green-700 p-1 border-green-200";

        case "REJECTED":
            return "bg-red-100 text-red-700 p-1 border-red-200";

        case "CANCELLED":
            return "bg-muted text-foreground p-1 border-border";

        case "PENDING":
            return "bg-yellow-100 text-yellow-700 p-1 border-yellow-200";

        case "DRAFT":
            return "bg-secondary text-primary p-1 border-primary/30";

        default:
            return "bg-muted text-foreground p-1";
    }
};

export function RegistrationRequestTable({
    requests,
    onView,
}: RegistrationRequestTableProps) {
    const { enabled: withPayment } = usePaymentConfig();

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-foreground">
                        All Registration Requests
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Review and manage student term registrations.
                    </p>
                </div>

                <div className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
                    <GraduationCap className="h-4 w-4 text-primary" />
                    <span className="font-medium">
                        {requests.length} Requests
                    </span>
                </div>
            </div>

            <div className="overflow-hidden rounded-xl border bg-card">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left text-muted-foreground">
                            <tr>
                                <th className="px-5 py-4 font-semibold">Student</th>
                                <th className="px-5 py-4 font-semibold">Student ID</th>
                                <th className="px-5 py-4 font-semibold">Discipline</th>
                                <th className="px-5 py-4 font-semibold">Academic Session</th>
                                <th className="px-5 py-4 font-semibold">Year / Term</th>
                                <th className="px-5 py-4 font-semibold">Courses</th>
                                {withPayment && (
                                    <th className="px-5 py-4 font-semibold">Payment</th>
                                )}
                                <th className="px-5 py-4 font-semibold">Status</th>
                                <th className="px-5 py-4 text-center font-semibold">
                                    Action
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y">
                            {requests.map((request) => (
                                <tr
                                    key={request.id}
                                    className="transition-colors hover:bg-muted/50"
                                >
                                    <td className="whitespace-nowrap px-5 py-4 font-medium text-foreground">
                                        {request.student.user.name}
                                    </td>

                                    <td className="whitespace-nowrap px-5 py-4">
                                        {request.student.studentId}
                                    </td>

                                    <td className="min-w-[180px] px-5 py-4">
                                        <p className="font-medium">
                                            {request.student.discipline.name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Code: {request.student.discipline.code}
                                        </p>
                                    </td>

                                    <td className="whitespace-nowrap px-5 py-4">
                                        {request.academicTerm.academicSession}
                                    </td>

                                    <td className="whitespace-nowrap px-5 py-4">
                                        {request.academicYear} / {request.academicRegTerm}
                                    </td>

                                    <td className="px-5 py-4 text-center">
                                        {request.courses.length}
                                    </td>

                                    {withPayment && (
                                        <td className="whitespace-nowrap px-5 py-4">
                                            {request.payment ? (
                                                <PaymentStatusBadge status={request.payment.status} />
                                            ) : (
                                                <span className="text-xs text-muted-foreground">No bill</span>
                                            )}
                                        </td>
                                    )}

                                    <td className="px-5 py-4">
                                        <Badge
                                            variant="outline"
                                            className={getStatusStyle(request.status)}
                                        >
                                            {formatStatus(request.status)}
                                        </Badge>
                                    </td>

                                    <td className="px-5 py-4 text-center">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => onView(request)}
                                        >
                                            <Eye />
                                            View
                                        </Button>
                                    </td>
                                </tr>
                            ))}

                            {requests.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={withPayment ? 9 : 8}
                                        className="px-5 py-12 text-center text-muted-foreground"
                                    >
                                        No registration requests found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}