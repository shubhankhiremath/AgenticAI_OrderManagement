import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { DEMO_ORDER_IDS, severityBadge } from "../lib/constants";
import { extractError, getOrderExceptions } from "../api/client";
import type { ExceptionEntry, ExceptionPayload } from "../api/types";
import { classNames, formatDate, formatDateTime } from "../lib/format";
import { AlertTriangleIcon, SearchIcon, InfoIcon } from "../components/ui/Icons";

type Result = { order_id: string; payload: ExceptionPayload };

const EXCEPTION_DESCRIPTIONS: Record<string, { title: string; recommendation: string }> = {
  DELIVERY_DELAY: {
    title: "Late delivery",
    recommendation: "Open a simulated support ticket; advise customer per refund/return demo policy.",
  },
  SHIPPED_NOT_DELIVERED: {
    title: "Shipment stuck",
    recommendation: "Escalate to carrier (demo) and offer a courtesy timeline update to the buyer.",
  },
  IN_TRANSIT: {
    title: "In transit",
    recommendation: "Monitor; no immediate action unless estimate has passed by several days.",
  },
  APPROVAL_SLOW: {
    title: "Slow approval",
    recommendation: "Verify payment method and risk checks (demo); follow up on payment.",
  },
  APPROVED_NOT_SHIPPED: {
    title: "Approved but not shipped",
    recommendation: "Nudge seller (demo) to hand off order to carrier.",
  },
  PAYMENT_MISSING: {
    title: "Missing payment rows",
    recommendation: "Investigate payment capture; do not mark shipped without confirmed payment.",
  },
  PAYMENT_UNDEFINED: {
    title: "Undefined payment type",
    recommendation: "Review payment processor response for this order.",
  },
  PAYMENT_ZERO_VALUE: {
    title: "Zero-value payment",
    recommendation: "Confirm this is an intentional free order; otherwise retry payment.",
  },
  MISSING_DELIVERY_INFO: {
    title: "Missing delivery timestamp",
    recommendation: "Reconcile with carrier manifest and correct data quality.",
  },
  LONG_DELIVERY_DURATION: {
    title: "Long delivery duration",
    recommendation: "Review route / rural-area surcharge policy and flag for CS follow-up.",
  },
};

