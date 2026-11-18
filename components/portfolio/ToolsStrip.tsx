"use client";
import { tools } from "@/lib/portfolio-data";

export default function ToolsStrip() {
  return (
    <div className="border-t border-b border-divider py-5">
      <div className="max-w-[1200px] mx-auto px-8 flex items-center gap-x-6 gap-y-3 flex-wrap">
        <span className="text-[13px] uppercase tracking-[0.14em] text-secondary font-medium flex-shrink-0">
          Tools
        </span>
        <div className="hidden sm:block w-px h-4 bg-divider flex-shrink-0" />
        <div className="flex items-center gap-x-6 gap-y-2 flex-wrap">
          {tools.map((tool, i) => (
            <span key={tool} className="inline-flex items-center gap-6">
              <span className="text-sm text-primary">{tool}</span>
              {i < tools.length - 1 && (
                <span
                  className="w-1 h-1 rounded-full bg-secondary/40"
                  aria-hidden="true"
                />
              )}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
