/**
 * ModuleConfiguration Component
 *
 * Server module, server group and plan of a product, plus the operating systems of a VPS.
 * Plans come from the last sync of the enabled servers in the selected group.
 */

"use client";

import type { Dispatch, SetStateAction } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings } from "lucide-react";
import { getServerGroups } from "@/types/admin";
import type { ProductType, ServerConfig } from "@/types/admin";
import { useGetServerOsTemplatesQuery, useGetServersQuery } from "@/store/api/serverApi";
import { apiErrorMessage } from "@/lib/apiErrorMessage";
import { MODULE_TYPE, SELECT_SENTINEL } from "@/constants/status";
import { MODULES_BY_PRODUCT_TYPE, SERVER_MODULES, getServerModule } from "@/constants/serverModules";
import { useServerGroupNames } from "@/hooks/useServerOptions";

interface ModuleFields {
    moduleName: string;
    serverGroup: string;
    whmPackageName: string;
    osTemplates: string[];
    type: ProductType;
}

interface ModuleConfigurationProps {
    formData: ModuleFields;
    // The product form keeps more fields than the ones used here.
    setFormData: Dispatch<SetStateAction<any>>;
}

function findServers(servers: ServerConfig[], moduleName: string, serverGroup: string): ServerConfig[] {
    return servers.filter(
        (server) =>
            server.isEnabled !== false &&
            server.module?.type === moduleName &&
            getServerGroups(server).includes(serverGroup)
    );
}

function getPlanNames(servers: ServerConfig[]): string[] {
    return Array.from(new Set(servers.flatMap((server) => server.whmPackages ?? []))).sort();
}

export function ModuleConfiguration({ formData, setFormData }: ModuleConfigurationProps) {
    const { data: servers = [], isLoading } = useGetServersQuery();
    const groupNames = useServerGroupNames([formData.serverGroup]);
    const update = (changes: Partial<ModuleFields>) =>
        setFormData((prev: ModuleFields) => ({ ...prev, ...changes }));

    const module = getServerModule(formData.moduleName);
    const isManual = formData.moduleName === MODULE_TYPE.NONE;
    const moduleOptions = MODULES_BY_PRODUCT_TYPE[formData.type] ?? [];
    const matchingServers = findServers(servers, formData.moduleName, formData.serverGroup);
    const planNames = getPlanNames(matchingServers);
    const currentPlan = formData.whmPackageName.trim();
    const planOptions = currentPlan && !planNames.includes(currentPlan) ? [currentPlan, ...planNames] : planNames;

    const changeServers = (changes: Pick<Partial<ModuleFields>, "moduleName" | "serverGroup">) => {
        const next = { ...formData, ...changes };
        const plans = getPlanNames(findServers(servers, next.moduleName, next.serverGroup));
        update({ ...changes, whmPackageName: plans.includes(currentPlan) ? currentPlan : "" });
    };

    return (
        <Card>
            <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-500/10 rounded-lg">
                        <Settings className="w-5 h-5 text-blue-500" />
                    </div>
                    <div>
                        <CardTitle className="text-base">Module Configuration</CardTitle>
                        <CardDescription>Where and how this product is set up after payment</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label className="text-sm font-medium">Module Name</Label>
                        <Select value={formData.moduleName} onValueChange={(moduleName) => changeServers({ moduleName })}>
                            <SelectTrigger className="h-10">
                                <SelectValue placeholder="Select Module" />
                            </SelectTrigger>
                            <SelectContent>
                                {moduleOptions.map((type) => (
                                    <SelectItem key={type} value={type}>{SERVER_MODULES[type].label}</SelectItem>
                                ))}
                                {!isManual && !moduleOptions.includes(formData.moduleName) && (
                                    <SelectItem value={formData.moduleName}>
                                        {formData.moduleName} (not supported for this product)
                                    </SelectItem>
                                )}
                                <SelectItem value={MODULE_TYPE.NONE}>None / Manual</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label className="text-sm font-medium">Server Group</Label>
                        <Select value={formData.serverGroup} onValueChange={(serverGroup) => changeServers({ serverGroup })}>
                            <SelectTrigger className="h-10">
                                <SelectValue placeholder="Select Server Group" />
                            </SelectTrigger>
                            <SelectContent>
                                {groupNames.map((group) => (
                                    <SelectItem key={group} value={group}>{group}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="planName" className="text-sm font-medium">
                        {module?.packageLabel ?? "Package Name"}
                    </Label>
                    {module ? (
                        <Select
                            value={currentPlan || SELECT_SENTINEL.NONE}
                            onValueChange={(plan) => update({ whmPackageName: plan === SELECT_SENTINEL.NONE ? "" : plan })}
                            disabled={isLoading}
                        >
                            <SelectTrigger id="planName" className="h-10 w-full font-mono text-sm">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={SELECT_SENTINEL.NONE}>— Select —</SelectItem>
                                {planOptions.map((plan) => (
                                    <SelectItem key={plan} value={plan}>{plan}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    ) : (
                        <Input
                            id="planName"
                            value={formData.whmPackageName}
                            onChange={(e) => update({ whmPackageName: e.target.value })}
                            placeholder="e.g. 2 GB BDIX"
                            className="h-10"
                        />
                    )}
                    {isManual && (
                        <p className="text-xs text-muted-foreground">Staff set up each order of this product by hand.</p>
                    )}
                    {module && !isLoading && planNames.length === 0 && (
                        <p className="text-xs text-amber-800 dark:text-amber-200/90">
                            No plans found for {module.label} servers in &quot;{formData.serverGroup}&quot;. Add a server
                            to this group, then press Sync in{" "}
                            <Link href="/admin/server-config" className="underline font-medium">Server Config</Link>.
                        </p>
                    )}
                </div>

                {formData.type === "vps" && module && (
                    <OsTemplatePicker
                        serverId={matchingServers[0]?.id}
                        selected={formData.osTemplates}
                        onChange={(osTemplates) => update({ osTemplates })}
                    />
                )}
            </CardContent>
        </Card>
    );
}

interface OsTemplatePickerProps {
    /** Server to read the installed operating systems from */
    serverId?: string;
    selected: string[];
    onChange: (selected: string[]) => void;
}

function OsTemplatePicker({ serverId, selected, onChange }: OsTemplatePickerProps) {
    const { data: installed = [], isFetching, error } = useGetServerOsTemplatesQuery(serverId ?? "", { skip: !serverId });
    const options = Array.from(new Set([...selected, ...installed]));

    return (
        <div className="space-y-2">
            <Label className="text-sm font-medium">Operating Systems *</Label>
            <p className="text-xs text-muted-foreground">
                Customers choose one of these at checkout. Each one must be installed on every server in the group.
            </p>
            {isFetching && <p className="text-xs text-muted-foreground">Loading from the server…</p>}
            {Boolean(error) && (
                <p className="text-xs text-destructive">
                    {apiErrorMessage(error, "Could not read the operating systems from the server.")}
                </p>
            )}
            {options.length > 0 && (
                <div className="max-h-56 space-y-2 overflow-y-auto rounded-md border p-3">
                    {options.map((name) => (
                        <div key={name} className="flex items-center gap-2">
                            <Checkbox
                                id={`os-${name}`}
                                checked={selected.includes(name)}
                                onCheckedChange={(checked) =>
                                    onChange(checked === true ? [...selected, name] : selected.filter((os) => os !== name))
                                }
                            />
                            <Label htmlFor={`os-${name}`} className="cursor-pointer font-mono text-xs font-normal">
                                {name}
                                {selected[0] === name && <span className="ml-2 text-muted-foreground">default</span>}
                            </Label>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
