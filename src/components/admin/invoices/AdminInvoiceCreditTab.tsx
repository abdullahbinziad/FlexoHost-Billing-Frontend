"use client";

import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useFormatCurrency } from "@/hooks/useFormatCurrency";
import { useGetWalletQuery, usePayFromWalletMutation } from "@/store/api/billingApi";

interface AdminInvoiceCreditTabProps {
    invoiceId: string;
    clientId: string;
    currency: string;
    balanceDue: number;
}

/** Use the customer's account credit on this invoice. */
export function AdminInvoiceCreditTab({ invoiceId, clientId, currency, balanceDue }: AdminInvoiceCreditTabProps) {
    const formatCurrency = useFormatCurrency();
    const { data: wallet, isLoading, error } = useGetWalletQuery({ clientId });
    const [payFromWallet, { isLoading: isPaying }] = usePayFromWalletMutation();
    const available = wallet?.balances.find((entry) => entry.currency === currency)?.balance ?? 0;
    const usable = Math.min(available, balanceDue);

    const handleUse = async () => {
        try {
            const result = await payFromWallet({ invoiceId }).unwrap();
            toast.success(`${formatCurrency(result.applied, currency)} credit used on this invoice`);
        } catch (err: any) {
            toast.error(err?.data?.message || "Could not use the account credit");
        }
    };

    if (isLoading) return <Loader2 className="h-6 w-6 animate-spin text-primary" />;

    return (
        <div className="max-w-md space-y-4 rounded-lg border bg-card p-6">
            {error ? (
                <p className="text-sm text-destructive">Could not load the account credit.</p>
            ) : (
                <>
                    <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Customer&apos;s account credit</span>
                        <span className="font-medium">{formatCurrency(available, currency)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Left to pay</span>
                        <span className="font-medium">{formatCurrency(balanceDue, currency)}</span>
                    </div>
                    <Button className="w-full" onClick={handleUse} disabled={usable <= 0 || isPaying}>
                        {isPaying && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {usable > 0 ? `Use ${formatCurrency(usable, currency)} credit` : "No credit to use"}
                    </Button>
                </>
            )}
        </div>
    );
}
