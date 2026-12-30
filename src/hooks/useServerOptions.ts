import { useMemo } from "react";
import { useGetServerGroupsQuery, useGetServersQuery } from "@/store/api/serverApi";

const SUGGESTED_LOCATIONS = ["Bangladesh", "USA", "Singapore", "Malaysia", "Germany", "Finland"];

const unique = (values: Array<string | undefined>): string[] =>
    Array.from(new Set(values.map((value) => String(value || "").trim()).filter(Boolean)));

/** Server group names. `selected` stays in the list even if that group no longer exists. */
export function useServerGroupNames(selected: string[] = []): string[] {
    const { data: groups } = useGetServerGroupsQuery();
    const selectedKey = selected.join(",");
    return useMemo(
        () => unique([...(groups ?? []).map((group) => group.name), ...selectedKey.split(",")]),
        [groups, selectedKey]
    );
}

/** Locations already used by servers, then common suggestions. */
export function useServerLocations(): string[] {
    const { data: servers } = useGetServersQuery();
    return useMemo(() => unique([...(servers ?? []).map((server) => server.location), ...SUGGESTED_LOCATIONS]), [servers]);
}
