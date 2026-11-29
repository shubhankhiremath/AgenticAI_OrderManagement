export const DEMO_ORDER_IDS: { id: string; label: string; trait: string }[] = [
  {
    id: "e481f51cbdc54678b7cc49136f2d6af7",
    label: "On-time delivered",
    trait: "Standard successful delivery",
  },
  {
    id: "203096f03d82e0dffbc41ebc2e2bcfb7",
    label: "Late delivery",
    trait: "Delivery delayed past estimate",
  },
  {
    id: "ee64d42b8cf066f35eac1cf57de1aa85",
    label: "Shipped not delivered",
    trait: "Shipped, estimate elapsed, not delivered",
  },
  {
    id: "a4489514b049bf2b2ff37b7d3e0c6297",
    label: "Multiple items",
    trait: "Larger order, multi-item",
  },
  {
    id: "8e17062e120c561a8dc0945b09c211f8",
    label: "High review score",
    trait: "Positive 5-star review",
  },
];

export const CHAT_EXAMPLES: string[] = [
  "Check order 203096f03d82e0dffbc41ebc2e2bcfb7 — is it delayed?",
  "What is the status of order e481f51cbdc54678b7cc49136f2d6af7?",
  "What is the return policy? When can items be returned?",
  "Can I cancel order ee64d42b8cf066f35eac1cf57de1aa85?",
  "Why was 203096f03d82e0dffbc41ebc2e2bcfb7 flagged? What should I do?",
  "Show me the payment details for e481f51cbdc54678b7cc49136f2d6af7",
];

export const POLICY_EXAMPLES: string[] = [
  "What is the return eligibility window after delivery?",
  "Can I get a full refund after the product is delivered?",
  "When can an order be cancelled? What are the cutoffs?",
  "What is the SLA for delivery to rural areas?",
  "How long does it take to process a boleto payment?",
  "What channels are available for customer support and their SLAs?",
  "Explain the exception handling and compensation rules for delays.",
];

export const STATUS_COLORS: Record<string, string> = {
  delivered: "bg-emerald-100 text-emerald-700 ring-emerald-600/20",
  shipped: "bg-sky-100 text-sky-700 ring-sky-600/20",
  canceled: "bg-rose-100 text-rose-700 ring-rose-600/20",
  unavailable: "bg-slate-100 text-slate-700 ring-slate-600/20",
  invoiced: "bg-violet-100 text-violet-700 ring-violet-600/20",
  processing: "bg-amber-100 text-amber-700 ring-amber-600/20",
  approved: "bg-indigo-100 text-indigo-700 ring-indigo-600/20",
  created: "bg-slate-100 text-slate-700 ring-slate-600/20",
};

export function severityBadge(sev: string | null | undefined): string {
  switch (sev?.toUpperCase()) {
    case "HIGH":
      return "bg-rose-100 text-rose-700 ring-rose-600/20";
    case "MEDIUM":
      return "bg-amber-100 text-amber-700 ring-amber-600/20";
    case "LOW":
      return "bg-sky-100 text-sky-700 ring-sky-600/20";
    default:
      return "bg-slate-100 text-slate-700 ring-slate-600/20";
  }
}
