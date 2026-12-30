"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { OrderNewHostingBanner } from "./OrderNewHostingBanner";
import { ActiveServicesList } from "./ActiveServicesList";
import { ServicesRenewingSoonCard } from "./ServicesRenewingSoonCard";
import { ClientServicesPageFrame } from "./ClientServicesPageFrame";
import { useClientServicesPage } from "@/hooks/useClientServicesPage";
import { useServiceBilling } from "@/hooks/useServiceBilling";
import type { ServicesRenewingSoon } from "@/types/hosting";
import { SERVICE_STATUS, normalizeServiceStatus } from "@/constants/serviceStatus";

const RENEWING_SOON_DAYS = 30;

export function HostingPage() {
  const router = useRouter();
  const { services, isLoading, isProfileLoading, noClient } = useClientServicesPage({
    type: "HOSTING",
    limit: 100,
  });

  const { renewService, renewingServiceId } = useServiceBilling();

  const renewingSoon: ServicesRenewingSoon = useMemo(() => {
    const now = new Date();
    const cutoff = new Date(now.getTime() + RENEWING_SOON_DAYS * 24 * 60 * 60 * 1000);
    const soon = services.filter((s) => {
      if (normalizeServiceStatus(s.status) !== SERVICE_STATUS.ACTIVE) return false;
      const due = s.nextDueDate ? new Date(s.nextDueDate) : null;
      return due && due <= cutoff && due >= now;
    });
    return { count: soon.length, services: soon };
  }, [services]);

  const handleManage = (serviceId: string) => router.push(`/hosting/${serviceId}`);
  const handleOrderNew = () => { router.push("/checkout?type=hosting"); };

  return (
    <ClientServicesPageFrame
      isLoading={isLoading}
      isProfileLoading={isProfileLoading}
      noClient={noClient}
      loadingMessage="Loading hosting services..."
    >
      <div className="w-full min-w-0 max-w-full space-y-4 sm:space-y-6">
        <OrderNewHostingBanner onOrderClick={handleOrderNew} />
        {renewingSoon.count > 0 && (
          <ServicesRenewingSoonCard
            data={renewingSoon}
            onRenew={renewService}
            renewingServiceId={renewingServiceId}
          />
        )}
        <ActiveServicesList services={services} onManage={handleManage} />
      </div>
    </ClientServicesPageFrame>
  );
}
