import axios, { AxiosError } from "axios";
import type {
  ChatRequest,
  ChatResponse,
  DashboardMetrics,
  ExceptionPayload,
  HealthPayload,
  OrderDetailsPayload,
  OrderItemsPayload,
  OrderPaymentPayload,
  OrderReviewsPayload,
  OrderStatusPayload,
  PolicyQueryResult,
  SupportTicketPayload,
  SupportTicketRequest,
} from "./types";

const BASE_URL = (import.meta.env.VITE_API_URL as string | undefined)
  ?.replace(/\/$/, "") ?? "";

const http = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 60_000,
});

export function getApiBaseUrl(): string {
  return BASE_URL;
}

export function extractError(err: unknown, fallback = "Request failed"): string {
  if (err instanceof AxiosError) {
    const detail = (err.response?.data as { detail?: unknown } | undefined)?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) return detail.map((d) => (d as { msg?: string }).msg || String(d)).join("; ");
    if (err.code === "ERR_NETWORK") return "Network error. Is the backend running and reachable?";
    if (err.message) return err.message;
  }
  if (err instanceof Error) return err.message;
  return fallback;
}

export async function healthCheck(): Promise<HealthPayload> {
  const res = await http.get<HealthPayload>("/health");
  return res.data;
}

export async function postChat(payload: ChatRequest): Promise<ChatResponse> {
  const res = await http.post<ChatResponse>("/api/chat", payload);
  return res.data;
}

export async function getDashboard(): Promise<DashboardMetrics> {
  const res = await http.get<DashboardMetrics>("/api/dashboard");
  return res.data;
}

export async function getOrderStatus(orderId: string): Promise<OrderStatusPayload> {
  const res = await http.get<OrderStatusPayload>(`/api/orders/${encodeURIComponent(orderId)}/status`);
  return res.data;
}

export async function getOrderDetails(orderId: string): Promise<OrderDetailsPayload> {
  const res = await http.get<OrderDetailsPayload>(`/api/orders/${encodeURIComponent(orderId)}`);
  return res.data;
}

export async function getOrderItems(orderId: string): Promise<OrderItemsPayload> {
  const res = await http.get<OrderItemsPayload>(`/api/orders/${encodeURIComponent(orderId)}/items`);
  return res.data;
}

export async function getOrderPayments(orderId: string): Promise<OrderPaymentPayload> {
  // payments are embedded in order details, but also fetched via detail endpoint;
  // keep a thin wrapper in case we later add a dedicated endpoint.
  const d = await getOrderDetails(orderId);
  if (!d.found) {
    return {
      found: false,
      order_id: orderId,
      payments: [],
      error: d.error,
    };
  }
  const payments = d.payments ?? [];
  return {
    found: true,
    order_id: d.order_id,
    payment_count: payments.length,
    total_payment_value: Number(
      payments.reduce((acc, p) => acc + Number(p.payment_value || 0), 0).toFixed(2),
    ),
    payments,
  };
}

export async function getOrderReviews(orderId: string): Promise<OrderReviewsPayload> {
  const d = await getOrderDetails(orderId);
  if (!d.found) {
    return {
      found: false,
      order_id: orderId,
      reviews: [],
      error: d.error,
    };
  }
  const reviews = d.reviews ?? [];
  return {
    found: true,
    order_id: d.order_id,
    review_count: reviews.length,
    reviews,
  };
}

export async function getOrderExceptions(orderId: string): Promise<ExceptionPayload> {
  const res = await http.get<ExceptionPayload>(`/api/orders/${encodeURIComponent(orderId)}/exceptions`);
  return res.data;
}

export async function postSupportTicket(
  payload: SupportTicketRequest,
): Promise<SupportTicketPayload> {
  const res = await http.post<SupportTicketPayload>("/api/support-tickets", payload);
  return res.data;
}

/** Direct RAG policy lookup used by the dedicated Policy page.
 *  Falls back to the agent (which calls the same tool internally) if a dedicated
 *  HTTP endpoint is not exposed. In this project we reuse /api/chat.
 */
export async function queryPolicies(prompt: string): Promise<{
  answer: string;
  sources: string[];
  tools: { tool?: string | null; purpose?: string | null; status?: string | null }[];
}> {
  const result = await postChat({
    message: `Policy question: ${prompt}. Use the search_business_policies tool and cite sources. Do not invent policy.`,
    session_id: `policy-${Date.now().toString(36)}`,
  });
  return {
    answer: result.response,
    sources: result.sources ?? [],
    tools: result.tools_used ?? [],
  };
}
