/**
 * Invoice-related constants
 */
import { INVOICE_STATUS } from "@/constants/status";

/** An overdue invoice can still be paid */
export const isPayableStatus = (status: string): boolean =>
  status === INVOICE_STATUS.UNPAID || status === INVOICE_STATUS.OVERDUE;

export const PAYMENT_METHODS = [
  { id: "sslcommerz", name: "SSLCommerz - Cards, mobile banking and net banking" },
] as const;

export const A4_DIMENSIONS = {
  widthMm: 210,
  heightMm: 297,
} as const;
