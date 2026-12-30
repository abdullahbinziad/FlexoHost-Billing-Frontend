"use client";

import { useState } from "react";
import { Edit, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmActionDialog } from "@/components/shared/ConfirmActionDialog";
import { apiErrorMessage } from "@/lib/apiErrorMessage";
import { useDeleteServerGroupMutation, useGetServerGroupsQuery } from "@/store/api/serverApi";
import type { ServerGroup } from "@/types/admin";
import { ServerGroupForm } from "./ServerGroupForm";

export function ServerGroupsCard() {
    const { data: groups = [] } = useGetServerGroupsQuery();
    const [deleteGroup] = useDeleteServerGroupMutation();
    const [editing, setEditing] = useState<ServerGroup | "new" | null>(null);
    const [deleting, setDeleting] = useState<ServerGroup | null>(null);

    const handleDelete = async () => {
        if (!deleting) return;
        try {
            await deleteGroup(deleting.id).unwrap();
            toast.success("Server group deleted");
        } catch (error) {
            toast.error(apiErrorMessage(error, "Failed to delete the server group"));
        }
        setDeleting(null);
    };

    return (
        <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
                <div>
                    <CardTitle className="text-base">Server Groups</CardTitle>
                    <CardDescription>
                        A product is set up on a server of its group. Orders never go to a server of another group.
                    </CardDescription>
                </div>
                <Button size="sm" variant="outline" onClick={() => setEditing("new")}>
                    <Plus className="mr-2 h-4 w-4" />
                    New Group
                </Button>
            </CardHeader>
            <CardContent className="divide-y">
                {groups.map((group) => (
                    <div key={group.id} className="flex items-center justify-between gap-4 py-2">
                        <div>
                            <p className="text-sm font-medium">{group.name}</p>
                            <p className="text-xs text-muted-foreground">
                                {group.servers.length} server(s) ·{" "}
                                {group.fillType === "fill-until-full" ? "Fill one server first" : "Least full server first"}
                            </p>
                        </div>
                        <div className="flex gap-1">
                            <Button size="icon" variant="ghost" aria-label={`Edit ${group.name}`} onClick={() => setEditing(group)}>
                                <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                                size="icon"
                                variant="ghost"
                                aria-label={`Delete ${group.name}`}
                                className="text-destructive hover:text-destructive"
                                onClick={() => setDeleting(group)}
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                ))}
            </CardContent>
            {editing && (
                <ServerGroupForm group={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />
            )}
            <ConfirmActionDialog
                open={Boolean(deleting)}
                onOpenChange={(open) => !open && setDeleting(null)}
                title="Delete server group?"
                description={`"${deleting?.name}" will be removed. A group that is still used by a server or product cannot be deleted.`}
                confirmLabel="Delete"
                onConfirm={handleDelete}
            />
        </Card>
    );
}
