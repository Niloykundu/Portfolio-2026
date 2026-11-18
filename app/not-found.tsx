import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page Not Found",
};

export default function NotFound() {
  return (
    <div className="min-h-screen bg-bg text-primary flex flex-col items-center justify-center text-center px-8">
      <p className="text-[13px] uppercase tracking-[0.14em] text-secondary mb-4">
        404 — Not Found
      </p>
      <h1
        className="font-heading font-bold text-primary tracking-[-0.025em] leading-[1.05] mb-6"
        style={{ fontSize: "clamp(3.5rem, 12vw, 7rem)" }}
      >
        404
      </h1>
      <p className="text-secondary text-base max-w-md mb-10 leading-relaxed">
        This page doesn&apos;t exist. Head back to the main portfolio.
      </p>
      <Link
        href="/"
        className="inline-flex items-center bg-accent text-primary px-6 py-3 rounded-[2px] text-sm font-medium hover:opacity-90 transition-opacity duration-200"
      >
        Back to home
      </Link>
    </div>
  );
}
