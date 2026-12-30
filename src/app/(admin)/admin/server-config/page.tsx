"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { RefreshCw, Plus, Trash2, Edit, Filter, X, CopyPlus } from "lucide-react";
import { useGetServersQuery, useDeleteServerMutation, useSyncServerAccountsMutation, useDuplicateServerMutation } from "@/store/api/serverApi";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { devLog } from "@/lib/devLog";
import { DataTablePagination } from "@/components/shared/DataTablePagination";
import { ConfirmActionDialog } from "@/components/shared/ConfirmActionDialog";
import { ServerGroupsCard } from "@/components/admin/servers/ServerGroupsCard";
import { TestConnectionButton } from "@/components/admin/servers/TestConnectionButton";
import { getServerModule } from "@/constants/serverModules";
import { useServerGroupNames, useServerLocations } from "@/hooks/useServerOptions";
import { apiErrorMessage } from "@/lib/apiErrorMessage";
import { getServerGroups, type ServerConfig } from "@/types/admin";

export default function ServerConfigPage() {
    const { data: servers = [], isLoading, refetch } = useGetServersQuery();
    const [deleteServer] = useDeleteServerMutation();
    const [duplicateServer] = useDuplicateServerMutation();
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(20);

    const [filterGroup, setFilterGroup] = useState("all");
    const [filterLocation, setFilterLocation] = useState("all");
    const groupNames = useServerGroupNames();
    const locations = useServerLocations();

    const handleGroupChange = (value: string) => {
        setFilterGroup(value);
        setPage(1);
    };
    const handleLocationChange = (value: string) => {
        setFilterLocation(value);
        setPage(1);
    };

    const handleDeleteServer = async (id: string) => {
        try {
            await deleteServer(id).unwrap();
            toast.success("Server deleted successfully");
        } catch (error) {
            toast.error("Failed to delete server");
            devLog(error);
        }
    };

    const handleDuplicateServer = async (id: string) => {
        try {
            const cloned = await duplicateServer(id).unwrap();
            toast.success("Server duplicated. Opening copy in editor…");
            if (typeof window !== "undefined") {
                window.location.href = `/admin/server-config/${(cloned as any).id ?? (cloned as any)._id}`;
            }
        } catch (error) {
            toast.error("Failed to duplicate server");
            devLog(error);
        }
    };

    const handleRefresh = () => {
        refetch();
        toast.info("Refreshed server data");
    };

    const resetFilters = () => {
        setFilterGroup("all");
        setFilterLocation("all");
        setPage(1);
    };

    // Filter servers (server can be in multiple groups)
    const filteredServers = servers.filter((server) => {
        const serverGroups = getServerGroups(server);
        const matchesGroup = filterGroup === "all" || serverGroups.includes(filterGroup);
        const matchesLocation = filterLocation === "all" || server.location === filterLocation;
        return matchesGroup && matchesLocation;
    });
    const paginatedServers = filteredServers.slice((page - 1) * pageSize, page * pageSize);
    const totalPages = Math.ceil(filteredServers.length / pageSize) || 1;

    const serverTypes = Array.from(new Set(paginatedServers.map((s) => s.module.type)));

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-[500px]">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Servers</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Connect the servers where customer hosting accounts and VPS are created.
                    </p>
                </div>
                <Button size="sm" variant="outline" onClick={handleRefresh}>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh
                </Button>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                <Link href="/admin/server-config/add">
                    <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        Add New Server
                    </Button>
                </Link>

                <div className="flex flex-wrap gap-2 items-center">
                    <div className="flex items-center gap-2">
                        <Filter className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Filters:</span>
                    </div>

                    <Select value={filterGroup} onValueChange={handleGroupChange}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Filter by Group" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Groups</SelectItem>
                            {groupNames.map((group) => (
                                <SelectItem key={group} value={group}>
                                    {group}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select value={filterLocation} onValueChange={handleLocationChange}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Filter by Location" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Locations</SelectItem>
                            {locations.map((location) => (
                                <SelectItem key={location} value={location}>
                                    {location}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {(filterGroup !== "all" || filterLocation !== "all") && (
                        <Button variant="ghost" size="sm" onClick={resetFilters} className="h-8 px-2 lg:px-3">
                            <X className="w-4 h-4 mr-2" />
                            Reset
                        </Button>
                    )}
                </div>
            </div>

            {/* Servers Table */}
            <Card>
                <CardHeader className="bg-primary text-primary-foreground">
                    <div className="grid grid-cols-6 gap-4 font-semibold">
                        <div>Server Name</div>
                        <div>IP Address</div>
                        <div>Accounts</div>
                        <div>Status</div>
                        <div>Connection</div>
                        <div></div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {filteredServers.length === 0 ? (
                        <div className="p-8 text-center text-muted-foreground">
                            {servers.length === 0
                                ? 'No servers configured yet. Click "Add New Server" to get started.'
                                : "No servers match your current filters."}
                        </div>
                    ) : (
                        <>
                            {serverTypes.map((type) => (
                                <div key={type}>
                                    <div className="bg-muted/30 px-4 py-2 font-semibold text-sm border-b">
                                        {getServerModule(type)?.label ?? `${type} (not supported)`}
                                    </div>
                                    {paginatedServers
                                        .filter((s) => s.module.type === type)
                                        .map((server) => (
                                            <ServerRow
                                                key={server.id}
                                                server={server}
                                                onDelete={() => handleDeleteServer(server.id)}
                                                onDuplicate={() => handleDuplicateServer(server.id)}
                                            />
                                        ))}
                                </div>
                            ))}
                        </>
                    )}
                </CardContent>
            </Card>
            <DataTablePagination
                page={page}
                totalPages={totalPages}
                totalItems={filteredServers.length}
                pageSize={pageSize}
                currentCount={paginatedServers.length}
                itemLabel="servers"
                onPageChange={setPage}
                onPageSizeChange={(value) => {
                    setPageSize(value);
                    setPage(1);
                }}
            />
            <ServerGroupsCard />
        </div>
    );
}

function ServerRow({ server, onDelete, onDuplicate }: { server: ServerConfig; onDelete: () => void; onDuplicate: () => void }) {
    const [syncAccounts, { isLoading: isSyncing }] = useSyncServerAccountsMutation();
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const serverModule = getServerModule(server.module?.type);
    const accountsDisplay =
        server.accountCount != null
            ? `${server.accountCount} / ${server.maxAccounts ?? 200}`
            : "—";

    const handleSyncAccounts = async () => {
        try {
            const result = await syncAccounts(server.id).unwrap();
            toast.success(`Synced: ${result.count}/${result.maxAccounts} ${serverModule?.accountsLabel}, ${result.packageCount} plan(s)`);
        } catch (err: unknown) {
            toast.error(apiErrorMessage(err, "Failed to sync the server"));
        }
    };

    return (
        <div className="border-b last:border-0 hover:bg-muted/5 transition-colors">
            <div className="grid grid-cols-6 gap-4 px-4 py-3 items-center">
                <div className="overflow-hidden">
                    <Link
                        href={`/admin/server-config/${server.id}`}
                        className="text-primary hover:underline font-medium truncate block"
                    >
                        {server.name}
                    </Link>
                    <div className="text-xs text-muted-foreground mt-1 flex flex-wrap gap-x-2 gap-y-0.5">
                        {getServerGroups(server).map((g) => (
                            <span key={g}>{g}</span>
                        ))}
                        {server.location && <span>({server.location})</span>}
                    </div>
                </div>
                <div className="text-sm font-mono truncate">{server.ipAddress}</div>
                <div className="text-sm flex items-center gap-2">
                    {accountsDisplay}
                    {serverModule && (
                        <Button
                            size="sm"
                            variant="outline"
                            className="h-7 px-2"
                            onClick={handleSyncAccounts}
                            disabled={isSyncing}
                            title={`Sync the number of ${serverModule.accountsLabel} and the plans`}
                        >
                            {isSyncing ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                                <RefreshCw className="w-3.5 h-3.5" />
                            )}
                        </Button>
                    )}
                </div>
                <div>
                    <Badge
                        variant={server.isEnabled ? "default" : "secondary"}
                        className={server.isEnabled ? "bg-green-500 hover:bg-green-600" : ""}
                    >
                        {server.isEnabled ? "Active" : "Disabled"}
                    </Badge>
                </div>
                <div>{serverModule && <TestConnectionButton serverId={server.id} />}</div>
                <div className="flex gap-2 justify-end">
                    <Link href={`/admin/server-config/${server.id}`}>
                        <Button size="icon" variant="ghost" title="Edit Server">
                            <Edit className="w-4 h-4" />
                        </Button>
                    </Link>

                    <Button
                        size="icon"
                        variant="ghost"
                        title="Duplicate Server"
                        onClick={onDuplicate}
                    >
                        <CopyPlus className="w-4 h-4" />
                    </Button>

                    <Button
                        size="icon"
                        variant="ghost"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        title="Delete Server"
                        onClick={() => setShowDeleteConfirm(true)}
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            </div>
            <ConfirmActionDialog
                open={showDeleteConfirm}
                onOpenChange={setShowDeleteConfirm}
                title="Delete server?"
                description={`This action cannot be undone. The server "${server.name}" will be permanently removed.`}
                confirmLabel="Delete"
                onConfirm={() => {
                    onDelete();
                    setShowDeleteConfirm(false);
                }}
            />
        </div>
    );
}
