export interface ServerConfig {
    id: string;
    // Basic Details
    name: string;
    hostname: string;
    ipAddress: string;
    assignedIpAddresses: string; // Textarea content
    monthlyCost: number;
    datacenter: string;
    maxAccounts: number;
    statusAddress: string;
    isEnabled: boolean;

    // New Fields
    location: string;
    /** A server can belong to multiple groups */
    groups: string[];

    // Nameservers
    nameservers: {
        ns1: string; ns1Ip: string;
        ns2: string; ns2Ip: string;
        ns3: string; ns3Ip: string;
        ns4: string; ns4Ip: string;
        ns5: string; ns5Ip: string;
    };

    // Server Details (Module)
    module: {
        type: string;
        username: string;
        password?: string;
        apiToken?: string;
        isSecure: boolean;
        port: number;
        isPortOverride: boolean;
        /** Verify the panel's SSL certificate */
        rejectUnauthorized?: boolean;
        /** Sent by the API instead of the secrets themselves */
        hasApiToken?: boolean;
        hasPassword?: boolean;
    };

    // Access Control
    accessControl: "unrestricted" | "restricted";

    /** Last synced number of accounts or VPS on the server (display only). */
    accountCount?: number;
    /** When account count was last synced (ISO string). */
    accountCountSyncedAt?: string;
    /** Last synced package (cPanel) or plan (Virtualizor) names from this server. */
    whmPackages?: string[];
    /** When packages were last synced (ISO string). */
    whmPackagesSyncedAt?: string;

    // Stats (for display)
    stats?: {
        version?: string;
        loadAverage?: string;
        licenseMax?: string;
        lastUpdated?: string;
        whmcsUsage?: string;
        remoteUsage?: string;
    };
}

export interface ServerGroup {
    id: string;
    name: string;
    fillType: "least-full" | "fill-until-full";
    servers: string[]; // Server IDs
}

/** Get server groups array (supports legacy single `group` from API). */
export function getServerGroups(server: { groups?: string[]; group?: string } | null | undefined): string[] {
    if (!server) return [];
    if (Array.isArray(server.groups) && server.groups.length > 0) return server.groups;
    return server.group ? [server.group] : [];
}
