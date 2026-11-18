"use client";
import { ArrowUpRight } from "lucide-react";
import { siteInfo } from "@/lib/portfolio-data";

const SOCIALS = [
  { label: "Instagram", key: "instagram" as const },
  { label: "Behance", key: "behance" as const },
  { label: "YouTube", key: "youtube" as const },
  { label: "LinkedIn", key: "linkedin" as const },
  { label: "ArtStation", key: "artstation" as const },
];

export default function Footer() {
  return (
    <footer className="border-t border-divider">
      <div className="max-w-[1200px] mx-auto px-8 py-16">
        {/* Top row */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-10 mb-14">
          {/* Left: name + tagline */}
          <div>
            <p className="font-heading font-bold text-primary text-lg tracking-[-0.025em]">
              {siteInfo.name}
            </p>
            <p className="text-sm text-secondary mt-1.5">
              Design, video and 3D, made with care.
            </p>
          </div>

          {/* Right: social links */}
          <div className="flex flex-wrap gap-3">
            {SOCIALS.map((social) => (
              <a
                key={social.key}
                href={siteInfo.socials[social.key]}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-secondary/40 text-secondary hover:text-primary hover:border-primary rounded-[2px] px-4 py-2 text-xs font-medium transition-colors duration-200"
              >
                {social.label}
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        {/* Bottom divider row */}
        <div className="border-t border-divider pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-secondary">
            &copy; 2026 {siteInfo.name}. All rights reserved.
          </p>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="text-xs text-secondary hover:text-primary transition-colors duration-200"
          >
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
