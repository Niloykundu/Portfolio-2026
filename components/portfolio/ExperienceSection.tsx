"use client";
import { useState } from "react";
import { Download, FileText } from "lucide-react";
import { experience, siteInfo } from "@/lib/portfolio-data";
import type { ExperienceItem } from "@/lib/portfolio-queries";
import { useReveal } from "@/components/portfolio/useReveal";
import ResumeModal from "@/components/portfolio/ResumeModal";

export default function ExperienceSection({
  items = experience,
  stats = siteInfo.stats,
}: {
  items?: ExperienceItem[];
  stats?: { projects: number; clients: number; years: number };
}) {
  const ref = useReveal<HTMLElement>();
  const [resumeOpen, setResumeOpen] = useState(false);

  return (
    <section
      id="experience"
      ref={ref}
      className="border-t border-divider scroll-mt-16"
    >
      <div className="max-w-[1200px] mx-auto px-8 py-28">
        {/* Header */}
        <div className="mb-14 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <p className="reveal text-[13px] uppercase tracking-[0.14em] text-secondary mb-3">
              Experience
            </p>
            <h2
              className="reveal delay-100 font-heading font-bold text-primary tracking-[-0.025em] leading-[1.05]"
              style={{ fontSize: "clamp(2rem, 3.8vw, 3.25rem)" }}
            >
              Where I&apos;ve worked
            </h2>
          </div>

          <div className="reveal delay-100 flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="inline-flex items-center gap-2 border border-secondary/45 text-primary px-4 py-2.5 rounded-[2px] text-xs font-medium hover:border-primary transition-colors cursor-pointer"
            >
              <FileText size={14} aria-hidden="true" />
              View Resume
            </button>
            <a
              href="/Niloy_Kundu_Resume.pdf"
              download="Niloy_Kundu_Resume.pdf"
              className="inline-flex items-center gap-2 bg-accent text-primary px-4 py-2.5 rounded-[2px] text-xs font-medium hover:opacity-90 transition-opacity"
            >
              <Download size={14} aria-hidden="true" />
              Download PDF
            </a>
          </div>
        </div>

        {/* Experience rows */}
        <div className="border-t border-divider">
          {items.map((exp, i) => (
            <div
              key={`${exp.years}-${exp.role}-${i}`}
              className="reveal grid grid-cols-1 md:grid-cols-[180px_1fr_1.1fr] gap-y-2 gap-x-8 py-8 border-b border-divider"
              style={{ transitionDelay: `${(i + 1) * 80}ms` }}
            >
              {/* Years */}
              <div className="text-sm text-secondary font-mono">
                {exp.years}
              </div>

              {/* Role + company */}
              <div>
                <p className="font-semibold text-primary text-base">
                  {exp.role}
                </p>
                <p className="text-sm text-secondary mt-0.5">{exp.company}</p>
              </div>

              {/* Description */}
              <div>
                <p className="text-sm text-secondary leading-relaxed">
                  {exp.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div className="reveal delay-200 mt-16 grid grid-cols-1 sm:grid-cols-3 gap-10 sm:gap-8">
          <div>
            <p
              className="font-heading font-bold text-primary leading-none tracking-[-0.025em]"
              style={{ fontSize: "clamp(2.5rem, 5vw, 4rem)" }}
            >
              {stats.projects}+
            </p>
            <p className="text-sm text-secondary mt-2.5">Projects delivered</p>
          </div>
          <div>
            <p
              className="font-heading font-bold text-primary leading-none tracking-[-0.025em]"
              style={{ fontSize: "clamp(2.5rem, 5vw, 4rem)" }}
            >
              {stats.clients}+
            </p>
            <p className="text-sm text-secondary mt-2.5">Happy clients</p>
          </div>
          <div>
            <p
              className="font-heading font-bold text-primary leading-none tracking-[-0.025em]"
              style={{ fontSize: "clamp(2.5rem, 5vw, 4rem)" }}
            >
              {stats.years}
            </p>
            <p className="text-sm text-secondary mt-2.5">
              Years of experience
            </p>
          </div>
        </div>
      </div>

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </section>
  );
}
