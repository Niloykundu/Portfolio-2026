"use client";
import Image from "next/image";
import { toolsDetail } from "@/lib/portfolio-data";
import { useReveal } from "@/components/portfolio/useReveal";

export default function AboutSection({
  heading = "Clean ideas, sharp timing, good light.",
  bio,
  tools = toolsDetail,
}: {
  heading?: string;
  bio: string;
  tools?: Array<{ name: string; use: string }>;
}) {
  const ref = useReveal<HTMLElement>();

  return (
    <section
      id="about"
      ref={ref}
      className="border-t border-divider scroll-mt-16"
    >
      <div className="max-w-[1200px] mx-auto px-8 py-28 grid grid-cols-1 md:grid-cols-2 gap-14 md:gap-24">
        {/* Left */}
        <div className="flex flex-col justify-between gap-10">
          <div>
            <p className="reveal text-[13px] uppercase tracking-[0.14em] text-secondary mb-3">
              About
            </p>
            <h2
              className="reveal delay-100 font-heading font-bold text-primary tracking-[-0.025em] leading-[1.05] whitespace-pre-line"
              style={{ fontSize: "clamp(2rem, 3.8vw, 3.25rem)" }}
            >
              {heading}
            </h2>
          </div>

          <div className="reveal delay-200 group relative aspect-square w-full max-w-[420px] bg-tile border border-divider rounded-[2px] overflow-hidden">
            <Image
              src="/assets/images/about-editing-square.jpg"
              alt="Great editing is not about effects — it's about feeling"
              fill
              sizes="(max-width: 768px) 100vw, 420px"
              className="object-cover group-hover:scale-[1.03] transition-transform duration-700"
            />
          </div>
        </div>

        {/* Right */}
        <div className="reveal delay-200">
          <p className="text-secondary leading-relaxed text-base mb-10 whitespace-pre-line">
            {bio}
          </p>

          {/* Tools list */}
          <div className="border-t border-divider">
            {tools.map((tool, i) => (
              <div
                key={`${tool.name}-${i}`}
                className="flex items-center justify-between gap-4 py-3.5 border-b border-divider"
              >
                <span className="text-sm text-primary font-medium">
                  {tool.name}
                </span>
                <span className="text-sm text-secondary text-right">
                  {tool.use}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
