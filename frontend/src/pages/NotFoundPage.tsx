import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="grid place-items-center min-h-[60vh]">
      <div className="card p-10 max-w-xl text-center">
        <div className="text-xs font-semibold uppercase tracking-wider text-brand-600">
          404
        </div>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Page not found</h1>
        <p className="mt-2 text-slate-600 text-sm">
          The page you are looking for does not exist. Use the navigation on the left or
          head back to the dashboard.
        </p>
        <Link to="/" className="btn-primary mt-6">Return to Dashboard</Link>
      </div>
    </div>
  );
}
