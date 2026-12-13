"use client";
import { useState } from "react";
import Image from "next/image";
import { FileText } from "lucide-react";
import { useReveal } from "@/components/portfolio/useReveal";
import ResumeModal from "@/components/portfolio/ResumeModal";

export default function Hero({
  name,
  headline = "Designer, video editor & 3D artist.",
  bio,
  portrait,
  available = true,
  availabilityText = "Available for freelance",
  primaryCtaText = "View work",
  secondaryCtaText = "Contact",
}: {
  name: string;
  headline?: string;
  bio: string;
  portrait: string;
  available?: boolean;
  availabilityText?: string;
  primaryCtaText?: string;
  secondaryCtaText?: string;
}) {
  const ref = useReveal<HTMLElement>();
  const [resumeOpen, setResumeOpen] = useState(false);

  const scrollTo = (href: string) => {
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      ref={ref}
      className="max-w-[1200px] mx-auto px-8 pt-36 pb-28 flex flex-col md:flex-row items-center gap-14 lg:gap-20"
    >
      {/* Left */}
      <div className="flex-1 min-w-0">
        {available && (
          <div className="reveal inline-flex items-center gap-2.5 border border-secondary/35 rounded-full px-3.5 py-1.5 text-xs text-secondary mb-8">
            <span
              className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0"
              aria-hidden="true"
            />
            {availabilityText}
          </div>
        )}

        {/* Headline */}
        <h1
          className="reveal delay-100 font-heading font-bold text-primary leading-[1.05] tracking-[-0.025em] whitespace-pre-line"
          style={{ fontSize: "clamp(2.65rem, 6vw, 5.5rem)" }}
        >
          {headline}
        </h1>

        {/* Short intro */}
        <p className="reveal delay-200 mt-6 text-secondary text-base sm:text-lg max-w-lg leading-relaxed">
          {bio}
        </p>

        {/* CTA buttons */}
        <div className="reveal delay-300 mt-10 flex items-center gap-4 flex-wrap">
          <a
            href="#work"
            onClick={(e) => {
              e.preventDefault();
              scrollTo("#work");
            }}
            className="bg-accent text-primary px-6 py-3 rounded-[2px] text-sm font-medium hover:opacity-90 transition-opacity duration-200"
          >
            {primaryCtaText}
          </a>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              scrollTo("#contact");
            }}
            className="border border-secondary/45 text-primary px-6 py-3 rounded-[2px] text-sm font-medium hover:border-primary transition-colors duration-200"
          >
            {secondaryCtaText}
          </a>
          <button
            type="button"
            onClick={() => setResumeOpen(true)}
            className="inline-flex items-center gap-2 border border-secondary/45 text-primary px-6 py-3 rounded-[2px] text-sm font-medium hover:border-primary transition-colors duration-200 cursor-pointer"
          >
            <FileText size={15} aria-hidden="true" />
            Resume
          </button>
        </div>
      </div>

      {/* Right: 4:5 portrait */}
      <div className="reveal delay-200 flex-shrink-0 w-full md:w-[min(42%,400px)]">
        <div className="group relative aspect-[4/5] w-full bg-tile border border-divider rounded-[2px] overflow-hidden">
          <Image
            src={portrait}
            alt={`${name} — portrait`}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 400px"
            unoptimized={portrait.endsWith(".svg")}
            className="object-cover group-hover:scale-[1.03] transition-transform duration-700"
          />
        </div>
      </div>

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </section>
  );
}
