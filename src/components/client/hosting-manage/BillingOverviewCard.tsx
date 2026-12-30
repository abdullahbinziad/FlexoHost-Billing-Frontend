"use client";

import { useEffect, useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useServiceBilling } from "@/hooks/useServiceBilling";
import { useFormatCurrency } from "@/hooks/useFormatCurrency";
import { formatDate } from "@/utils/format";
import type { HostingServiceDetails } from "@/types/hosting-manage";

interface BillingOverviewCardProps {
  service: HostingServiceDetails;
}

export function BillingOverviewCard({ service }: BillingOverviewCardProps) {
  const formatCurrency = useFormatCurrency();
  const { renewService, renewingServiceId, changeAutoRenew } = useServiceBilling();
  const [autoRenew, setAutoRenew] = useState(service.autoRenew !== false);
  useEffect(() => setAutoRenew(service.autoRenew !== false), [service.autoRenew]);
  const canRenew = service.status === "active" || service.status === "suspended";

  const handleAutoRenew = async (enabled: boolean) => {
    setAutoRenew(enabled);
    if (!(await changeAutoRenew(service.id, enabled))) setAutoRenew(!enabled);
  };

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-5">
      <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-4">
        Billing Overview
      </h3>
      <div className="space-y-3">
        <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-800">
          <span className="text-sm text-gray-600 dark:text-gray-400">First Payment Amount</span>
          <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {formatCurrency(service.billing.firstPaymentAmount, service.billing?.currency ?? service.pricing?.currency)}
          </span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-800">
          <span className="text-sm text-gray-600 dark:text-gray-400">Recurring Amount</span>
          <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {formatCurrency(service.billing.recurringAmount, service.billing?.currency ?? service.pricing?.currency)}
          </span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-800">
          <span className="text-sm text-gray-600 dark:text-gray-400">Billing Cycle</span>
          <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {service.billing.billingCycle}
          </span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-800">
          <span className="text-sm text-gray-600 dark:text-gray-400">Payment Method</span>
          <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {service.billing.paymentMethod}
          </span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-800">
          <span className="text-sm text-gray-600 dark:text-gray-400">Registration Date</span>
          <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {formatDate(service.billing.registrationDate, "full")}
          </span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-800">
          <span className="text-sm text-gray-600 dark:text-gray-400">Next Due Date</span>
          <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {formatDate(service.billing.nextDueDate, "full")}
          </span>
        </div>
        {canRenew && (
          <>
            <div className="flex justify-between items-center gap-3 py-2">
              <label htmlFor="service-auto-renew" className="text-sm text-gray-600 dark:text-gray-400">
                Auto-renewal
              </label>
              <Switch id="service-auto-renew" checked={autoRenew} onCheckedChange={handleAutoRenew} />
            </div>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => renewService(service.id)}
              disabled={renewingServiceId !== null}
            >
              {renewingServiceId ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              Renew now
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
