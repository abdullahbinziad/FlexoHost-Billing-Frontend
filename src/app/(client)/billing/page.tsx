"use client";

import Link from "next/link";
import { FileText, History, Loader2, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useActiveClient } from "@/hooks/useActiveClient";
import { useFormatCurrency } from "@/hooks/useFormatCurrency";
import { useGetWalletQuery } from "@/store/api/billingApi";
import { useGetAllInvoicesQuery } from "@/store/api/invoiceApi";
import { formatDate } from "@/utils/format";

const OPEN_INVOICES_SHOWN = 20;

export default function ClientBilling() {
  const formatCurrency = useFormatCurrency();
  const { activeClientId, isProfileLoading } = useActiveClient();
  const skip = !activeClientId;
  const clientId = activeClientId ?? "";
  const { data: wallet } = useGetWalletQuery({ clientId }, { skip });
  const unpaid = useGetAllInvoicesQuery({ clientId, status: "UNPAID", limit: OPEN_INVOICES_SHOWN }, { skip });
  const overdue = useGetAllInvoicesQuery({ clientId, status: "OVERDUE", limit: OPEN_INVOICES_SHOWN }, { skip });

  const openInvoices = [...(overdue.data?.results ?? []), ...(unpaid.data?.results ?? [])].sort((a, b) =>
    a.dueDate.localeCompare(b.dueDate)
  );
  const openCount = (overdue.data?.totalResults ?? 0) + (unpaid.data?.totalResults ?? 0);
  const isLoading = isProfileLoading || unpaid.isLoading || overdue.isLoading;
  const isFailed = Boolean(unpaid.error || overdue.error);
  const balances = wallet?.balances.filter((entry) => entry.balance > 0) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Billing</h1>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/invoices">
              <FileText className="h-4 w-4" /> All invoices
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/billing/history">
              <History className="h-4 w-4" /> Payments
            </Link>
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">
            Invoices to pay{openCount > 0 ? ` (${openCount})` : ""}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          ) : isFailed ? (
            <p className="text-sm text-red-600 dark:text-red-400">Failed to load invoices. Please try again.</p>
          ) : openInvoices.length === 0 ? (
            <p className="text-sm text-muted-foreground">You have nothing to pay right now.</p>
          ) : (
            <ul className="divide-y divide-gray-200 dark:divide-gray-800">
              {openInvoices.map((invoice) => (
                <li key={invoice._id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
                      {invoice.invoiceNumber}
                    </p>
                    <p
                      className={
                        new Date(invoice.dueDate) < new Date()
                          ? "text-xs text-red-600 dark:text-red-400"
                          : "text-xs text-muted-foreground"
                      }
                    >
                      Due {formatDate(invoice.dueDate, "short")}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      {formatCurrency(invoice.balanceDue, invoice.currency)}
                    </span>
                    <Button asChild size="sm">
                      <Link href={`/invoices/${invoice._id}`}>Pay</Link>
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Wallet className="h-4 w-4 text-muted-foreground" /> Account credit
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {balances.length > 0
              ? balances.map((entry) => formatCurrency(entry.balance, entry.currency)).join(" + ")
              : "No credit"}
          </p>
          <p className="text-sm text-muted-foreground">
            Extra payments are kept here. You can use the credit on any invoice in the same currency.
          </p>
          {(wallet?.history.length ?? 0) > 0 && (
            <ul className="divide-y divide-gray-200 border-t border-gray-200 dark:divide-gray-800 dark:border-gray-800">
              {wallet!.history.slice(0, 10).map((entry) => (
                <li key={entry.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span className="min-w-0 text-muted-foreground">
                    {formatDate(entry.date, "short")} · {entry.note || (entry.amount > 0 ? "Credit added" : "Credit used")}
                  </span>
                  <span
                    className={
                      entry.amount > 0
                        ? "shrink-0 font-medium text-green-700 dark:text-green-400"
                        : "shrink-0 font-medium text-gray-900 dark:text-gray-100"
                    }
                  >
                    {entry.amount > 0 ? "+" : "-"}
                    {formatCurrency(Math.abs(entry.amount), entry.currency)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
