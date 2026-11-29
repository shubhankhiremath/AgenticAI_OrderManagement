import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  ChartBarIcon,
  PackageIcon,
  TruckIcon,
  AlertTriangleIcon,
  ShieldCheckIcon,
  SparkleIcon,
} from "../components/ui/Icons";
import { getApiBaseUrl, getDashboard, healthCheck, extractError } from "../api/client";
import type { DashboardMetrics } from "../api/types";
import { STATUS_COLORS } from "../lib/constants";
import { classNames } from "../lib/format";

type CardDef = {
  title: string;
  value?: number;
  delta?: string;
  hint: string;
  to?: string;
  icon: React.ReactNode;
  tone: string;
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [backendStatus, setBackendStatus] = useState<"ok" | "error" | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const h = await healthCheck();
        if (!cancelled) setBackendStatus(h.status === "ok" ? "ok" : "error");
        const d = await getDashboard();
        if (!cancelled) setData(d);
      } catch (err) {
        if (!cancelled) {
          setBackendStatus("error");
          setError(extractError(err, "Failed to load dashboard"));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const total = data?.total_orders ?? 0;
  const delivered = data?.delivered_orders ?? 0;
  const shipped = data?.shipped_orders ?? 0;
  const cancelled = data?.cancelled_orders ?? 0;
  const exceptions = data?.orders_with_exceptions ?? 0;
  const inProgress = Math.max(0, total - delivered - cancelled);
  const deliveryRate = total ? Math.round((delivered / total) * 100) : 0;
  const exceptionRate = total ? Math.round((exceptions / total) * 100) : 0;

  const cards: CardDef[] = [
    {
      title: "Total orders",
      value: total,
      delta: "Portfolio dataset",
      hint: "All orders loaded from Olist dataset",
      icon: <PackageIcon />,
      tone: "from-brand-500 to-brand-700",
      to: "/orders",
    },
    {
      title: "Delivered",
      value: delivered,
      delta: `${deliveryRate}% of total`,
      hint: "Orders with status delivered",
      icon: <ShieldCheckIcon />,
      tone: "from-emerald-500 to-emerald-700",
    },
    {
      title: "In progress",
      value: inProgress,
      delta: "Shipped / processing / approved",
      hint: `${shipped} currently shipped`,
      icon: <TruckIcon />,
      tone: "from-sky-500 to-sky-700",
    },
    {
      title: "Exceptions",
      value: exceptions,
      delta: `${exceptionRate}% of total`,
      hint: "Late delivery, stuck shipments, missing data (demo rules)",
      icon: <AlertTriangleIcon />,
      tone: "from-amber-500 to-rose-600",
      to: "/exceptions",
    },
  ];

  const statusEntries = Object.entries(data?.status_counts ?? {}).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-brand-600 flex items-center gap-2">
            <SparkleIcon /> Overview
          </div>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Welcome to OrderOps AI
          </h1>
          <p className="mt-2 text-sm text-slate-600 max-w-2xl">
            An agentic assistant that combines a LangGraph-powered Gemini agent, deterministic
            exception rules, and ChromaDB-backed policy RAG over the Olist e-commerce dataset.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/assistant" className="btn-primary">
            <SparkleIcon /> Open AI Assistant
          </Link>
          <Link to="/orders" className="btn-secondary">
            <PackageIcon /> Search Orders
          </Link>
        </div>
      </div>

      {error && (
        <div className="card border-rose-200 bg-rose-50/40 p-4 text-sm text-rose-700">
          Could not load dashboard: {error}. Ensure the backend is running at{" "}
          <code className="font-mono">{getApiBaseUrl() || "this site"}</code>.
        </div>
      )}

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((c) => {
          const inner = (
            <div className="card p-5 relative overflow-hidden">
              <div className={classNames("absolute -right-10 -top-10 h-36 w-36 rounded-full opacity-20 bg-gradient-to-br", c.tone)} />
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-sm font-medium text-slate-500">{c.title}</div>
                  <div className="mt-2 text-3xl font-bold text-slate-900 tabular-nums">
                    {loading ? (
                      <span className="inline-block h-8 w-24 rounded bg-slate-100 animate-pulse" />
                    ) : c.value?.toLocaleString()}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">{c.delta}</div>
                </div>
                <div className={classNames("grid h-11 w-11 place-items-center rounded-2xl text-white bg-gradient-to-br shadow-soft", c.tone)}>
                  {c.icon}
                </div>
              </div>
              <div className="mt-4 text-xs text-slate-500">{c.hint}</div>
            </div>
          );
          return c.to ? <Link key={c.title} to={c.to}>{inner}</Link> : <div key={c.title}>{inner}</div>;
        })}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 text-brand-600 text-xs font-semibold uppercase tracking-wider">
                <ChartBarIcon /> Status summary
              </div>
              <h2 className="mt-1 text-lg font-semibold text-slate-900">Orders by status</h2>
            </div>
            <Link to="/orders" className="btn-ghost text-xs">
              Search orders →
            </Link>
          </div>
          {loading ? (
            <div className="mt-5 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="skeleton h-10 w-full" />
              ))}
            </div>
          ) : statusEntries.length === 0 ? (
            <div className="mt-5 text-sm text-slate-500">No data.</div>
          ) : (
            <div className="mt-5 space-y-3">
              {statusEntries.map(([status, count]) => {
                const pct = total ? Math.round((count / total) * 100) : 0;
                return (
                  <div key={status} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className={classNames("badge capitalize", STATUS_COLORS[status] ?? STATUS_COLORS.unavailable)}>
                          {status}
                        </span>
                        <span className="text-slate-500 text-xs">{pct}%</span>
                      </div>
                      <span className="font-semibold tabular-nums text-slate-800">{count.toLocaleString()}</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card p-6 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-brand-600 text-xs font-semibold uppercase tracking-wider">
              <SparkleIcon /> Agentic workflow
            </div>
            <h2 className="mt-1 text-lg font-semibold text-slate-900">How it works</h2>
            <ol className="mt-4 space-y-3 text-sm text-slate-600">
              {[
                "You ask a question in the AI Assistant.",
                "LangGraph agent plans and invokes 11 order/policy tools.",
                "Order facts are fetched from SQLite via SQLAlchemy services.",
                "Policy questions use ChromaDB + local MiniLM embeddings.",
                "Gemini composes a grounded answer with safe tool/source traces.",
              ].map((t, i) => (
                <li key={i} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 text-xs font-bold">
                    {i + 1}
                  </span>
                  <span>{t}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm">
            <div className="font-semibold text-slate-800">System status</div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-slate-500 text-xs">Backend</span>
              <span className={classNames(
                "badge",
                backendStatus === "ok"
                  ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                  : "bg-rose-50 text-rose-700 ring-rose-600/20",
              )}>
                {loading ? "Checking…" : backendStatus === "ok" ? "Operational" : "Unreachable"}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-slate-500 text-xs">Exception rules</span>
              <span className="badge bg-amber-50 text-amber-700 ring-amber-600/20">
                Demo rules only
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-slate-500 text-xs">Policies</span>
              <span className="badge bg-sky-50 text-sky-700 ring-sky-600/20">
                Synthetic KB
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
