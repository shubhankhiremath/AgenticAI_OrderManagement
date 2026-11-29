import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { DEMO_ORDER_IDS, STATUS_COLORS, severityBadge } from "../lib/constants";
import {
  extractError,
  getOrderDetails,
  getOrderExceptions,
  getOrderItems,
  getOrderPayments,
  getOrderReviews,
  getOrderStatus,
} from "../api/client";
import type {
  ExceptionPayload,
  OrderDetailsPayload,
  OrderItemsPayload,
  OrderPaymentPayload,
  OrderReviewsPayload,
  OrderStatusPayload,
} from "../api/types";
import {
  classNames,
  formatDate,
  formatDateTime,
  formatMoney,
  shortId,
} from "../lib/format";
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  CopyIcon,
  PackageIcon,
  SearchIcon,
} from "../components/ui/Icons";

type LoadedOrder = {
  status: OrderStatusPayload;
  details: OrderDetailsPayload;
  items: OrderItemsPayload;
  payments: OrderPaymentPayload;
  reviews: OrderReviewsPayload;
  exceptions: ExceptionPayload;
};

export default function OrdersPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [input, setInput] = useState(params.get("order_id") ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<LoadedOrder | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const id = params.get("order_id");
    if (id) {
      void load(id, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function load(orderId: string, updateQuery = true) {
    const id = orderId.trim();
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const [status, details, items, payments, reviews, exceptions] = await Promise.all([
        getOrderStatus(id),
        getOrderDetails(id),
        getOrderItems(id),
        getOrderPayments(id),
        getOrderReviews(id),
        getOrderExceptions(id),
      ]);
      setOrder({ status, details, items, payments, reviews, exceptions });
      if (updateQuery) {
        const next = new URLSearchParams(params);
        next.set("order_id", id);
        setParams(next, { replace: true });
      }
    } catch (err) {
      setOrder(null);
      setError(extractError(err, "Could not load order"));
    } finally {
      setLoading(false);
    }
  }

  function copyId(id: string) {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(id);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    }
  }

  const d = order?.details;
  const exceptions = order?.exceptions;
  const paymentsTotal = order?.payments.total_payment_value;
  const itemsSubtotal = order
    ? order.items.items.reduce((acc, it) => acc + Number(it.price || 0), 0)
    : 0;
  const freightTotal = order
    ? order.items.items.reduce((acc, it) => acc + Number(it.freight_value || 0), 0)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-brand-600">
          Orders
        </div>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">Look up an order</h1>
        <p className="mt-2 text-sm text-slate-600">
          Enter an order ID from the Olist dataset. Status, items, payments, reviews, and
          demo-rule exception checks are fetched from the FastAPI backend.
        </p>
      </div>

      <section className="card p-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void load(input, true);
          }}
          className="grid md:grid-cols-[1fr_auto] gap-3"
        >
          <label className="relative block">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
              <SearchIcon />
            </span>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste an order ID, e.g. e481f51cbdc54678b7cc49136f2d6af7"
              className="input pl-10"
              minLength={8}
              maxLength={64}
              required
            />
          </label>
          <button type="submit" className="btn-primary" disabled={loading || !input.trim()}>
            {loading ? "Loading…" : "Search"}
          </button>
        </form>
        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 p-3 text-sm">
            {error}
          </div>
        )}

        <div className="mt-5">
          <div className="text-xs font-semibold text-slate-600 mb-2">Demo order IDs</div>
          <div className="flex flex-wrap gap-2">
            {DEMO_ORDER_IDS.map((demo) => (
              <button
                key={demo.id}
                type="button"
                onClick={() => {
                  setInput(demo.id);
                  void load(demo.id, true);
                }}
                className={classNames(
                  "rounded-xl border px-3 py-2 text-left text-xs transition-colors",
                  params.get("order_id") === demo.id
                    ? "border-brand-500 bg-brand-50 text-brand-800"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                )}
              >
                <div className="font-mono">{shortId(demo.id, 16)}</div>
                <div className="mt-1 text-[10px] text-slate-500">
                  {demo.label} · {demo.trait}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {loading && (
        <div className="grid gap-4 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="card p-5">
              <div className="skeleton h-4 w-32 mb-3" />
              <div className="skeleton h-7 w-40 mb-2" />
              <div className="skeleton h-4 w-56" />
            </div>
          ))}
        </div>
      )}

      {order && !loading && (
        <div className="space-y-6">
          <section className="card p-6">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-bold text-slate-900">Order {d?.order_id}</h2>
                  <button
                    type="button"
                    onClick={() => copyId(d?.order_id ?? "")}
                    className="btn-ghost !py-1 !px-2"
                    title="Copy order ID"
                  >
                    {copied ? <CheckCircleIcon className="h-4 w-4 text-emerald-600" /> : <CopyIcon />}
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span
                    className={classNames(
                      "badge capitalize",
                      STATUS_COLORS[d?.order_status ?? ""] ?? STATUS_COLORS.unavailable,
                    )}
                  >
                    {d?.order_status}
                  </span>
                  {exceptions?.has_exception ? (
                    <Link to={`/exceptions?order_id=${d?.order_id}`} className="badge bg-rose-50 text-rose-700 ring-rose-600/20 hover:underline">
                      <AlertTriangleIcon className="h-3 w-3" /> Exception: {exceptions.exception_type}
                    </Link>
                  ) : (
                    <span className="badge bg-emerald-50 text-emerald-700 ring-emerald-600/20">
                      <CheckCircleIcon className="h-3 w-3" /> No demo exceptions
                    </span>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <Link to={`/exceptions?order_id=${d?.order_id}`} className="btn-secondary text-xs">
                  <AlertTriangleIcon /> View exceptions
                </Link>
                <Link to={`/support?order_id=${d?.order_id}`} className="btn-secondary text-xs">
                  Open support ticket
                </Link>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm">
              {[
                ["Purchased", formatDateTime(d?.purchase_timestamp)],
                ["Approved", formatDateTime(d?.approved_at)],
                ["Estimated delivery", formatDate(d?.estimated_delivery_date)],
                ["Actual delivery", formatDateTime(d?.delivered_customer_date)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
                  <div className="text-xs text-slate-500">{label}</div>
                  <div className="mt-1 font-semibold text-slate-800">{value}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-3">
            <div className="card p-6 lg:col-span-2 space-y-6">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                    <PackageIcon /> Items ({order.items.item_count ?? 0})
                  </h3>
                  <span className="text-xs text-slate-500">
                    Subtotal {formatMoney(itemsSubtotal)} · Freight {formatMoney(freightTotal)}
                  </span>
                </div>
                <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-100">
                  <table className="min-w-full text-sm">
                    <thead className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wider">
                      <tr>
                        <th className="px-4 py-3 text-left">#</th>
                        <th className="px-4 py-3 text-left">Product / Category</th>
                        <th className="px-4 py-3 text-left">Seller</th>
                        <th className="px-4 py-3 text-right">Price</th>
                        <th className="px-4 py-3 text-right">Freight</th>
                        <th className="px-4 py-3 text-right">Ship by</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {order.items.items.map((it) => (
                        <tr key={it.order_item_id} className="hover:bg-slate-50/60">
                          <td className="px-4 py-3 text-slate-500">{it.order_item_id}</td>
                          <td className="px-4 py-3">
                            <div className="font-mono text-[11px] text-slate-400">
                              {shortId(it.product_id, 14)}
                            </div>
                            <div className="text-slate-800">
                              {it.product_category_english || it.product_category || "—"}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-slate-800">{it.seller_city}</div>
                            <div className="text-[11px] text-slate-500">{it.seller_state} · {shortId(it.seller_id, 10)}</div>
                          </td>
                          <td className="px-4 py-3 text-right tabular-nums">{formatMoney(it.price)}</td>
                          <td className="px-4 py-3 text-right tabular-nums">{formatMoney(it.freight_value)}</td>
                          <td className="px-4 py-3 text-right text-slate-600">
                            {formatDate(it.shipping_limit_date)}
                          </td>
                        </tr>
                      ))}
                      {order.items.items.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-4 py-6 text-center text-sm text-slate-500">
                            No item rows for this order.
                          </td>
                        </tr>
                      ) : null}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                  <svg viewBox="0 0 24 24" className="h-4 w-4 text-brand-600" fill="none">
                    <path d="M21 6H3m18 0v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6m18 0a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
                  </svg>
                  Reviews ({order.reviews.review_count ?? 0})
                </h3>
                <div className="mt-3 space-y-3">
                  {order.reviews.reviews.map((r) => (
                    <div key={r.review_id} className="rounded-2xl border border-slate-100 bg-slate-50/40 p-4">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-amber-500 text-sm">
                            {"★".repeat(Number(r.review_score) || 0)}
                            <span className="text-slate-200">
                              {"★".repeat(Math.max(0, 5 - (Number(r.review_score) || 0)))}
                            </span>
                          </span>
                        </div>
                        {formatDate(r.review_creation_date)}
                      </div>
                      {r.review_comment_title ? (
                        <div className="mt-2 font-semibold text-slate-800">{r.review_comment_title}</div>
                      ) : null}
                      {r.review_comment_message ? (
                        <p className="mt-1 text-sm text-slate-700 whitespace-pre-wrap">
                          {r.review_comment_message}
                        </p>
                      ) : null}
                    </div>
                  ))}
                  {order.reviews.reviews.length === 0 ? (
                    <div className="text-sm text-slate-500">No reviews found for this order.</div>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="card p-6">
                <h3 className="text-base font-semibold text-slate-900">Payments</h3>
                <div className="mt-4 rounded-2xl border border-slate-100 divide-y divide-slate-100">
                  {order.payments.payments.map((p) => (
                    <div key={p.payment_sequential} className="flex items-center justify-between px-4 py-3 text-sm">
                      <div>
                        <div className="font-medium capitalize text-slate-800">{p.payment_type.replace("_", " ")}</div>
                        <div className="text-xs text-slate-500">
                          {p.payment_installments}x installments · Seq {p.payment_sequential}
                        </div>
                      </div>
                      <div className="font-semibold tabular-nums">{formatMoney(p.payment_value)}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-slate-500">Total paid</span>
                  <span className="text-lg font-bold text-slate-900 tabular-nums">
                    {formatMoney(paymentsTotal)}
                  </span>
                </div>
              </div>

              <div className="card p-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-900">Customer</h3>
                  {d?.customer?.state ? (
                    <span className="badge bg-slate-100 text-slate-700 ring-slate-500/10">
                      {d.customer.state}
                    </span>
                  ) : null}
                </div>
                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-slate-500 text-xs">City</dt>
                    <dd className="text-slate-800">{d?.customer?.city ?? "—"}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500 text-xs">ZIP prefix</dt>
                    <dd className="text-slate-800 tabular-nums">{d?.customer?.zip_code_prefix ?? "—"}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500 text-xs">Customer ID</dt>
                    <dd className="font-mono text-[11px]">{shortId(d?.customer?.customer_id, 14)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500 text-xs">Unique ID</dt>
                    <dd className="font-mono text-[11px]">{shortId(d?.customer?.customer_unique_id, 14)}</dd>
                  </div>
                </dl>
              </div>

              <div className="card p-6">
                <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                  <AlertTriangleIcon className="h-4 w-4 text-amber-600" /> Exceptions
                </h3>
                <p className="mt-1 text-[11px] text-slate-500">Evaluated by deterministic demo rules, not official Olist policy.</p>
                <div className="mt-4 space-y-3">
                  {exceptions?.exceptions.map((e, i) => (
                    <div key={i} className="rounded-2xl border border-slate-100 bg-slate-50/40 p-3 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px]">{e.exception_type}</span>
                        <span className={classNames("badge", severityBadge(e.severity))}>{e.severity}</span>
                      </div>
                      <p className="mt-2 text-slate-700">{e.message}</p>
                    </div>
                  ))}
                  {!exceptions?.has_exception ? (
                    <div className="text-sm text-emerald-700">No demo-rule exceptions detected.</div>
                  ) : null}
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {!order && !loading && !error ? (
        <div className="card p-10 text-center text-sm text-slate-600">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-500">
            <SearchIcon className="h-6 w-6" />
          </div>
          <h3 className="mt-3 font-semibold text-slate-800">No order selected</h3>
          <p className="mt-1">Use one of the demo IDs above to explore a real order from the dataset.</p>
          <button
            type="button"
            onClick={() => navigate("/exceptions")}
            className="btn-secondary mt-4 text-xs"
          >
            Browse flagged exception examples
          </button>
        </div>
      ) : null}
    </div>
  );
}
