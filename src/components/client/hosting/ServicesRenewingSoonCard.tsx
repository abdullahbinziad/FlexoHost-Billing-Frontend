"use client";

import { Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFormatCurrency } from "@/hooks/useFormatCurrency";
import { formatDate } from "@/utils/format";
import type { ServicesRenewingSoon } from "@/types/hosting";

interface ServicesRenewingSoonCardProps {
  data: ServicesRenewingSoon;
  onRenew: (serviceId: string) => void;
  /** Service whose renewal invoice is being prepared */
  renewingServiceId: string | null;
}

export function ServicesRenewingSoonCard({
  data,
  onRenew,
  renewingServiceId,
}: ServicesRenewingSoonCardProps) {
  const formatCurrency = useFormatCurrency();
  if (data.count === 0) return null;

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-4 sm:p-6">
      <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 sm:text-lg mb-1">
        Services Renewing Soon
      </h3>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        You have {data.count} service(s) that are available for renewal soon.
        Renew them today for peace of mind.
      </p>
      <ul className="mt-4 divide-y divide-gray-200 dark:divide-gray-800">
        {data.services.map((service) => (
          <li
            key={service.id}
            className="flex flex-col gap-3 py-3 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
                {service.identifier !== "—" ? service.identifier : service.name}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {service.name} · due {formatDate(service.nextDueDate ?? service.expirationDate, "short")} ·{" "}
                {formatCurrency(service.pricing.amount, service.pricing.currency)}
              </p>
            </div>
            <Button
              onClick={() => onRenew(service.id)}
              disabled={renewingServiceId !== null}
              className="w-full shrink-0 bg-green-600 dark:bg-green-700 hover:bg-green-700 dark:hover:bg-green-600 text-white sm:w-auto"
            >
              {renewingServiceId === service.id ? (
                <Loader2 className="w-4 h-4 shrink-0 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4 shrink-0" />
              )}
              Renew Now
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
