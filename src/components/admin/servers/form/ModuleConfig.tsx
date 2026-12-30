"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { ServerConfig } from "@/types/admin";
import { Database } from "lucide-react";
import { SERVER_MODULES, getServerModule } from "@/constants/serverModules";
import { TestConnectionButton } from "../TestConnectionButton";

type Module = ServerConfig["module"];

interface ModuleConfigProps {
    /** Set once the server is saved */
    serverId?: string;
    module: Module;
    onChange: (changes: Partial<Module>) => void;
}

export function ModuleConfig({ serverId, module, onChange }: ModuleConfigProps) {
    const info = getServerModule(module.type);

    const handleTypeChange = (type: string) => {
        const port = module.isPortOverride ? module.port : SERVER_MODULES[type].defaultPort;
        onChange({ type, port });
    };

    return (
        <Card className="border-l-4 border-l-purple-500 overflow-hidden">
            <CardHeader className="bg-muted/10 pb-3">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-500/10 rounded-lg">
                        <Database className="w-5 h-5 text-purple-500" />
                    </div>
                    <div>
                        <CardTitle className="text-base">Module Settings</CardTitle>
                        <CardDescription>Control panel connection details</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
                <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Control Panel Module *</Label>
                    <div className="flex items-center gap-3">
                        <Select value={module.type} onValueChange={handleTypeChange}>
                            <SelectTrigger className="h-9 flex-1">
                                <SelectValue placeholder="Select module" />
                            </SelectTrigger>
                            <SelectContent>
                                {Object.entries(SERVER_MODULES).map(([type, { label }]) => (
                                    <SelectItem key={type} value={type}>{label}</SelectItem>
                                ))}
                                {!info && (
                                    <SelectItem value={module.type}>{module.type} (not supported)</SelectItem>
                                )}
                            </SelectContent>
                        </Select>
                        {serverId && <TestConnectionButton serverId={serverId} />}
                    </div>
                    <p className="text-xs text-muted-foreground">
                        {serverId
                            ? "The test uses the saved settings. Save your changes before you test."
                            : "You can test the connection after you save the server."}
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <Label htmlFor="moduleUsername" className="text-xs font-medium text-muted-foreground">
                            {info?.usernameLabel ?? "Username"} *
                        </Label>
                        <Input
                            id="moduleUsername"
                            value={module.username}
                            onChange={(e) => onChange({ username: e.target.value })}
                            placeholder={info?.usernamePlaceholder}
                            autoComplete="off"
                            required
                            className="h-9"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="moduleSecret" className="text-xs font-medium text-muted-foreground">
                            {info?.secretLabel ?? "API Token"} *
                        </Label>
                        <Input
                            id="moduleSecret"
                            type="password"
                            value={module.apiToken ?? ""}
                            onChange={(e) => onChange({ apiToken: e.target.value })}
                            placeholder={module.hasApiToken ? "Saved. Leave blank to keep it." : ""}
                            autoComplete="new-password"
                            required={!module.hasApiToken}
                            className="h-9 font-mono"
                        />
                        {info && <p className="text-xs text-muted-foreground">{info.secretHint}</p>}
                    </div>
                </div>

                <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Port</Label>
                    <div className="flex items-center gap-4">
                        <Input
                            type="number"
                            aria-label="Port"
                            value={module.port}
                            onChange={(e) => onChange({ port: Number(e.target.value) })}
                            disabled={!module.isPortOverride}
                            className="h-9 w-28 font-mono text-sm"
                        />
                        <ModuleCheckbox
                            id="isPortOverride"
                            label="Use another port"
                            checked={module.isPortOverride}
                            onChange={(isPortOverride) =>
                                onChange({ isPortOverride, ...(!isPortOverride && info ? { port: info.defaultPort } : {}) })
                            }
                        />
                    </div>
                </div>

                <div className="space-y-3 rounded-md border p-3">
                    <ModuleCheckbox
                        id="isSecure"
                        label="Use a secure connection (SSL/TLS)"
                        checked={module.isSecure}
                        onChange={(isSecure) => onChange({ isSecure })}
                    />
                    <ModuleCheckbox
                        id="rejectUnauthorized"
                        label="Verify the SSL certificate"
                        checked={module.rejectUnauthorized !== false}
                        disabled={!module.isSecure}
                        onChange={(rejectUnauthorized) => onChange({ rejectUnauthorized })}
                    />
                    {module.isSecure && module.rejectUnauthorized === false && (
                        <p className="text-xs text-amber-700 dark:text-amber-400">
                            Only turn this off for a server with a self-signed certificate. Someone on the network
                            could then read the API credentials.
                        </p>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}

interface ModuleCheckboxProps {
    id: string;
    label: string;
    checked: boolean;
    disabled?: boolean;
    onChange: (checked: boolean) => void;
}

function ModuleCheckbox({ id, label, checked, disabled, onChange }: ModuleCheckboxProps) {
    return (
        <div className="flex items-center space-x-2">
            <Checkbox id={id} checked={checked} disabled={disabled} onCheckedChange={(value) => onChange(value === true)} />
            <Label htmlFor={id} className="cursor-pointer text-sm font-normal">{label}</Label>
        </div>
    );
}
