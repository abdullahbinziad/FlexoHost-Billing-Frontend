"use client";

import { Loader2, PlugZap } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/lib/apiErrorMessage";
import { useTestServerConnectionMutation } from "@/store/api/serverApi";

export function TestConnectionButton({ serverId }: { serverId: string }) {
    const [testConnection, { isLoading }] = useTestServerConnectionMutation();

    const handleTest = async () => {
        try {
            const result = await testConnection(serverId).unwrap();
            toast.success(result.message || "Connection successful");
        } catch (error) {
            toast.error(apiErrorMessage(error, "Connection failed"));
        }
    };

    return (
        <Button type="button" variant="outline" size="sm" onClick={handleTest} disabled={isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlugZap className="mr-2 h-4 w-4" />}
            Test
        </Button>
    );
}
