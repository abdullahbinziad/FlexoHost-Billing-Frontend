"use client";

import { ServerForm } from "@/components/admin/servers/ServerForm";
import { devLog } from "@/lib/devLog";
import { apiErrorMessage } from "@/lib/apiErrorMessage";
import { ServerConfig } from "@/types/admin";
import { PageHeader } from "@/components/ui/page-header";
import { useRouter } from "next/navigation";
import { useAddServerMutation } from "@/store/api/serverApi";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function AddServerPage() {
    const router = useRouter();
    const [addServer, { isLoading }] = useAddServerMutation();

    const handleSubmit = async (data: Omit<ServerConfig, "id">) => {
        try {
            const server = await addServer(data).unwrap();
            toast.success("Server saved. Test the connection next.");
            router.push(`/admin/server-config/${server.id}`);
        } catch (error) {
            toast.error(apiErrorMessage(error, "Failed to create server"));
            devLog(error);
        }
    };

    const handleCancel = () => {
        router.push("/admin/server-config");
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Add New Server"
                description="Configure a new hosting server connection."
                breadcrumbs={[
                    { label: "Server Config", href: "/admin/server-config" },
                    { label: "Add New Server" }
                ]}
                backHref="/admin/server-config"
            />
            {isLoading ? (
                <div className="flex justify-center py-8">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            ) : (
                <ServerForm
                    onSubmit={handleSubmit}
                    onCancel={handleCancel}
                />
            )}
        </div>
    );
}
