import type { Product } from "@/types/admin/product";

const normalizeTerm = (value: unknown) => String(value ?? "").toLowerCase().replace(/[^a-z]/g, "");
const normalizeTld = (value: unknown) => String(value ?? "").trim().toLowerCase().replace(/^\.?/, ".");

/** Same rule as getFreeDomainType in the backend, which decides the real price. */
export function isFreeDomain(
  rule: Product["freeDomain"] | undefined,
  billingCycle: string | undefined,
  tld: string | undefined,
  period: number | undefined
): boolean {
  if (!rule?.enabled || !["once", "recurring"].includes(rule.type) || (period ?? 1) !== 1) return false;
  return (
    (rule.paymentTerms ?? []).some((term) => normalizeTerm(term) === normalizeTerm(billingCycle)) &&
    (rule.tlds ?? []).some((entry) => normalizeTld(entry) === normalizeTld(tld))
  );
}
