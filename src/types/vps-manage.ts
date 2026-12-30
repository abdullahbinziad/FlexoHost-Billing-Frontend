import type { HostingServiceDetails } from "./hosting-manage";

export type VpsPowerState = "running" | "stopped" | "unknown";
export type VpsPowerAction = "start" | "stop" | "restart" | "poweroff";

export interface VpsInfo {
    hostname?: string;
    ipAddresses: string[];
    osImage: string;
    cpuCores: number;
    ramMb: number;
    diskGb: number;
    /** False for a VPS that staff set up by hand. It cannot be controlled from here. */
    isLinked: boolean;
}

export interface VPSServiceDetails extends HostingServiceDetails {
    /** Missing until the VPS has been created */
    vps?: VpsInfo;
}
