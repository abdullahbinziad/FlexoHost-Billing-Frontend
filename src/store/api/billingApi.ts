import { api } from "./baseApi";
import type { ApiResponse } from "@/types/api";

export interface WalletSummary {
  balances: Array<{ currency: string; balance: number }>;
  history: Array<{
    id: string;
    date: string;
    type: string;
    currency: string;
    /** Positive when credit was added, negative when it was used */
    amount: number;
    invoiceId?: string;
    note?: string;
  }>;
}

export interface WalletPaymentResult {
  invoiceId: string;
  status: string;
  applied: number;
  balanceDue: number;
}

export interface RenewalInvoiceResult {
  invoiceId: string;
  invoiceNumber: string;
  status: string;
  reusedExisting: boolean;
}

export interface BillingCheckIssue {
  _id: string;
  kind: string;
  message: string;
  linkPath?: string;
  status: "OPEN" | "RESOLVED";
  lastSeenAt: string;
  resolvedAt?: string;
  createdAt: string;
}

export interface FailedBillingEvent {
  _id: string;
  type: string;
  aggregateId: string;
  attempts: number;
  lastError?: string;
  createdAt: string;
}

export const billingApi = api.injectEndpoints({
  endpoints: (builder) => ({
    /** Account credit. Staff pass the customer's clientId; customers get their own. */
    getWallet: builder.query<WalletSummary, { clientId: string }>({
      query: ({ clientId }) => ({ url: "/billing/wallet", params: { clientId } }),
      transformResponse: (response: ApiResponse<WalletSummary>) => response.data ?? { balances: [], history: [] },
      providesTags: ["Wallet"],
    }),
    payFromWallet: builder.mutation<WalletPaymentResult, { invoiceId: string }>({
      query: (body) => ({ url: "/billing/wallet/pay", method: "POST", body }),
      transformResponse: (response: ApiResponse<WalletPaymentResult>) => response.data as WalletPaymentResult,
      invalidatesTags: ["Wallet", "Invoice", "Transaction", "Service", "Domain"],
    }),
    /** The open renewal invoice of a service; the backend makes one when there is none. */
    createRenewalInvoice: builder.mutation<RenewalInvoiceResult, { clientId: string; serviceId: string }>({
      query: ({ clientId, serviceId }) => ({
        url: `/services/client/${clientId}/${serviceId}/renewal-invoice`,
        method: "POST",
      }),
      transformResponse: (response: ApiResponse<RenewalInvoiceResult>) => response.data as RenewalInvoiceResult,
      invalidatesTags: ["Invoice"],
    }),
    setServiceAutoRenew: builder.mutation<
      { autoRenew: boolean; nextDueDate: string },
      { clientId: string; serviceId: string; enabled: boolean }
    >({
      query: ({ clientId, serviceId, enabled }) => ({
        url: `/services/client/${clientId}/${serviceId}/auto-renew`,
        method: "PATCH",
        body: { enabled },
      }),
      transformResponse: (response: ApiResponse<{ autoRenew: boolean; nextDueDate: string }>) =>
        response.data as { autoRenew: boolean; nextDueDate: string },
      invalidatesTags: ["Service", "Domain"],
    }),
    getBillingCheckIssues: builder.query<BillingCheckIssue[], { status: "OPEN" | "RESOLVED" }>({
      query: (params) => ({ url: "/billing/reconciliation", params }),
      transformResponse: (response: ApiResponse<BillingCheckIssue[]>) => response.data ?? [],
      providesTags: ["BillingCheck"],
    }),
    getFailedBillingEvents: builder.query<FailedBillingEvent[], void>({
      query: () => ({ url: "/billing/events", params: { status: "DEAD" } }),
      transformResponse: (response: ApiResponse<FailedBillingEvent[]>) => response.data ?? [],
      providesTags: ["BillingCheck"],
    }),
    retryBillingEvent: builder.mutation<void, string>({
      query: (eventId) => ({ url: `/billing/events/${eventId}/retry`, method: "POST" }),
      invalidatesTags: ["BillingCheck"],
    }),
  }),
});

export const {
  useGetWalletQuery,
  usePayFromWalletMutation,
  useCreateRenewalInvoiceMutation,
  useSetServiceAutoRenewMutation,
  useGetBillingCheckIssuesQuery,
  useGetFailedBillingEventsQuery,
  useRetryBillingEventMutation,
} = billingApi;
