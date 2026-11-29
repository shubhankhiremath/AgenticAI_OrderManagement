import { Link, NavLink, To, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { classNames } from "../lib/format";
import { healthCheck, getApiBaseUrl, extractError } from "../api/client";

type NavItem = {
  to: To;
  label: string;
  icon: React.ReactNode;
};

const NAV: NavItem[] = [
  {
    to: "/",
    label: "Dashboard",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <path d="M3 12L12 4l9 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M5 10v10h14V10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    to: "/assistant",
    label: "AI Assistant",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <path d="M12 2a5 5 0 0 1 5 5v1H4V7a5 5 0 0 1 5-5h3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
        <rect x="4" y="8" width="16" height="11" rx="3" stroke="currentColor" strokeWidth="1.8"/>
        <circle cx="9" cy="14" r="1" fill="currentColor"/>
        <circle cx="15" cy="14" r="1" fill="currentColor"/>
        <path d="M9 17h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    to: "/orders",
    label: "Orders",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <rect x="3" y="4" width="18" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.8"/>
        <path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9" stroke="currentColor" strokeWidth="1.8"/>
        <path d="M9 13h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    to: "/exceptions",
    label: "Exceptions",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <path d="M12 3 2 20h20L12 3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
        <path d="M12 10v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
        <circle cx="12" cy="18" r="1" fill="currentColor"/>
      </svg>
    ),
  },
  {
    to: "/policies",
    label: "Policies",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <path d="M5 5h11a3 3 0 0 1 3 3v11H8a3 3 0 0 1-3-3V5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
        <path d="M8 9h8M8 13h8M8 17h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    to: "/support",
    label: "Support",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <path d="M4 11a8 8 0 0 1 16 0v3a2 2 0 0 1-2 2h-1v-5h3" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
        <path d="M20 17h-1a2 2 0 0 0-2 2v2h3a2 2 0 0 0 2-2v-2" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
        <path d="M4 17h1a2 2 0 0 1 2 2v2H4a2 2 0 0 1-2-2v-2" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
        <path d="M4 14H3a2 2 0 0 1-2-2v-1" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
      </svg>
    ),
  },
];

function LogoMark() {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-soft">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
          <path d="M4 7h16M4 12h10M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          <circle cx="18" cy="12" r="2.2" fill="currentColor"/>
        </svg>
      </div>
      <div className="leading-tight">
        <div className="text-[15px] font-bold text-slate-900">OrderOps AI</div>
        <div className="text-[11px] text-slate-500">Agentic Order Management Assistant</div>
      </div>
    </div>
  );
}

function MobileMenuButton({ open, onClick }: { open: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label="Toggle menu"
      onClick={onClick}
      className="btn-ghost md:hidden -ml-2 !px-2"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
        {open ? (
          <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
        ) : (
          <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
        )}
      </svg>
    </button>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [backendStatus, setBackendStatus] = useState<{ status: string; error?: string } | null>(null);
  const [apiBase, setApiBase] = useState<string>(getApiBaseUrl());
  const { pathname } = useLocation();

  useEffect(() => {
    setApiBase(getApiBaseUrl());
    let cancelled = false;
    (async () => {
      try {
        const res = await healthCheck();
        if (!cancelled) setBackendStatus({ status: res.status });
      } catch (err) {
        if (!cancelled) setBackendStatus({ status: "error", error: extractError(err) });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <div className="min-h-full md:grid md:grid-cols-[280px_1fr]">
      <aside
        className={classNames(
          "fixed inset-y-0 left-0 z-40 w-72 border-r border-slate-200 bg-white transition-transform md:static md:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between px-5 border-b border-slate-100">
          <Link to="/" className="shrink-0" onClick={() => setMobileOpen(false)}>
            <LogoMark />
          </Link>
        </div>
        <nav className="px-3 py-4 space-y-1">
          {NAV.map((item) => (
            <NavLink
              key={String(item.to)}
              to={item.to}
              className={({ isActive }) =>
                classNames(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                )
              }
            >
              <span className={classNames("shrink-0")}>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-100">
          <div className="rounded-2xl bg-slate-50 p-4 text-[12px] text-slate-500">
            <div className="font-semibold text-slate-700 mb-1">Demo disclaimer</div>
            Policies and exception rules are synthetic demo rules, not official Olist policy.
          </div>
        </div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/30 md:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden
        />
      )}

      <div className="flex min-h-full flex-col">
        <header className="sticky top-0 z-20 h-16 border-b border-slate-200 bg-white/80 backdrop-blur">
          <div className="flex h-full items-center gap-3 px-4 sm:px-6">
            <MobileMenuButton open={mobileOpen} onClick={() => setMobileOpen((s) => !s)} />
            <div className="hidden sm:block">
              <div className="text-sm font-semibold text-slate-900">OrderOps AI</div>
              <div className="text-xs text-slate-500">Portfolio demo · Olist dataset + Gemini + LangGraph</div>
            </div>
            <div className="ml-auto flex items-center gap-2 sm:gap-3">
              <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 mr-2">
                <span className="truncate max-w-[20ch]">{apiBase}</span>
              </div>
              {backendStatus && (
                <span
                  className={classNames(
                    "badge",
                    backendStatus.status === "ok"
                      ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                      : "bg-rose-50 text-rose-700 ring-rose-600/20",
                  )}
                  title={backendStatus.error}
                >
                  <span className={classNames(
                    "inline-block h-1.5 w-1.5 rounded-full",
                    backendStatus.status === "ok" ? "bg-emerald-500" : "bg-rose-500 animate-pulse",
                  )} />
                  Backend {backendStatus.status === "ok" ? "online" : "unreachable"}
                </span>
              )}
              <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-xs font-bold text-white">
                O
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
