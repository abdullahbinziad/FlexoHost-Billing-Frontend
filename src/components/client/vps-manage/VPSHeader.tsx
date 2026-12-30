"use client";

import { Badge } from "@/components/ui/badge";
import type { VPSServiceDetails, VpsPowerState } from "@/types/vps-manage";

interface VPSHeaderProps {
    service: VPSServiceDetails;
    powerState?: VpsPowerState;
}

const STATUS_COLORS: Record<string, string> = {
    active: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    suspended: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
    expired: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
};
const DEFAULT_COLOR = "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400";

const formatRam = (ramMb: number) => (ramMb >= 1024 ? `${Math.round((ramMb / 1024) * 10) / 10} GB` : `${ramMb} MB`);

export function VPSHeader({ service, powerState }: VPSHeaderProps) {
    const { vps } = service;
    const specs = vps && vps.cpuCores > 0 && `${vps.cpuCores} vCPU · ${formatRam(vps.ramMb)} RAM · ${vps.diskGb} GB disk`;

    return (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
            <div className="flex flex-wrap items-center gap-2 mb-2">
                <Badge className={`${STATUS_COLORS[service.status] ?? DEFAULT_COLOR} border-0 px-2 py-0.5 capitalize`}>
                    {service.status}
                </Badge>
                {powerState && powerState !== "unknown" && (
                    <Badge variant="outline" className="capitalize">{powerState}</Badge>
                )}
                {specs && <span className="text-sm text-gray-500 dark:text-gray-400">{specs}</span>}
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 break-words">{service.name}</h1>
        </div>
    );
}
