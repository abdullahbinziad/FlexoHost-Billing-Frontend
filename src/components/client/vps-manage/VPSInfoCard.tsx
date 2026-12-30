"use client";

import { useState, type ReactNode } from "react";
import { Copy, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/lib/apiErrorMessage";
import { useRevealVpsRootPasswordMutation } from "@/store/api/servicesApi";
import type { VpsInfo } from "@/types/vps-manage";

interface VPSInfoCardProps {
    clientId: string;
    serviceId: string;
    vps: VpsInfo;
    ipAddresses: string[];
}

export function VPSInfoCard({ clientId, serviceId, vps, ipAddresses }: VPSInfoCardProps) {
    const [mainIp, ...otherIps] = ipAddresses;

    return (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-5">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-4">Server Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InfoRow label="Main IP Address" value={mainIp} emptyText="Not assigned yet" />
                {otherIps.map((ip) => <InfoRow key={ip} label="Additional IP Address" value={ip} />)}
                {vps.hostname && <InfoRow label="Hostname" value={vps.hostname} />}
                <InfoRow label="Operating System" value={vps.osImage} />
                <InfoRow label="Username" value="root" />
                {vps.isLinked && <RootPasswordRow clientId={clientId} serviceId={serviceId} />}
            </div>
        </div>
    );
}

function RootPasswordRow({ clientId, serviceId }: { clientId: string; serviceId: string }) {
    const [reveal, { isLoading }] = useRevealVpsRootPasswordMutation();
    const [password, setPassword] = useState<string>();

    const handleToggle = async () => {
        if (password) {
            setPassword(undefined);
            return;
        }
        try {
            setPassword(await reveal({ clientId, serviceId }).unwrap());
        } catch (error) {
            toast.error(apiErrorMessage(error, "Could not load the root password"));
        }
    };

    return (
        <InfoRow label="First Root Password" value={password} emptyText="••••••••••••">
            <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                aria-label={password ? "Hide root password" : "Show root password"}
                onClick={handleToggle}
                disabled={isLoading}
            >
                {password ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </Button>
        </InfoRow>
    );
}

interface InfoRowProps {
    label: string;
    value?: string;
    emptyText?: string;
    children?: ReactNode;
}

function InfoRow({ label, value, emptyText = "—", children }: InfoRowProps) {
    const copy = async () => {
        await navigator.clipboard.writeText(value ?? "");
        toast.success(`${label} copied`);
    };

    return (
        <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-md">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{label}</p>
            <div className="flex items-center justify-between gap-2 min-h-7">
                <span className="font-mono text-sm dark:text-gray-200 break-all">{value || emptyText}</span>
                <div className="flex shrink-0">
                    {children}
                    {value && (
                        <Button variant="ghost" size="icon" className="h-7 w-7" aria-label={`Copy ${label}`} onClick={copy}>
                            <Copy className="w-4 h-4" />
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}
