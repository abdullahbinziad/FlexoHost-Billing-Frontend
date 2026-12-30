"use client";

import { Breadcrumbs } from "@/components/client/hosting-manage/Breadcrumbs";
import { BillingOverviewCard } from "@/components/client/hosting-manage/BillingOverviewCard";
import { apiErrorMessage } from "@/lib/apiErrorMessage";
import { useGetVpsStatusQuery } from "@/store/api/servicesApi";
import type { VPSServiceDetails } from "@/types/vps-manage";
import { VPSHeader } from "./VPSHeader";
import { VPSInfoCard } from "./VPSInfoCard";
import { VPSPowerControls } from "./VPSPowerControls";

const STATUS_POLL_MS = 15_000;

interface VPSManagePageProps {
    clientId: string;
    service: VPSServiceDetails;
    /** Link back to the list the customer came from */
    listHref?: string;
}

export function VPSManagePage({ clientId, service, listHref = "/vps" }: VPSManagePageProps) {
    const { vps } = service;
    const isActive = service.status === "active";
    const canControl = isActive && Boolean(vps?.isLinked);
    const { data: status, error, refetch } = useGetVpsStatusQuery(
        { clientId, serviceId: service.id },
        { skip: !canControl, pollingInterval: STATUS_POLL_MS, skipPollingIfUnfocused: true }
    );

    return (
        <div className="space-y-6">
            <Breadcrumbs items={[{ label: "Cloud VPS", href: listHref }, { label: service.name }]} />
            <VPSHeader service={service} powerState={canControl ? status?.powerState : undefined} />

            <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
                <div className="xl:col-span-3 space-y-6">
                    {canControl && (
                        <VPSPowerControls
                            clientId={clientId}
                            serviceId={service.id}
                            powerState={status?.powerState ?? "unknown"}
                            onChanged={refetch}
                        />
                    )}
                    {canControl && error && (
                        <Notice>{apiErrorMessage(error, "The current power state could not be read.")}</Notice>
                    )}
                    {!canControl && <Notice>{getUnavailableReason(service)}</Notice>}
                    {vps && (
                        <VPSInfoCard
                            clientId={clientId}
                            serviceId={service.id}
                            vps={vps}
                            ipAddresses={status?.ipAddresses.length ? status.ipAddresses : vps.ipAddresses}
                        />
                    )}
                </div>
                <div className="xl:col-span-1">
                    <BillingOverviewCard service={service} />
                </div>
            </div>
        </div>
    );
}

function getUnavailableReason(service: VPSServiceDetails): string {
    if (service.status === "active") return "This VPS is managed by our team. Open a support ticket to start, stop or restart it.";
    if (service.status === "suspended") return "This VPS is suspended. Pay any overdue invoice or contact support.";
    if (service.pendingReason === "unpaid_invoice") return "This VPS will be set up after the invoice is paid.";
    if (service.status === "pending") return "This VPS is being set up. We will email you when it is ready.";
    return "This VPS is no longer active.";
}

function Notice({ children }: { children: string }) {
    return (
        <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-200">
            {children}
        </p>
    );
}
