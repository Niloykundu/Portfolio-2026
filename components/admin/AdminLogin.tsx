"use client";
import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";

const INPUT_CLASS =
  "w-full bg-transparent border border-secondary/40 rounded-[2px] px-4 py-3 text-sm text-primary placeholder:text-secondary/50 focus:outline-none focus:border-primary transition-colors";

export default function AdminLogin() {
  const router = useRouter();
  const [adminId, setAdminId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!adminId.trim() || !password) {
      setError("Please enter both Admin ID and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminId: adminId.trim(), password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Invalid credentials.");
      }

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg text-primary flex flex-col">
      <header className="border-b border-divider">
        <div className="max-w-[1200px] mx-auto px-8 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-secondary hover:text-primary transition-colors"
          >
            <ArrowLeft size={15} />
            Back to portfolio
          </Link>
          <span className="text-[13px] uppercase tracking-[0.14em] text-secondary">
            Admin Login
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-8 py-16">
        <div className="w-full max-w-[420px] border border-divider rounded-[2px] p-8 sm:p-10">
          <div className="w-9 h-9 rounded-[2px] bg-accent flex items-center justify-center mb-6">
            <Lock size={16} className="text-primary" aria-hidden="true" />
          </div>

          <p className="text-[13px] uppercase tracking-[0.14em] text-secondary mb-2">
            Studio Access
          </p>
          <h1 className="font-heading font-bold text-primary text-2xl tracking-[-0.025em] mb-7">
            Sign in to Admin
          </h1>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="admin-id"
                className="block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2"
              >
                Admin ID
              </label>
              <input
                id="admin-id"
                type="text"
                autoComplete="username"
                value={adminId}
                onChange={(e) => setAdminId(e.target.value)}
                placeholder="Enter Admin ID"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className={INPUT_CLASS}
              />
            </div>

            {error && (
              <p
                role="alert"
                className="text-xs text-primary border-l-2 border-accent pl-3 py-1"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-accent text-primary px-6 py-3 rounded-[2px] text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
