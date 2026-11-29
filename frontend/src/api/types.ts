export interface ToolTrace {
  tool?: string | null;
  purpose?: string | null;
  status?: string | null;
}

export interface ActionTrace {
  action?: string | null;
  status?: string | null;
  ticket_id?: string | null;
}

export interface ChatRequest {
  message: string;
  session_id?: string | null;
}

export interface ChatResponse {
  response: string;
  session_id: string;
  tools_used: ToolTrace[];
  sources: string[];
  actions: ActionTrace[];
}

export interface OrderCustomer {
  customer_id: string;
  customer_unique_id?: string;
  city?: string;
  state?: string;
  zip_code_prefix?: number;
}

export interface OrderItem {
  order_item_id: number;
  product_id: string;
  product_category?: string | null;
  product_category_english?: string | null;
  seller_id: string;
  seller_city?: string;
  seller_state?: string;
  price: number;
  freight_value: number;
  shipping_limit_date?: string | null;
}

export interface OrderPayment {
  payment_sequential: number;
  payment_type: string;
  payment_installments: number;
  payment_value: number;
}

export interface OrderReview {
  review_id: string;
  review_score: number;
  review_comment_title?: string | null;
  review_comment_message?: string | null;
  review_creation_date?: string | null;
}

export interface OrderStatusPayload {
  found: boolean;
  order_id: string;
  order_status?: string;
  order_purchase_timestamp?: string | null;
  order_estimated_delivery_date?: string | null;
  order_delivered_customer_date?: string | null;
  error?: string;
}

export interface OrderItemsPayload {
  found: boolean;
  order_id: string;
  item_count?: number;
  items: OrderItem[];
  error?: string;
}

export interface OrderPaymentPayload {
  found: boolean;
  order_id: string;
  payment_count?: number;
  total_payment_value?: number;
  payments: OrderPayment[];
  error?: string;
}

export interface OrderReviewsPayload {
  found: boolean;
  order_id: string;
  review_count?: number;
  reviews: OrderReview[];
  error?: string;
}

export interface OrderDetailsPayload {
  found: boolean;
  order_id: string;
  order_status?: string;
  purchase_timestamp?: string | null;
  approved_at?: string | null;
  delivered_carrier_date?: string | null;
  delivered_customer_date?: string | null;
  estimated_delivery_date?: string | null;
  customer?: OrderCustomer;
  items?: OrderItem[];
  payments?: OrderPayment[];
  reviews?: OrderReview[];
  error?: string;
}

export interface ExceptionEntry {
  exception_type: string;
  severity: "LOW" | "MEDIUM" | "HIGH";
  message: string;
  evidence: Record<string, unknown>;
}

export interface ExceptionPayload {
  found: boolean;
  order_id: string;
  has_exception: boolean;
  exception_type?: string | null;
  severity?: "LOW" | "MEDIUM" | "HIGH" | null;
  message?: string;
  evidence?: Record<string, unknown>;
  exceptions: ExceptionEntry[];
}

export interface DashboardMetrics {
  total_orders: number;
  delivered_orders: number;
  shipped_orders: number;
  cancelled_orders: number;
  orders_with_exceptions: number;
  status_counts: Record<string, number>;
}

export interface SupportTicketRequest {
  order_id: string;
  issue: string;
  description: string;
}

export interface SupportTicketPayload {
  created: boolean;
  simulated?: boolean;
  note?: string;
  ticket_id?: string;
  order_id?: string;
  issue?: string;
  description?: string;
  status?: string;
  created_at?: string;
  error?: string;
}

export interface HealthPayload {
  status: string;
}

export interface PolicyQueryResult {
  found: boolean;
  message?: string;
  sources?: string[];
  chunks?: { source: string; title: string; content: string; distance: number }[];
  error?: string;
}

export type SeverityColor = "red" | "amber" | "emerald" | "slate";
