"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
    useGetBillingCheckIssuesQuery,
    useGetFailedBillingEventsQuery,
    useRetryBillingEventMutation,
} from "@/store/api/billingApi";
import { formatDate } from "@/utils/format";

const KIND_LABELS: Record<string, string> = {
    INVOICE_LEDGER: "Invoice amount",
    WALLET_LEDGER: "Account credit",
    PAID_WITHOUT_LEDGER: "Paid, no payment",
    PAID_NOT_DELIVERED: "Paid, not set up",
    PAID_NOT_RENEWED: "Paid, not renewed",
    FOLLOW_UP_FAILED: "Follow-up failed",
};

const EVENT_LABELS: Record<string, string> = {
    "payment.received": "Payment received",
    "invoice.paid": "Invoice paid",
    "invoice.unpaid": "Payment taken back",
    "invoice.cancelled": "Invoice cancelled",
    "invoice.reopened": "Invoice opened again",
    "service.ended": "Service ended",
};

export default function BillingReconciliationPage() {
    const [status, setStatus] = useState<"OPEN" | "RESOLVED">("OPEN");
    const issues = useGetBillingCheckIssuesQuery({ status });
    const events = useGetFailedBillingEventsQuery();
    const [retryEvent] = useRetryBillingEventMutation();
    const [retryingId, setRetryingId] = useState<string | null>(null);

    const handleRetry = async (eventId: string) => {
        setRetryingId(eventId);
        try {
            await retryEvent(eventId).unwrap();
            toast.success("It will run again within a minute");
        } catch {
            toast.error("Could not run it again");
        } finally {
            setRetryingId(null);
        }
    };

    const failed = <p className="text-sm text-destructive">Could not load this list. Please try again.</p>;
    const loading = <Loader2 className="h-6 w-6 animate-spin text-primary" />;
    const clear = (text: string) => (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 text-green-600" /> {text}
        </p>
    );

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Billing Check</h1>

            <Card>
                <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
                    <div className="space-y-1">
                        <CardTitle className="text-base">Differences</CardTitle>
                        <CardDescription>
                            Every day the system compares invoices, payments, account credit and services.
                        </CardDescription>
                    </div>
                    <div className="flex gap-2">
                        {(["OPEN", "RESOLVED"] as const).map((value) => (
                            <Button
                                key={value}
                                size="sm"
                                variant={status === value ? "default" : "outline"}
                                onClick={() => setStatus(value)}
                            >
                                {value === "OPEN" ? "Open" : "Resolved"}
                            </Button>
                        ))}
                    </div>
                </CardHeader>
                <CardContent>
                    {issues.isLoading
                        ? loading
                        : issues.error
                          ? failed
                          : !issues.data?.length
                            ? clear(status === "OPEN" ? "Everything matches." : "Nothing resolved yet.")
                            : (
                                <ul className="divide-y">
                                    {issues.data.map((issue) => (
                                        <li key={issue._id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                                            <div className="min-w-0 flex-1 space-y-1">
                                                <Badge variant="outline">{KIND_LABELS[issue.kind] ?? issue.kind}</Badge>
                                                <p className="text-sm">{issue.message}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    Found {formatDate(issue.createdAt, "short")}
                                                    {issue.resolvedAt && `, resolved ${formatDate(issue.resolvedAt, "short")}`}
                                                </p>
                                            </div>
                                            {issue.linkPath && (
                                                <Button asChild size="sm" variant="outline">
                                                    <Link href={issue.linkPath}>Open</Link>
                                                </Button>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Failed follow-ups</CardTitle>
                    <CardDescription>
                        Work after a payment or an invoice change that still failed after every retry.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {events.isLoading
                        ? loading
                        : events.error
                          ? failed
                          : !events.data?.length
                            ? clear("Nothing has failed.")
                            : (
                                <ul className="divide-y">
                                    {events.data.map((event) => (
                                        <li key={event._id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                                            <div className="min-w-0 flex-1 space-y-1">
                                                <p className="text-sm font-medium">
                                                    {EVENT_LABELS[event.type] ?? event.type}
                                                    <span className="font-normal text-muted-foreground">
                                                        {" "}· {formatDate(event.createdAt, "short")} · {event.attempts} attempts
                                                    </span>
                                                </p>
                                                {event.lastError && (
                                                    <p className="break-words text-sm text-destructive">{event.lastError}</p>
                                                )}
                                            </div>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                disabled={retryingId !== null}
                                                onClick={() => handleRetry(event._id)}
                                            >
                                                {retryingId === event._id ? (
                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                ) : (
                                                    <RotateCcw className="h-4 w-4" />
                                                )}
                                                Run again
                                            </Button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                </CardContent>
            </Card>
        </div>
    );
}
