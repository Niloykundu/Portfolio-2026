"use client";
import { useEffect } from "react";
import { Download, ExternalLink, X } from "lucide-react";

const RESUME_PATH = "/Niloy_Kundu_Resume.pdf";

export default function ResumeModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Resume Preview"
      className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[920px] h-[88vh] bg-bg border border-divider rounded-[2px] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-divider flex-wrap">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-secondary">
              Curriculum Vitae
            </p>
            <p className="font-heading font-bold text-primary text-base tracking-[-0.02em]">
              Niloy Kundu — Resume
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <a
              href={RESUME_PATH}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-secondary/40 text-primary px-3.5 py-2 rounded-[2px] text-xs font-medium hover:border-primary transition-colors"
            >
              <ExternalLink size={14} aria-hidden="true" />
              Open
            </a>
            <a
              href={RESUME_PATH}
              download="Niloy_Kundu_Resume.pdf"
              className="inline-flex items-center gap-2 bg-accent text-primary px-4 py-2 rounded-[2px] text-xs font-medium hover:opacity-90 transition-opacity"
            >
              <Download size={14} aria-hidden="true" />
              Download PDF
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume preview"
              className="p-2 text-secondary hover:text-primary border border-transparent hover:border-divider rounded-[2px] transition-colors cursor-pointer"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Embedded PDF viewer */}
        <div className="flex-1 min-h-0 bg-[#121518]">
          <iframe
            src={`${RESUME_PATH}#view=FitH`}
            title="Niloy Kundu Resume"
            className="w-full h-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
