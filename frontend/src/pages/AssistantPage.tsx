import { useEffect, useRef, useState } from "react";
import { CHAT_EXAMPLES } from "../lib/constants";
import { extractError, postChat } from "../api/client";
import type { ActionTrace, ChatResponse, ToolTrace } from "../api/types";
import { classNames, shortId } from "../lib/format";
import { SendIcon, SparkleIcon, FileTextIcon, InfoIcon } from "../components/ui/Icons";

type Msg =
  | {
      id: string;
      role: "user";
      text: string;
    }
  | {
      id: string;
      role: "assistant";
      text: string;
      tools: ToolTrace[];
      sources: string[];
      actions: ActionTrace[];
      error?: string;
    };

function sessionId(): string {
  return `session-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`;
}

function AssistantIcon() {
  return (
    <div className="grid h-8 w-8 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-soft">
      <SparkleIcon className="h-4 w-4" />
    </div>
  );
}

function UserIcon() {
  return (
    <div className="grid h-8 w-8 shrink-0 place-items-center rounded-2xl bg-slate-200 text-slate-700 font-bold text-xs">
      YOU
    </div>
  );
}

function AssistantMetadata({
  tools,
  sources,
  actions,
}: {
  tools: ToolTrace[];
  sources: string[];
  actions: ActionTrace[];
}) {
  if (!tools.length && !sources.length && !actions.length) return null;
  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-3">
      {tools.length ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3 text-xs">
          <div className="flex items-center gap-2 text-slate-700 font-semibold mb-2">
            <SparkleIcon className="h-3.5 w-3.5 text-brand-600" /> Tools used
          </div>
          <ul className="space-y-1 text-slate-600">
            {tools.map((t, i) => (
              <li key={i} className="flex items-center justify-between gap-3">
                <span className="font-mono text-[11px]">{t.tool}</span>
                <span className={classNames(
                  "badge",
                  t.status === "ok"
                    ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                    : t.status === "error"
                    ? "bg-rose-50 text-rose-700 ring-rose-600/20"
                    : "bg-slate-100 text-slate-700 ring-slate-500/10",
                )}>
                  {t.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {sources.length ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3 text-xs">
          <div className="flex items-center gap-2 text-slate-700 font-semibold mb-2">
            <FileTextIcon className="h-3.5 w-3.5 text-sky-600" /> Sources
          </div>
          <ul className="space-y-1 text-slate-600">
            {sources.map((s, i) => (
              <li key={i} className="font-mono text-[11px]">{s}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {actions.length ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3 text-xs">
          <div className="flex items-center gap-2 text-slate-700 font-semibold mb-2">
            <InfoIcon className="h-3.5 w-3.5 text-amber-600" /> Actions
          </div>
          <ul className="space-y-1 text-slate-600">
            {actions.map((a, i) => (
              <li key={i} className="flex items-center justify-between gap-3">
                <span className="font-medium">{a.action}</span>
                <span className="font-mono text-[11px] text-slate-500">
                  {a.ticket_id ? shortId(a.ticket_id, 14) : a.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export default function AssistantPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [sessionIdState, setSessionIdState] = useState<string>(() => sessionId());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function send(textOverride?: string) {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;
    const userMsg: Msg = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Math.random()),
      role: "user",
      text,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setError(null);
    setLoading(true);
    let resp: ChatResponse | null = null;
    let callErr: string | null = null;
    try {
      resp = await postChat({ message: text, session_id: sessionIdState });
      setSessionIdState(resp.session_id || sessionIdState);
    } catch (err) {
      callErr = extractError(err, "AI assistant is temporarily unavailable.");
    } finally {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID ? crypto.randomUUID() : String(Math.random()),
          role: "assistant",
          text: resp?.response ?? "",
          tools: resp?.tools_used ?? [],
          sources: resp?.sources ?? [],
          actions: resp?.actions ?? [],
          error: callErr ?? undefined,
        },
      ]);
      setError(callErr);
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }

  function resetSession() {
    setSessionIdState(sessionId());
    setMessages([]);
    setError(null);
    inputRef.current?.focus();
  }

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[300px_1fr] xl:gap-6 xl:h-[calc(100vh-7rem)] xl:min-h-[640px]">
      <aside className="card order-2 h-fit space-y-5 p-4 sm:p-5 xl:order-1 xl:h-full xl:overflow-auto">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            AI Assistant
          </div>
          <h1 className="mt-1 text-xl font-bold text-slate-900">
            Ask anything about orders & policies
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Gemini + LangGraph orchestrate 11 tools over SQLite + ChromaDB. Responses include
            safe tool & source traces; no chain-of-thought is exposed.
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-3 text-[12px] text-amber-800">
          ⚠️ Exception results and policies are demo / synthetic rules — not official Olist
          policy.
        </div>

        <div>
          <div className="text-xs font-semibold text-slate-700 mb-2">Example prompts</div>
          <div className="flex flex-col gap-2">
            {CHAT_EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => send(ex)}
                disabled={loading}
                className="text-left text-xs text-slate-700 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 transition-colors disabled:opacity-60"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>

        <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-100">
          Session: <span className="font-mono">{shortId(sessionIdState, 16)}</span>
          <button onClick={resetSession} className="ml-2 text-brand-700 hover:underline">
            new session
          </button>
        </div>
      </aside>

      <section className="card order-1 flex h-[calc(100dvh-9rem)] min-h-[420px] flex-col overflow-hidden xl:order-2 xl:h-full xl:min-h-0">
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-100 px-3 py-3 sm:px-5 sm:py-4">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <AssistantIcon />
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-slate-900 sm:text-base">OrderOps AI Assistant</div>
              <div className="hidden text-xs text-slate-500 sm:block">
                Powered by Gemini · LangGraph · Tools = facts
              </div>
            </div>
          </div>
          <button
            className="btn-secondary min-h-10 shrink-0 !px-2.5 text-xs sm:!px-4"
            onClick={resetSession}
            disabled={loading}
          >
            <span className="sm:hidden">New</span>
            <span className="hidden sm:inline">New session</span>
          </button>
        </div>

        <div
          ref={scrollRef}
          className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-3 py-4 sm:px-6 sm:py-5"
        >
          {messages.length === 0 ? (
            <div className="grid min-h-full place-items-center px-2 text-center sm:px-4">
              <div className="w-full max-w-xl">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-3xl bg-brand-50 text-brand-700">
                  <SparkleIcon className="h-7 w-7" />
                </div>
                <h2 className="mt-3 text-lg font-bold text-slate-900 sm:mt-4 sm:text-xl">
                  Start a conversation
                </h2>
                <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
                  Try checking an order status, asking about a delay, or inquiring about returns /
                  refunds / cancellations under the demo policy library.
                </p>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {CHAT_EXAMPLES.slice(0, 3).map((example) => (
                    <button
                      key={example}
                      type="button"
                      onClick={() => send(example)}
                      disabled={loading}
                      className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((m) =>
              m.role === "user" ? (
                <div key={m.id} className="flex items-start justify-end gap-3">
                  <div className="max-w-[80%] rounded-2xl rounded-tr-md bg-brand-600 text-white px-4 py-3 text-sm shadow-soft">
                    {m.text}
                  </div>
                  <UserIcon />
                </div>
              ) : (
                <div key={m.id} className="flex items-start gap-3">
                  <AssistantIcon />
                  <div className="max-w-[92%] w-full">
                    <div className="rounded-2xl rounded-tl-md bg-white border border-slate-100 px-4 py-3 text-sm text-slate-800 shadow-soft whitespace-pre-wrap">
                      {m.error ? (
                        <div className="mb-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 p-3 text-xs">
                          {m.error}
                        </div>
                      ) : null}
                      {m.text || (
                        <span className="text-slate-400 italic">
                          No response content returned.
                        </span>
                      )}
                    </div>
                    <AssistantMetadata tools={m.tools} sources={m.sources} actions={m.actions} />
                  </div>
                </div>
              ),
            )
          )}
          {loading && (
            <div className="flex items-start gap-3">
              <AssistantIcon />
              <div className="rounded-2xl rounded-tl-md bg-white border border-slate-100 px-4 py-3 shadow-soft">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="inline-flex gap-1">
                    <span className="h-2 w-2 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="h-2 w-2 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="h-2 w-2 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: "300ms" }} />
                  </span>
                  Agent is working…
                </div>
              </div>
            </div>
          )}
        </div>

        {error && messages.length > 0 ? null : null}

        <form
          className="shrink-0 border-t border-slate-100 px-3 py-3 sm:px-6 sm:py-4"
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
        >
          <div className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-white p-2 focus-within:ring-2 focus-within:ring-brand-500 focus-within:border-brand-500">
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send();
                }
              }}
              placeholder="Ask about an order, a delay, returns, refunds, cancellation SLAs…"
              aria-label="Message the assistant"
              className="min-w-0 flex-1 resize-none border-0 bg-transparent px-2 py-2 text-sm focus:ring-0 focus:outline-none placeholder:text-slate-400"
              style={{ minHeight: "44px", maxHeight: "160px" }}
            />
            <button
              type="submit"
              className="btn-primary min-h-11 shrink-0 !px-3 sm:!px-4"
              disabled={loading || !input.trim()}
              aria-label="Send"
            >
              <SendIcon />
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] text-slate-500">
            <span>Enter to send · Shift+Enter for newline</span>
            {error ? <span className="max-w-full break-words text-rose-600">{error}</span> : null}
          </div>
        </form>
      </section>
    </div>
  );
}
