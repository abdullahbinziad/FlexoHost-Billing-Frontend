"use client";

import { useRef, useEffect } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { useActiveClient } from "@/hooks/useActiveClient";
import { useGetWalletQuery, usePayFromWalletMutation } from "@/store/api/billingApi";
import { usePayInvoiceMutation } from "@/store/api/invoiceApi";
import { toast } from "sonner";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import type { Invoice } from "@/types/invoice";
import { PAYMENT_REDIRECT_STATUS } from "@/constants/status";
import { InvoiceHeader } from "./InvoiceHeader";
import { InvoiceBody } from "./InvoiceBody";
import { InvoiceActions } from "./InvoiceActions";
import { isPayableStatus } from "./invoice.constants";
import { useInvoicePdf } from "./useInvoicePdf";

interface InvoiceDetailProps {
  invoice: Invoice;
}

export function InvoiceDetail({ invoice }: InvoiceDetailProps) {
  const { theme } = useTheme();
  const invoiceRef = useRef<HTMLDivElement>(null);
  const [payInvoice, { isLoading: isPaying }] = usePayInvoiceMutation();
  const { activeClientId } = useActiveClient();
  const { data: wallet } = useGetWalletQuery(
    { clientId: activeClientId ?? "" },
    { skip: !activeClientId || !isPayableStatus(invoice.status) }
  );
  const [payFromWallet, { isLoading: isPayingWithCredit }] = usePayFromWalletMutation();
  const availableCredit = wallet?.balances.find((entry) => entry.currency === invoice.currency)?.balance ?? 0;
  const searchParams = useSearchParams();
  const toastShown = useRef(false);

  const { generatePDF, isGeneratingPDF } = useInvoicePdf(
    invoiceRef,
    invoice.invoiceNumber
  );

  useEffect(() => {
    if (toastShown.current) return;
    const status = searchParams.get("payment");
    if (status === PAYMENT_REDIRECT_STATUS.SUCCESS) {
      toastShown.current = true;
      toast.success(
        searchParams.get("credited") === "1"
          ? "Payment received. The extra amount was added to your account credit."
          : "Payment completed successfully!"
      );
      window.history.replaceState(null, "", window.location.pathname);
    } else if (status === PAYMENT_REDIRECT_STATUS.FAILED) {
      toastShown.current = true;
      toast.error("Payment failed. Please try again or use a different method.");
      window.history.replaceState(null, "", window.location.pathname);
    } else if (status === PAYMENT_REDIRECT_STATUS.CANCELLED) {
      toastShown.current = true;
      toast.error("Payment was cancelled. You can try again.");
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, [searchParams]);

  const handlePayNow = async (gateway: string) => {
    try {
      const response = await payInvoice({
        invoiceId: invoice.id,
        gateway,
      }).unwrap();

      if (response?.GatewayPageURL) {
        window.location.href = response.GatewayPageURL;
      } else {
        toast.error(
          (response as { failedreason?: string })?.failedreason ??
            "Failed to retrieve payment gateway URL"
        );
      }
    } catch (error: unknown) {
      const err = error as { data?: { message?: string } };
      toast.error(err?.data?.message ?? "Failed to initiate payment");
    }
  };

  const handlePayWithCredit = async () => {
    try {
      const result = await payFromWallet({ invoiceId: invoice.id }).unwrap();
      toast.success(
        result.balanceDue > 0
          ? "Credit used. Please pay the rest to finish this invoice."
          : "Invoice paid with your account credit."
      );
    } catch (error: unknown) {
      const err = error as { data?: { message?: string } };
      toast.error(err?.data?.message ?? "Could not use the account credit");
    }
  };

  const handlePrint = () => {
    const html = document.documentElement;
    const body = document.body;
    const shouldRestoreDark = theme === "dark" && html.classList.contains("dark");

    const restoreTheme = () => {
      if (shouldRestoreDark) {
        html.classList.add("dark");
        body.classList.add("dark");
      }
      window.removeEventListener("afterprint", restoreTheme);
    };

    if (shouldRestoreDark) {
      html.classList.remove("dark");
      body.classList.remove("dark");
    }

    window.addEventListener("afterprint", restoreTheme);
    window.print();

    // Some browsers do not fire afterprint reliably when saving as PDF.
    window.setTimeout(restoreTheme, 1500);
  };

  return (
    <div
      className="mx-auto w-full min-w-0 max-w-7xl print:mx-0 print:max-w-none"
      ref={invoiceRef}
    >
      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3 print:grid-cols-1">
        <InvoiceActions
          invoice={invoice}
          onPayNow={handlePayNow}
          availableCredit={availableCredit}
          onPayWithCredit={handlePayWithCredit}
          isPayingWithCredit={isPayingWithCredit}
          onDownloadPDF={generatePDF}
          onPrint={handlePrint}
          isGeneratingPDF={isGeneratingPDF}
          isPaying={isPaying}
        />

        <div
          className={cn(
            "lg:col-span-2",
            isPayableStatus(invoice.status) ? "" : "lg:col-span-3"
          )}
        >
          <div
            data-invoice-container
            className="invoice-a4 mx-auto flex w-full min-w-0 max-w-full flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:max-w-[210mm] md:min-h-[297mm] print:max-w-none print:rounded-none print:border-0 print:shadow-none"
          >
            <InvoiceHeader invoice={invoice} />
            <InvoiceBody invoice={invoice} />
          </div>
        </div>
      </div>
    </div>
  );
}
