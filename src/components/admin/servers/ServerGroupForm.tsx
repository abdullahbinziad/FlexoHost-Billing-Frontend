"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { apiErrorMessage } from "@/lib/apiErrorMessage";
import { useCreateServerGroupMutation, useGetServersQuery, useUpdateServerGroupMutation } from "@/store/api/serverApi";
import type { ServerGroup } from "@/types/admin";

const FILL_TYPES: Array<{ value: ServerGroup["fillType"]; label: string; hint: string }> = [
    { value: "least-full", label: "Least full server first", hint: "Spreads new accounts over all servers." },
    { value: "fill-until-full", label: "Fill one server first", hint: "Moves to the next server when one is full." },
];

interface ServerGroupFormProps {
    /** Leave out to create a group */
    group?: ServerGroup;
    onClose: () => void;
}

export function ServerGroupForm({ group, onClose }: ServerGroupFormProps) {
    const { data: servers = [] } = useGetServersQuery();
    const [createGroup, { isLoading: isCreating }] = useCreateServerGroupMutation();
    const [updateGroup, { isLoading: isUpdating }] = useUpdateServerGroupMutation();
    const [name, setName] = useState(group?.name ?? "");
    const [fillType, setFillType] = useState<ServerGroup["fillType"]>(group?.fillType ?? "least-full");
    const [members, setMembers] = useState<string[]>(group?.servers ?? []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (group) await updateGroup({ id: group.id, data: { fillType, servers: members } }).unwrap();
            else await createGroup({ name: name.trim(), fillType, servers: members }).unwrap();
            toast.success("Server group saved");
            onClose();
        } catch (error) {
            toast.error(apiErrorMessage(error, "Failed to save the server group"));
        }
    };

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{group ? `Edit group: ${group.name}` : "New server group"}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-5">
                    {!group && (
                        <div className="space-y-2">
                            <Label htmlFor="groupName">Group name *</Label>
                            <Input
                                id="groupName"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g., Singapore VPS"
                                required
                            />
                            <p className="text-xs text-muted-foreground">The name cannot be changed later.</p>
                        </div>
                    )}

                    <div className="space-y-2">
                        <Label>Which server gets a new order?</Label>
                        <RadioGroup value={fillType} onValueChange={(value) => setFillType(value as ServerGroup["fillType"])}>
                            {FILL_TYPES.map(({ value, label, hint }) => (
                                <div key={value} className="flex items-start gap-2">
                                    <RadioGroupItem value={value} id={value} className="mt-0.5" />
                                    <Label htmlFor={value} className="cursor-pointer font-normal">
                                        {label}
                                        <span className="block text-xs text-muted-foreground">{hint}</span>
                                    </Label>
                                </div>
                            ))}
                        </RadioGroup>
                    </div>

                    <div className="space-y-2">
                        <Label>Servers</Label>
                        <div className="max-h-56 space-y-2 overflow-y-auto rounded-md border p-3">
                            {servers.length === 0 && <p className="text-sm text-muted-foreground">No servers yet.</p>}
                            {servers.map((server) => (
                                <div key={server.id} className="flex items-center gap-2">
                                    <Checkbox
                                        id={`member-${server.id}`}
                                        checked={members.includes(server.id)}
                                        onCheckedChange={(checked) =>
                                            setMembers((prev) =>
                                                checked === true ? [...prev, server.id] : prev.filter((id) => id !== server.id)
                                            )
                                        }
                                    />
                                    <Label htmlFor={`member-${server.id}`} className="cursor-pointer font-normal">
                                        {server.name} <span className="text-muted-foreground">({server.location})</span>
                                    </Label>
                                </div>
                            ))}
                        </div>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                        <Button type="submit" disabled={isCreating || isUpdating}>Save</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
