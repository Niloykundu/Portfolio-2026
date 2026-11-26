"use client";
import { useState, useEffect, useCallback } from "react";
import { ArrowUpRight, X } from "lucide-react";

const STORAGE_KEY = "portfolio_welcome_seen";

const WORK_OPTIONS = [
  {
    num: "01",
    title: "Graphic design",
    desc: "Logos, posters, print and social media designs.",
    target: "#work-graphic",
  },
  {
    num: "02",
    title: "Video editing",
    desc: "YouTube, short-form and commercial cuts.",
    target: "#work-video",
  },
  {
    num: "03",
    title: "Blender 3D",
    desc: "3D scenes, renders, animations & .blend files.",
    target: "#work-blender",
  },
];

export default function WelcomePickerModal() {
  const [open, setOpen] = useState(false);

  const dismiss = useCallback(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore storage errors
    }
    setOpen(false);
  }, []);

  useEffect(() => {
    try {
      const seen = sessionStorage.getItem(STORAGE_KEY);
      if (!seen) {
        setOpen(true);
      }
    } catch {
      setOpen(true);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, dismiss]);

  const handleSelect = (target: string) => {
    dismiss();
    requestAnimationFrame(() => {
      const el = document.querySelector(target);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-picker-title"
      className="fixed inset-0 z-50 bg-bg/92 backdrop-blur-sm flex items-center justify-center p-5 sm:p-8"
      onClick={dismiss}
    >
      <div
        className="w-full max-w-[680px] bg-bg border border-divider rounded-[2px] p-7 sm:p-10 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close welcome dialog"
          className="absolute top-5 right-5 text-secondary hover:text-primary transition-colors p-1.5 cursor-pointer"
        >
          <X size={20} />
        </button>

        <p className="text-[13px] uppercase tracking-[0.14em] text-secondary mb-3">
          Welcome Sir/Ma&apos;am
        </p>

        <h2
          id="welcome-picker-title"
          className="font-heading font-bold text-primary tracking-[-0.025em] leading-[1.08] mb-3 pr-8"
          style={{ fontSize: "clamp(1.75rem, 3.5vw, 2.5rem)" }}
        >
          What kind of work are you looking for?
        </h2>

        <p className="text-sm text-secondary mb-8">
          Choose a discipline to jump straight to those projects, or explore the
          full portfolio.
        </p>

        <div className="space-y-3">
          {WORK_OPTIONS.map((opt) => (
            <button
              key={opt.target}
              type="button"
              onClick={() => handleSelect(opt.target)}
              className="group w-full text-left border border-divider hover:border-primary bg-tile/40 hover:bg-accent/50 rounded-[2px] px-5 py-4 flex items-center justify-between gap-4 transition-colors duration-200 cursor-pointer"
            >
              <div className="flex items-baseline gap-4 min-w-0">
                <span className="text-xs font-mono text-secondary flex-shrink-0">
                  {opt.num}
                </span>
                <div className="min-w-0">
                  <p className="font-heading font-bold text-primary text-base tracking-[-0.02em]">
                    {opt.title}
                  </p>
                  <p className="text-xs text-secondary mt-0.5 truncate">
                    {opt.desc}
                  </p>
                </div>
              </div>
              <ArrowUpRight
                size={16}
                className="text-secondary group-hover:text-primary flex-shrink-0 transition-colors"
                aria-hidden="true"
              />
            </button>
          ))}
        </div>

        <div className="mt-8 pt-5 border-t border-divider flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={dismiss}
            className="bg-accent text-primary px-5 py-2.5 rounded-[2px] text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
          >
            Explore full portfolio
          </button>
          <button
            type="button"
            onClick={dismiss}
            className="text-xs text-secondary hover:text-primary transition-colors cursor-pointer"
          >
            Skip
          </button>
        </div>
      </div>
    </div>
  );
}
