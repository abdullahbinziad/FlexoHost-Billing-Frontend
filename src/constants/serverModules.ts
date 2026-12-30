import type { ProductType } from "@/types/admin";
import { MODULE_TYPE } from "./status";

interface ServerModuleInfo {
    label: string;
    defaultPort: number;
    usernameLabel: string;
    usernamePlaceholder: string;
    secretLabel: string;
    secretHint: string;
    /** What the server calls the things it hosts and the plans they use */
    accountsLabel: string;
    packageLabel: string;
}

/** Server types the backend can connect to. Keep in step with its server module registry. */
export const SERVER_MODULES: Record<string, ServerModuleInfo> = {
    [MODULE_TYPE.CPANEL]: {
        label: "cPanel / WHM",
        defaultPort: 2087,
        usernameLabel: "WHM Username",
        usernamePlaceholder: "root",
        secretLabel: "API Token",
        secretHint: "WHM → Development → Manage API Tokens.",
        accountsLabel: "accounts",
        packageLabel: "WHM Package",
    },
    [MODULE_TYPE.VIRTUALIZOR]: {
        label: "Virtualizor (VPS)",
        defaultPort: 4085,
        usernameLabel: "API Key",
        usernamePlaceholder: "Admin API key",
        secretLabel: "API Password",
        secretHint: "Virtualizor admin panel → Configuration → API Credentials. Allow this billing server's IP there.",
        accountsLabel: "VPS",
        packageLabel: "Virtualizor Plan",
    },
};

export function getServerModule(type: string | undefined): ServerModuleInfo | undefined {
    return SERVER_MODULES[String(type || "").toLowerCase()];
}

/** Modules that can set up each type of product. The first one is the default. */
export const MODULES_BY_PRODUCT_TYPE: Partial<Record<ProductType, string[]>> = {
    hosting: [MODULE_TYPE.CPANEL],
    vps: [MODULE_TYPE.VIRTUALIZOR],
};
