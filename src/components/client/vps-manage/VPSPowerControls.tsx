"use client";

import { useState } from "react";
import { Loader2, Play, Power, RotateCcw, Square, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog } from "@/components/shared/ConfirmActionDialog";
import { apiErrorMessage } from "@/lib/apiErrorMessage";
import { usePowerVpsMutation } from "@/store/api/servicesApi";
import type { VpsPowerAction, VpsPowerState } from "@/types/vps-manage";

interface VPSPowerControlsProps {
    clientId: string;
    serviceId: string;
    powerState: VpsPowerState;
    onChanged: () => void;
}

interface PowerButton {
    action: VpsPowerAction;
    label: string;
    icon: LucideIcon;
    /** Power state in which the button does nothing */
    disabledWhen?: VpsPowerState;
    /** Shown before an action that interrupts the VPS */
    warning?: string;
}

const BUTTONS: PowerButton[] = [
    { action: "start", label: "Start", icon: Play, disabledWhen: "running" },
    {
        action: "restart", label: "Restart", icon: RotateCcw, disabledWhen: "stopped",
        warning: "Websites and apps on this VPS will be offline until it has started again.",
    },
    {
        action: "stop", label: "Stop", icon: Square, disabledWhen: "stopped",
        warning: "Websites and apps on this VPS will be offline until you start it again.",
    },
    {
        action: "poweroff", label: "Force Stop", icon: Power, disabledWhen: "stopped",
        warning: "This cuts the power at once. Unsaved data can be lost. Use it only if Stop does not work.",
    },
];

export function VPSPowerControls({ clientId, serviceId, powerState, onChanged }: VPSPowerControlsProps) {
    const [power, { isLoading, originalArgs }] = usePowerVpsMutation();
    const [confirming, setConfirming] = useState<PowerButton | null>(null);

    const run = async ({ action, label }: PowerButton) => {
        setConfirming(null);
        try {
            await power({ clientId, serviceId, action }).unwrap();
            toast.success(`${label}: request sent to the server`);
        } catch (error) {
            toast.error(apiErrorMessage(error, `${label} failed. Please try again.`));
        }
        onChanged();
    };

    return (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-5">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-4">Power Controls</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {BUTTONS.map((button) => {
                    const isRunning = isLoading && originalArgs?.action === button.action;
                    const Icon = isRunning ? Loader2 : button.icon;
                    return (
                        <Button
                            key={button.action}
                            variant="outline"
                            className="flex flex-col items-center justify-center h-20 gap-2"
                            disabled={isLoading || powerState === button.disabledWhen}
                            onClick={() => (button.warning ? setConfirming(button) : run(button))}
                        >
                            <Icon className={`w-6 h-6 ${isRunning ? "animate-spin" : ""}`} />
                            {button.label}
                        </Button>
                    );
                })}
            </div>
            <ConfirmActionDialog
                open={Boolean(confirming)}
                onOpenChange={(open) => !open && setConfirming(null)}
                title={`${confirming?.label} this VPS?`}
                description={confirming?.warning ?? ""}
                confirmLabel={confirming?.label}
                onConfirm={() => confirming && run(confirming)}
            />
        </div>
    );
}
