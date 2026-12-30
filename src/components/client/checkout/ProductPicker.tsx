"use client";

import Link from "next/link";
import { useSelector } from "react-redux";
import { Globe, Loader2 } from "lucide-react";
import type { RootState } from "@/store";
import { Button } from "@/components/ui/button";
import { useFormatCurrency } from "@/hooks/useFormatCurrency";
import { useGetStoreProductsQuery } from "@/store/api/storeApi";
import type { CurrencyPricing, Product } from "@/types/admin/product";

const CYCLES = [
  ["monthly", "month"],
  ["quarterly", "3 months"],
  ["semiAnnually", "6 months"],
  ["annually", "year"],
  ["biennially", "2 years"],
  ["triennially", "3 years"],
] as const;

function startingPrice(product: Product, currency: string) {
  const pricing: CurrencyPricing | undefined =
    product.pricing?.find((entry) => entry.currency === currency) ?? product.pricing?.[0];
  if (!pricing) return null;
  const cycle = CYCLES.find(([key]) => pricing[key]?.enable);
  return cycle ? { amount: pricing[cycle[0]].price, currency: pricing.currency, per: cycle[1] } : null;
}

/** Shown on /checkout when no product was chosen yet. */
export function ProductPicker({ type }: { type?: string }) {
  const formatCurrency = useFormatCurrency();
  const currency = useSelector((state: RootState) => state.currency.selectedCurrency.code);
  const { data, isLoading, error } = useGetStoreProductsQuery({ limit: 100, ...(type && { type }) });
  const products = (data?.products ?? []).filter((product) => product.type !== "domain");

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 sm:text-3xl">Choose a service</h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Pick a plan to continue to checkout.</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : error ? (
        <p className="py-12 text-center text-red-600 dark:text-red-400">
          Failed to load the plans. Please refresh the page.
        </p>
      ) : (
        <>
          {products.length === 0 && (
            <p className="py-8 text-center text-gray-600 dark:text-gray-400">No plans are available right now.</p>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => {
              const id = product.id ?? (product as unknown as { _id: string })._id;
              const price = startingPrice(product, currency);
              const isSoldOut = product.stock === 0;
              return (
                <div
                  key={id}
                  className="flex flex-col rounded-lg border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
                >
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    {product.group || product.type}
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-gray-900 dark:text-gray-100">{product.name}</h2>
                  <p className="mt-2 text-gray-900 dark:text-gray-100">
                    {price ? (
                      <>
                        <span className="text-2xl font-bold">{formatCurrency(price.amount, price.currency)}</span>
                        <span className="text-sm text-gray-600 dark:text-gray-400"> / {price.per}</span>
                      </>
                    ) : (
                      <span className="text-2xl font-bold">Free</span>
                    )}
                  </p>
                  {product.features?.length > 0 && (
                    <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-gray-600 dark:text-gray-400">
                      {product.features.slice(0, 6).map((feature) => (
                        <li key={feature}>{feature}</li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-auto pt-5">
                    {isSoldOut ? (
                      <Button className="w-full" disabled>
                        Out of stock
                      </Button>
                    ) : (
                      <Button asChild className="w-full">
                        <Link href={`/checkout?product=${id}`}>Order Now</Link>
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Globe className="h-5 w-5 shrink-0 text-primary" />
          <p className="text-sm text-gray-900 dark:text-gray-100">Only need a domain name?</p>
        </div>
        <Button asChild variant="outline">
          <Link href="/checkout?mode=domain">Register a domain</Link>
        </Button>
      </div>
    </div>
  );
}
