import { useEffect, useRef, useState } from "react";
import { POLICY_EXAMPLES } from "../lib/constants";
import { extractError, queryPolicies } from "../api/client";
import type { ToolTrace } from "../api/types";
import { classNames } from "../lib/format";
import { FileTextIcon, SendIcon, SparkleIcon, InfoIcon } from "../components/ui/Icons";

type Answer = {
  id: string;
  question: string;
  answer: string;
  sources: string[];
  tools: ToolTrace[];
  error?: string;
};

export default function PoliciesPage() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<Answer[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [history, loading]);

  async function run(qOverride?: string) {
    const q = (qOverride ?? input).trim();
    if (!q || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await queryPolicies(q);
      setHistory((prev) => [
        ...prev,
        {
          id: Math.random().toString(36).slice(2),
          question: q,
          answer: res.answer,
          sources: res.sources ?? [],
          tools: res.tools ?? [],
        },
      ]);
      setInput("");
    } catch (err) {
      const msg = extractError(err, "Policy lookup failed");
      setError(msg);
      setHistory((prev) => [
        ...prev,
        {
          id: Math.random().toString(36).slice(2),
          question: q,
          answer: "",
          sources: [],
          tools: [],
          error: msg,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-brand-600">
          Policies / RAG
        </div>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">Policy assistant</h1>
        <p className="mt-2 text-sm text-slate-600 max-w-3xl">
          Ask questions about returns, refunds, cancellations, shipping SLAs, payment rules,
          support channels, or exception handling. Answers are grounded in a ChromaDB vector
          store of synthetic demo policy documents with local MiniLM embeddings.
        </p>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-800 flex items-start gap-3">
        <InfoIcon className="h-5 w-5 shrink-0 mt-0.5" />
        <div>
          <div className="font-semibold">Synthetic demo policies</div>
          <div className="mt-0.5 text-[13px] text-amber-700/90">
            Documents under <code className="font-mono">knowledge_base/</code> are illustrative
            demo rules for a portfolio project. They are <strong>not official Olist policy</strong>.
            If nothing is retrieved, the assistant is instructed to say so rather than invent a rule.
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
        <aside className="card p-5 space-y-5">
          <div>
            <div className="text-xs font-semibold text-slate-700 mb-2">Knowledge base</div>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {[
                "Shipping policy",
                "Delivery SLA",
                "Return policy",
                "Refund policy",
                "Cancellation policy",
                "Payment policy",
                "Customer support SLAs",
                "Exception handling & compensation",
              ].map((label, i) => (
                <li key={label} className="flex items-center gap-2">
                  <span className="grid h-6 w-6 place-items-center rounded-lg bg-slate-100 text-slate-500 text-[10px] font-bold">
                    {i + 1}
                  </span>
                  {label}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-700 mb-2">Example questions</div>
            <div className="flex flex-col gap-2">
              {POLICY_EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => run(ex)}
                  disabled={loading}
                  className="text-left text-xs rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 disabled:opacity-60"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <section className="card flex flex-col min-h-[60vh]">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white">
                <FileTextIcon className="h-4 w-4" />
              </div>
              <div>
                <div className="font-semibold text-slate-900">Policy Q&A</div>
                <div className="text-xs text-slate-500">
                  Answers cite sources. Chain-of-thought is not exposed.
                </div>
              </div>
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5">
            {history.length === 0 && !loading ? (
              <div className="grid h-full place-items-center text-center px-4">
                <div>
                  <div className="mx-auto grid h-14 w-14 place-items-center rounded-3xl bg-sky-50 text-sky-700">
                    <FileTextIcon className="h-7 w-7" />
                  </div>
                  <h2 className="mt-4 text-xl font-bold text-slate-900">
                    Ask about the demo policy library
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
                    Try one of the pre-built examples on the left, or enter a free-form question
                    about returns, refunds, cancellations, shipping, or SLAs.
                  </p>
                </div>
              </div>
            ) : (
              history.map((h) => (
                <div key={h.id} className="space-y-4">
                  <div className="flex justify-end">
                    <div className="max-w-[80%] rounded-2xl rounded-tr-md bg-brand-600 text-white px-4 py-3 text-sm shadow-soft">
                      {h.question}
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="grid h-8 w-8 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white">
                      <SparkleIcon className="h-4 w-4" />
                    </div>
                    <div className="max-w-[92%] w-full">
                      <div className="rounded-2xl rounded-tl-md border border-slate-100 bg-white px-4 py-3 text-sm text-slate-800 shadow-soft whitespace-pre-wrap">
                        {h.error ? (
                          <div className="mb-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 p-3 text-xs">
                            {h.error}
                          </div>
                        ) : null}
                        {h.answer || (
                          <span className="text-slate-400 italic">
                            No policy answer was returned.
                          </span>
                        )}
                      </div>
                      {(h.sources.length > 0 || h.tools.length > 0) && (
                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                          {h.sources.length > 0 && (
                            <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3 text-xs">
                              <div className="font-semibold text-slate-700 mb-2 flex items-center gap-2">
                                <FileTextIcon className="h-3.5 w-3.5 text-sky-600" /> Sources
                              </div>
                              <ul className="space-y-1">
                                {h.sources.map((s, i) => (
                                  <li key={i} className="font-mono text-[11px] text-slate-600">
                                    {s}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {h.tools.length > 0 && (
                            <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3 text-xs">
                              <div className="font-semibold text-slate-700 mb-2 flex items-center gap-2">
                                <SparkleIcon className="h-3.5 w-3.5 text-brand-600" /> Retrieval tool
                              </div>
                              <ul className="space-y-1">
                                {h.tools.map((t, i) => (
                                  <li
                                    key={i}
                                    className="flex items-center justify-between text-slate-600"
                                  >
                                    <span className="font-mono text-[11px]">{t.tool}</span>
                                    <span
                                      className={classNames(
                                        "badge",
                                        t.status === "ok"
                                          ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                                          : "bg-slate-100 text-slate-700 ring-slate-500/10",
                                      )}
                                    >
                                      {t.status}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}

            {loading && (
              <div className="flex gap-3">
                <div className="grid h-8 w-8 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white">
                  <SparkleIcon className="h-4 w-4" />
                </div>
                <div className="rounded-2xl rounded-tl-md border border-slate-100 bg-white px-4 py-3 shadow-soft">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="inline-flex gap-1">
                      <span className="h-2 w-2 rounded-full bg-sky-500 animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="h-2 w-2 rounded-full bg-sky-500 animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="h-2 w-2 rounded-full bg-sky-500 animate-bounce" style={{ animationDelay: "300ms" }} />
                    </span>
                    Searching policy library…
                  </div>
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void run();
            }}
            className="px-4 sm:px-6 py-4 border-t border-slate-100"
          >
            <div className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-white p-2 focus-within:ring-2 focus-within:ring-brand-500 focus-within:border-brand-500">
              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void run();
                  }
                }}
                placeholder="e.g. When is an order eligible for a return refund?"
                className="flex-1 resize-none border-0 bg-transparent px-2 py-2 text-sm focus:ring-0 focus:outline-none placeholder:text-slate-400"
                style={{ minHeight: "44px", maxHeight: "160px" }}
              />
              <button type="submit" className="btn-primary shrink-0" disabled={loading || !input.trim()}>
                <SendIcon />
                <span className="hidden sm:inline">Ask</span>
              </button>
            </div>
            <div className="mt-2 text-[11px] text-slate-500 flex items-center justify-between">
              <span>Enter to send · Shift+Enter for newline</span>
              {error ? <span className="text-rose-600">{error}</span> : null}
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
