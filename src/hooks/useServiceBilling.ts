"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useActiveClient } from "@/hooks/useActiveClient";
import { useCreateRenewalInvoiceMutation, useSetServiceAutoRenewMutation } from "@/store/api/billingApi";

const errorText = (error: unknown, fallback: string): string =>
  (error as { data?: { message?: string } })?.data?.message ?? fallback;

/** Renew a service and switch its auto-renewal, for hosting, VPS and domains alike. */
export function useServiceBilling() {
  const router = useRouter();
  const { activeClientId } = useActiveClient();
  const [createRenewalInvoice] = useCreateRenewalInvoiceMutation();
  const [setServiceAutoRenew] = useSetServiceAutoRenewMutation();
  const [renewingServiceId, setRenewingServiceId] = useState<string | null>(null);

  /** Opens the renewal invoice, where the customer pays. */
  const renewService = async (serviceId: string) => {
    if (!activeClientId || renewingServiceId) return;
    setRenewingServiceId(serviceId);
    try {
      const { invoiceId } = await createRenewalInvoice({ clientId: activeClientId, serviceId }).unwrap();
      router.push(`/invoices/${invoiceId}`);
    } catch (error) {
      toast.error(errorText(error, "Could not prepare the renewal invoice. Please try again."));
    } finally {
      setRenewingServiceId(null);
    }
  };

  /** Resolves to false when the change was not saved. */
  const changeAutoRenew = async (serviceId: string, enabled: boolean): Promise<boolean> => {
    if (!activeClientId) return false;
    try {
      await setServiceAutoRenew({ clientId: activeClientId, serviceId, enabled }).unwrap();
      toast.success(
        enabled
          ? "Auto-renewal is on"
          : "Auto-renewal is off. The service stops when its paid period ends."
      );
      return true;
    } catch (error) {
      toast.error(errorText(error, "Could not change auto-renewal. Please try again."));
      return false;
    }
  };

  return { renewService, renewingServiceId, changeAutoRenew };
}
