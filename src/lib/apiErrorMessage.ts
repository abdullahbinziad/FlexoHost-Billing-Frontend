/** The message the API sent with a failed request, or the fallback. */
export function apiErrorMessage(error: unknown, fallback: string): string {
    const message = (error as { data?: { message?: unknown } } | undefined)?.data?.message;
    return typeof message === "string" && message ? message : fallback;
}