export default function ExceptionsPage() {
  const [params, setParams] = useSearchParams();
  const initialId = params.get("order_id") ?? "";
  const [input, setInput] = useState(initialId);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<Result[]>([]);

  const EXCEPTION_ORDERS = useMemo(
    () => [
      { id: "203096f03d82e0dffbc41ebc2e2bcfb7", expect: "DELIVERY_DELAY", severity: "HIGH" },
      { id: "ee64d42b8cf066f35eac1cf57de1aa85", expect: "SHIPPED_NOT_DELIVERED / IN_TRANSIT", severity: "HIGH/LOW" },
      { id: "fe64316c8a65b61a373e6c4a102c2a65", expect: "Depends on dataset", severity: "?" },
    ],
    [],
  );

  useEffect(() => {
    if (initialId) {
      void evaluate([initialId], false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function evaluate(ids: string[], updateQuery = true) {
    const list = ids.map((i) => i.trim()).filter(Boolean);
    if (list.length === 0) return;
    setLoading(true);
    setError(null);
    const out: Result[] = [];
    let firstErr: string | null = null;
    for (const id of list) {
      try {
        const payload = await getOrderExceptions(id);
        out.push({ order_id: id, payload });
      } catch (err) {
        firstErr = extractError(err, `Failed for ${id}`);
      }
    }
    setResults((prev) => {
      const map = new Map<string, Result>(prev.map((r) => [r.order_id, r]));
      out.forEach((r) => map.set(r.order_id, r));
      return Array.from(map.values());
    });
    if (firstErr) setError(firstErr);
    if (updateQuery && ids[0]) {
      const next = new URLSearchParams(params);
      next.set("order_id", ids[0]);
      setParams(next, { replace: true });
    }
    setLoading(false);
  }

  function evaluateAllDemoExamples() {
    const ids = DEMO_ORDER_IDS.map((d) => d.id);
    void evaluate(ids);
  }

  const anyException = results.some((r) => r.payload.has_exception);
  const totalsByType = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of results) {
      for (const e of r.payload.exceptions) {
        m.set(e.exception_type, (m.get(e.exception_type) ?? 0) + 1);
      }
    }
    return Array.from(m.entries()).sort((a, b) => b[1] - a[1]);
  }, [results]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Exceptions
          </div>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Delivery & order exception checker
          </h1>
          <p className="mt-2 text-sm text-slate-600 max-w-2xl">
            Evaluates an order against a set of deterministic demo rules (not official Olist
            policy). Results include severity, evidence, and a recommended next action per
            exception type.
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={evaluateAllDemoExamples} className="btn-secondary text-xs">
            Run all demo orders
          </button>
          <Link to="/support" className="btn-primary text-xs">
            Open support ticket
          </Link>
        </div>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-800 flex items-start gap-3">
        <InfoIcon className="h-5 w-5 shrink-0 mt-0.5" />
        <div>
          <div className="font-semibold">Demo rules only</div>
          <div className="mt-0.5 text-[13px] text-amber-700/90">
            All exception classifications are synthetic business rules for a portfolio demo.
            They do not represent Olist policy or official SLAs.
          </div>
        </div>
      </div>

      <section className="card p-5 grid items-start gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void evaluate([input], true);
          }}
          className="grid items-start gap-3 md:grid-cols-[minmax(0,1fr)_auto]"
        >
          <label className="relative block min-w-0">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
              <SearchIcon />
            </span>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter an order ID, e.g. 203096f03d82e0dffbc41ebc2e2bcfb7"
              className="input pl-10"
              minLength={8}
              maxLength={64}
              required
            />
          </label>
          <button
            type="submit"
            className="btn-primary h-fit self-start whitespace-nowrap"
            disabled={loading || !input.trim()}
          >
            {loading ? "Analyzing…" : "Analyze order"}
          </button>
        </form>

        <div className="min-w-[260px] rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
          <div className="text-xs font-semibold text-slate-700 mb-2">Quick examples</div>
          <div className="space-y-2">
            {EXCEPTION_ORDERS.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => {
                  setInput(ex.id);
                  void evaluate([ex.id], true);
                }}
                className="w-full text-left rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 transition-colors text-xs"
              >
                <div className="font-mono">{ex.id.slice(0, 18)}…</div>
                <div className="mt-1 text-[10px] text-slate-500">
                  Expected: <span className="text-slate-700">{ex.expect}</span> ·{" "}
                  severity <span className="text-slate-700">{ex.severity}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 text-rose-700 p-4 text-sm">
          {error}
        </div>
      )}

      {loading && results.length === 0 ? (
        <div className="grid gap-4 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="card p-5">
              <div className="skeleton h-4 w-28 mb-3" />
              <div className="skeleton h-6 w-40 mb-2" />
              <div className="skeleton h-4 w-72" />
            </div>
          ))}
        </div>
      ) : null}

      {results.length > 0 && (
        <section className="grid gap-4 md:grid-cols-3">
          <div className="card p-5">
            <div className="text-xs text-slate-500">Orders analyzed</div>
            <div className="mt-1 text-3xl font-bold tabular-nums text-slate-900">{results.length}</div>
          </div>
          <div className="card p-5">
            <div className="text-xs text-slate-500">With any demo exception</div>
            <div className="mt-1 text-3xl font-bold tabular-nums text-amber-600">
              {results.filter((r) => r.payload.has_exception).length}
            </div>
          </div>
          <div className="card p-5">
            <div className="text-xs text-slate-500">Exception-type mix</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {totalsByType.length === 0 ? (
                <span className="text-slate-500 text-xs">None detected</span>
              ) : (
                totalsByType.map(([t, n]) => (
                  <span key={t} className="badge bg-brand-50 text-brand-700 ring-brand-500/10">
                    {t} <span className="opacity-70">×{n}</span>
                  </span>
                ))
              )}
            </div>
          </div>
        </section>
      )}

      {results.length > 0 ? (
        <div className="space-y-4">
          {!anyException && (
            <div className="card p-5 text-sm text-emerald-700 border-emerald-200 bg-emerald-50/50">
              All evaluated orders passed the demo-rule exception checks.
            </div>
          )}
          {results.map(({ order_id, payload }) => (
            <div key={order_id} className="card p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="text-lg font-bold text-slate-900">Order {order_id}</h2>
                    <Link to={`/orders?order_id=${order_id}`} className="btn-ghost text-xs">
                      Order details →
                    </Link>
                  </div>
                  <div className="mt-2 text-xs text-slate-500">
                    Dataset status:{" "}
                    <span className="font-semibold text-slate-700 capitalize">
                      {String(
                        (payload.evidence as { order_status?: string } | undefined)?.order_status ??
                          (payload.exceptions[0]?.evidence as { order_status?: string } | undefined)
                            ?.order_status ??
                          "—",
                      )}
                    </span>
                  </div>
                </div>
                {payload.has_exception ? (
                  <div className="flex items-center gap-2">
                    <span className="badge bg-rose-50 text-rose-700 ring-rose-600/20">
                      <AlertTriangleIcon className="h-3.5 w-3.5" /> Exception
                    </span>
                    <span className={classNames("badge", severityBadge(payload.severity))}>
                      {payload.severity ?? "—"}
                    </span>
                    <Link to={`/support?order_id=${order_id}`} className="btn-secondary text-xs">
                      Create ticket
                    </Link>
                  </div>
                ) : (
                  <span className="badge bg-emerald-50 text-emerald-700 ring-emerald-600/20">
                    No exceptions
                  </span>
                )}
              </div>

              {payload.exceptions.length === 0 ? (
                <p className="mt-4 text-sm text-slate-600">{payload.message}</p>
              ) : (
                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  {payload.exceptions.map((entry: ExceptionEntry, i) => {
                    const meta =
                      EXCEPTION_DESCRIPTIONS[entry.exception_type] ?? {
                        title: entry.exception_type,
                        recommendation: "Review evidence and follow standard operating procedure.",
                      };
                    return (
                      <div key={i} className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-mono text-[11px] text-slate-500">
                              {entry.exception_type}
                            </div>
                            <div className="font-semibold text-slate-900">{meta.title}</div>
                          </div>
                          <span className={classNames("badge", severityBadge(entry.severity))}>
                            {entry.severity}
                          </span>
                        </div>
                        <p className="mt-3 text-sm text-slate-700">{entry.message}</p>
                        {Object.keys(entry.evidence || {}).length > 0 && (
                          <div className="mt-3 rounded-xl bg-white border border-slate-200 text-[12px]">
                            <div className="px-3 py-2 border-b border-slate-100 font-semibold text-slate-700">
                              Evidence
                            </div>
                            <dl className="divide-y divide-slate-100">
                              {Object.entries(entry.evidence).map(([k, v]) => {
                                const val = Array.isArray(v) ? v.join(", ") : typeof v === "object" ? JSON.stringify(v) : String(v ?? "—");
                                const pretty =
                                  k.toLowerCase().includes("date") || k.toLowerCase().includes("timestamp")
                                    ? formatDateTime(val)
                                    : val;
                                return (
                                  <div key={k} className="grid grid-cols-[1fr_auto] gap-3 px-3 py-2">
                                    <dt className="text-slate-500">{k.replace(/_/g, " ")}</dt>
                                    <dd className="text-slate-800 text-right truncate max-w-[28ch]" title={val}>
                                      {pretty}
                                    </dd>
                                  </div>
                                );
                              })}
                            </dl>
                          </div>
                        )}
                        <div className="mt-3 rounded-xl bg-brand-50 text-brand-800 border border-brand-100 px-3 py-2 text-[12px]">
                          <span className="font-semibold">Suggested action:</span>{" "}
                          {meta.recommendation}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : !loading ? (
        <div className="card p-10 text-center text-sm text-slate-600">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-500">
            <AlertTriangleIcon className="h-6 w-6" />
          </div>
          <h3 className="mt-3 font-semibold text-slate-800">No exceptions evaluated yet</h3>
          <p className="mt-1">Analyze one of the demo orders or paste any order ID from the Olist dataset.</p>
        </div>
      ) : null}
    </div>
  );
}
