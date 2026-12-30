"use client";

import { useRouter } from "next/navigation";
import { ActiveServicesList } from "@/components/client/hosting/ActiveServicesList";
import { ClientServicesPageFrame } from "@/components/client/hosting/ClientServicesPageFrame";
import { OrderNewHostingBanner } from "@/components/client/hosting/OrderNewHostingBanner";
import { useClientServicesPage } from "@/hooks/useClientServicesPage";

export default function ClientAllServices() {
  const router = useRouter();
  const { services, isLoading, isProfileLoading, noClient } = useClientServicesPage();

  const handleManage = (serviceId: string) => {
    const service = services.find((item) => item.id === serviceId);
    if (!service) return;
    if (service.productType === "domain") router.push(`/domains/${encodeURIComponent(service.identifier)}`);
    else router.push(`/${service.productType === "vps" ? "vps" : "hosting"}/${serviceId}`);
  };

  return (
    <ClientServicesPageFrame
      isLoading={isLoading}
      isProfileLoading={isProfileLoading}
      noClient={noClient}
      loadingMessage="Loading your services..."
    >
      <div className="w-full min-w-0 max-w-full space-y-4 sm:space-y-6">
        <OrderNewHostingBanner
          title="Need another service?"
          description="Add hosting, a VPS or a domain to your account."
        />
        <ActiveServicesList services={services} onManage={handleManage} title="All Services" />
      </div>
    </ClientServicesPageFrame>
  );
}
