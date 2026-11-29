import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { DEMO_ORDER_IDS } from "../lib/constants";
import { extractError, postSupportTicket } from "../api/client";
import type { SupportTicketPayload } from "../api/types";
import { classNames, shortId } from "../lib/format";
import { CheckCircleIcon, CopyIcon, InfoIcon, AlertTriangleIcon } from "../components/ui/Icons";

type FieldErrors = Partial<Record<"order_id" | "issue" | "description", string>>;

const ISSUE_OPTIONS = [
  "Late delivery",
  "Damaged item",
  "Missing item",
  "Wrong product",
  "Payment issue",
  "Cancel / return request",
  "Status update",
  "Other",
];

export default function SupportPage() {
  const [params] = useSearchParams();
  const initialId = params.get("order_id") ?? "";
  const [form, setForm] = useState({
    order_id: initialId,
    issue: "",
    description: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<SupportTicketPayload | null>(null);

  useEffect(() => {
    setForm((f) => ({ ...f, order_id: initialId }));
  }, [initialId]);

  const minOrder = 8;
  const maxOrder = 64;
  const minIssue = 3;
  const maxIssue = 128;
  const minDesc = 3;
  const maxDesc = 2000;

  const charsLeft = useMemo(() => maxDesc - form.description.length, [form.description]);
  const charsWarn = charsLeft < 120;

  function validate(): FieldErrors {
    const e: FieldErrors = {};
    if (!form.order_id.trim()) e.order_id = "Order ID is required.";
    else if (form.order_id.trim().length < minOrder)
      e.order_id = `Order ID must be at least ${minOrder} characters.`;
    else if (form.order_id.length > maxOrder) e.order_id = `Order ID is limited to ${maxOrder} characters.`;
    if (!form.issue.trim()) e.issue = "Issue summary is required.";
    else if (form.issue.trim().length < minIssue) e.issue = `Use at least ${minIssue} characters.`;
    else if (form.issue.length > maxIssue) e.issue = `Issue is limited to ${maxIssue} characters.`;
    if (!form.description.trim()) e.description = "Description is required.";
    else if (form.description.trim().length < minDesc)
      e.description = `Use at least ${minDesc} characters.`;
    else if (form.description.length > maxDesc) e.description = `Description is limited to ${maxDesc} characters.`;
    return e;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length > 0) return;
    setSubmitting(true);
    setSubmitError(null);
    setResult(null);
    try {
      const res = await postSupportTicket({
        order_id: form.order_id.trim(),
        issue: form.issue.trim(),
        description: form.description.trim(),
      });
      setResult(res);
      if (res.created) {
        setForm({ order_id: form.order_id.trim(), issue: "", description: "" });
      }
    } catch (err) {
      setSubmitError(extractError(err, "Could not create support ticket."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Support
          </div>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Open a support ticket</h1>
          <p className="mt-2 text-sm text-slate-600 max-w-2xl">
            Submit a simulated support ticket linked to an order. Tickets are stored in the local
            SQLite database and returned with a generated ticket ID — they are not connected to a
            live commerce system.
          </p>
        </div>
        <Link to="/orders" className="btn-secondary text-xs">
          Look up an order first →
        </Link>
      </div>

      <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 text-sm text-sky-800 flex items-start gap-3">
        <InfoIcon className="h-5 w-5 shrink-0 mt-0.5" />
        <div>
          <div className="font-semibold">Simulated / local tickets</div>
          <div className="mt-0.5 text-[13px] text-sky-800/90">
            This form is a portfolio demo. No real carrier, payment provider, or merchant system
            is contacted. Tickets are written to the local <code className="font-mono">support_tickets</code> table
            using the backend's existing schema.
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <form onSubmit={submit} className="card p-6 space-y-5" noValidate>
          <div>
            <label className="block text-sm font-medium text-slate-800">
              Order ID <span className="text-rose-500">*</span>
            </label>
            <p className="mt-0.5 text-xs text-slate-500">
              Must match an order that exists in the dataset.
            </p>
            <input
              value={form.order_id}
              onChange={(e) => setForm((f) => ({ ...f, order_id: e.target.value }))}
              placeholder="e.g. e481f51cbdc54678b7cc49136f2d6af7"
              className={classNames("input mt-2", errors.order_id ? "border-rose-300 focus:ring-rose-500 focus:border-rose-500" : "")}
              minLength={minOrder}
              maxLength={maxOrder}
            />
            {errors.order_id && (
              <p className="mt-1 text-xs text-rose-600">{errors.order_id}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800">
              Issue <span className="text-rose-500">*</span>
            </label>
            <p className="mt-0.5 text-xs text-slate-500">Short one-line summary.</p>
            <input
              value={form.issue}
              onChange={(e) => setForm((f) => ({ ...f, issue: e.target.value }))}
              placeholder="e.g. Late delivery — package never arrived."
              className={classNames("input mt-2", errors.issue ? "border-rose-300 focus:ring-rose-500 focus:border-rose-500" : "")}
              minLength={minIssue}
              maxLength={maxIssue}
              list="issue-options"
            />
            <datalist id="issue-options">
              {ISSUE_OPTIONS.map((opt) => (
                <option key={opt} value={opt} />
              ))}
            </datalist>
            <div className="mt-1 flex justify-between text-xs">
              {errors.issue ? (
                <span className="text-rose-600">{errors.issue}</span>
              ) : (
                <span className="text-slate-500">Tip: click in the field to see suggested issue types.</span>
              )}
              <span className={classNames("tabular-nums", form.issue.length > maxIssue - 20 ? "text-rose-600" : "text-slate-400")}>
                {form.issue.length}/{maxIssue}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800">
              Description <span className="text-rose-500">*</span>
            </label>
            <p className="mt-0.5 text-xs text-slate-500">
              Include dates, order details, and customer context.
            </p>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={6}
              placeholder="Customer reports package arrived late and item appears damaged. Order shows DELIVERY_DELAY on 2018-08-14. Requesting a refund or replacement per return policy."
              className={classNames("textarea mt-2", errors.description ? "border-rose-300 focus:ring-rose-500 focus:border-rose-500" : "")}
              minLength={minDesc}
              maxLength={maxDesc}
            />
            <div className="mt-1 flex justify-between text-xs">
              {errors.description ? (
                <span className="text-rose-600">{errors.description}</span>
              ) : (
                <span className="text-slate-500">
                  {minDesc}–{maxDesc} characters.
                </span>
              )}
              <span className={classNames("tabular-nums", charsWarn ? "text-amber-600" : "text-slate-400")}>
                {charsLeft} left
              </span>
            </div>
          </div>

          {submitError && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 flex items-start gap-3">
              <AlertTriangleIcon className="h-5 w-5 shrink-0 mt-0.5" />
              {submitError}
            </div>
          )}

          {result && !result.created && result.error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 flex items-start gap-3">
              <AlertTriangleIcon className="h-5 w-5 shrink-0 mt-0.5" />
              Backend returned: {result.error}
            </div>
          )}

          {result?.created && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-sm text-emerald-800">
              <div className="flex items-start gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <CheckCircleIcon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="text-base font-bold text-emerald-900">Ticket created</div>
                  <p className="mt-1 text-emerald-800/90">{result.note}</p>
                  <dl className="mt-3 grid grid-cols-2 gap-2 text-[13px]">
                    <div>
                      <dt className="text-emerald-800/70">Ticket ID</dt>
                      <dd className="font-mono font-semibold flex items-center gap-1.5">
                        {result.ticket_id}
                        <button
                          type="button"
                          onClick={() => {
                            if (result.ticket_id && navigator.clipboard) {
                              void navigator.clipboard.writeText(result.ticket_id);
                            }
                          }}
                          className="text-emerald-800/70 hover:text-emerald-900"
                          title="Copy ticket ID"
                        >
                          <CopyIcon className="h-3.5 w-3.5" />
                        </button>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-emerald-800/70">Status</dt>
                      <dd className="font-semibold capitalize">{result.status}</dd>
                    </div>
                    <div>
                      <dt className="text-emerald-800/70">Order</dt>
                      <dd className="font-mono">{shortId(result.order_id, 14)}</dd>
                    </div>
                    <div>
                      <dt className="text-emerald-800/70">Created</dt>
                      <dd className="font-semibold">{result.created_at}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <p className="text-xs text-slate-500">
              Schema mirrors backend: <code className="font-mono">SupportTicketRequest</code>
            </p>
            <button
              type="submit"
              className="btn-primary"
              disabled={submitting}
            >
              {submitting ? "Submitting…" : "Submit simulated ticket"}
            </button>
          </div>
        </form>

        <aside className="space-y-6">
          <div className="card p-5">
            <h3 className="font-semibold text-slate-900">Try a demo order</h3>
            <p className="mt-1 text-xs text-slate-500">Click to fill the Order ID field.</p>
            <div className="mt-4 flex flex-col gap-2">
              {DEMO_ORDER_IDS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, order_id: d.id }))}
                  className={classNames(
                    "text-left rounded-xl border px-3 py-2 text-xs transition-colors",
                    form.order_id === d.id
                      ? "border-brand-500 bg-brand-50 text-brand-800"
                      : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700",
                  )}
                >
                  <div className="font-mono">{shortId(d.id, 16)}</div>
                  <div className="mt-1 text-[10px] text-slate-500">
                    {d.label} · {d.trait}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="card p-5 text-xs text-slate-600 space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">Validation rules</h3>
            <ul className="list-disc list-inside space-y-1">
              <li>
                Order ID: {minOrder}–{maxOrder} chars; must exist in SQLite.
              </li>
              <li>
                Issue: {minIssue}–{maxIssue} chars.
              </li>
              <li>
                Description: {minDesc}–{maxDesc} chars.
              </li>
              <li>All three fields are required.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
