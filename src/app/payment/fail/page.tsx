import { StatusCard } from "@/components/shared/StatusCard";

export default function PaymentFailPage() {
  return (
    <StatusCard title="Payment not confirmed" action={{ label: "View my invoices", href: "/invoices" }}>
      <p>
        We could not confirm your payment. If money was taken from your account, check the invoice
        again in a few minutes before you pay a second time.
      </p>
    </StatusCard>
  );
}
