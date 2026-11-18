"use client";
import { useState, useEffect, useCallback } from "react";
import { X, ChevronLeft, ChevronRight, Play } from "lucide-react";
import type { Project } from "@/lib/portfolio-data";
import {
  graphicProjects,
  videoProjects,
  blenderProjects,
} from "@/lib/portfolio-data";
import { useReveal } from "@/components/portfolio/useReveal";

/* ─── Reusable Project Tile ─────────────────────────────────────────── */
function ProjectTile({
  project,
  aspectClass,
  onClick,
  showPlay = false,
}: {
  project: Project;
  aspectClass: string;
  onClick: () => void;
  showPlay?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group text-left w-full cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded-[2px]"
    >
      <div
        className={`relative overflow-hidden rounded-[2px] border border-divider bg-tile ${aspectClass}`}
      >
        <img
          src={project.image}
          alt={project.title}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700"
        />
        {showPlay && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="w-12 h-12 rounded-full bg-accent flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
              <Play
                size={18}
                fill="#FDFDFD"
                color="#FDFDFD"
                className="ml-0.5"
                aria-hidden="true"
              />
            </span>
          </div>
        )}
      </div>
      <div className="pt-3 pb-1">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-sm font-semibold text-primary leading-snug">
            {project.title}
          </span>
          <span className="text-xs text-secondary flex-shrink-0">
            {project.year}
          </span>
        </div>
        <p className="text-[11px] uppercase tracking-[0.12em] text-secondary mt-1">
          {project.tags.join(" · ")}
        </p>
      </div>
    </button>
  );
}

/* ─── Sub-section Header Row ────────────────────────────────────────── */
function SubSectionHeader({
  num,
  title,
  desc,
}: {
  num: string;
  title: string;
  desc: string;
}) {
  return (
    <div className="reveal flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-4 border-b border-divider pb-5 mb-8">
      <div className="flex items-baseline gap-3">
        <span className="text-[13px] text-secondary font-mono">{num}</span>
        <h3 className="font-heading font-bold text-primary text-xl tracking-[-0.025em] leading-[1.05]">
          {title}
        </h3>
      </div>
      <p className="text-sm text-secondary sm:ml-auto">{desc}</p>
    </div>
  );
}

/* ─── Image / Video Lightbox (Graphic Design & Blender) ─────────────── */
function MediaLightbox({
  projects,
  index,
  onClose,
  onPrev,
  onNext,
}: {
  projects: Project[];
  index: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const current = projects[index];

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, onPrev, onNext]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      className="fixed inset-0 z-50 bg-bg/95 flex flex-col items-center justify-center p-6 sm:p-10"
      onClick={onClose}
    >
      {/* Close */}
      <button
        type="button"
        className="absolute top-5 right-5 text-secondary hover:text-primary transition-colors p-2 cursor-pointer"
        onClick={onClose}
        aria-label="Close viewer"
      >
        <X size={24} />
      </button>

      {/* Prev */}
      {projects.length > 1 && (
        <button
          type="button"
          className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 text-secondary hover:text-primary transition-colors p-2 cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            onPrev();
          }}
          aria-label="Previous project"
        >
          <ChevronLeft size={30} />
        </button>
      )}

      {/* Media container */}
      <div
        className="w-full max-w-[min(88vw,960px)] flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        {current.videoUrl ? (
          <div className="w-full aspect-video border border-divider rounded-[2px] overflow-hidden bg-bg">
            <iframe
              src={current.videoUrl}
              title={current.title}
              className="w-full h-full"
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <img
            src={current.image}
            alt={current.title}
            className="max-w-full max-h-[75vh] object-contain rounded-[2px] border border-divider"
          />
        )}

        {/* Caption */}
        <div className="mt-5 flex items-baseline justify-between gap-6 w-full max-w-[640px]">
          <div>
            <p className="text-sm font-semibold text-primary">
              {current.title}
            </p>
            <p className="text-[11px] uppercase tracking-[0.12em] text-secondary mt-1">
              {current.tags.join(" · ")}
            </p>
          </div>
          <span className="text-xs text-secondary flex-shrink-0">
            {current.year} · {index + 1}/{projects.length}
          </span>
        </div>
      </div>

      {/* Next */}
      {projects.length > 1 && (
        <button
          type="button"
          className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 text-secondary hover:text-primary transition-colors p-2 cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
          aria-label="Next project"
        >
          <ChevronRight size={30} />
        </button>
      )}
    </div>
  );
}

/* ─── Video Modal (Video Editing) ───────────────────────────────────── */
function VideoModal({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      className="fixed inset-0 z-50 bg-bg/95 flex flex-col items-center justify-center p-6 sm:p-10"
      onClick={onClose}
    >
      <button
        type="button"
        className="absolute top-5 right-5 text-secondary hover:text-primary transition-colors p-2 cursor-pointer"
        onClick={onClose}
        aria-label="Close video"
      >
        <X size={24} />
      </button>

      <div
        className="w-full max-w-[min(90vw,960px)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full aspect-video border border-divider rounded-[2px] overflow-hidden bg-bg">
          <iframe
            src={project.videoUrl}
            title={project.title}
            className="w-full h-full"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
          />
        </div>
        <div className="mt-4 flex items-baseline justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-primary">
              {project.title}
            </p>
            <p className="text-[11px] uppercase tracking-[0.12em] text-secondary mt-1">
              {project.tags.join(" · ")}
            </p>
          </div>
          <span className="text-xs text-secondary">{project.year}</span>
        </div>
      </div>
    </div>
  );
}

/* ─── WorkSection ───────────────────────────────────────────────────── */
export default function WorkSection() {
  const ref = useReveal<HTMLElement>();

  // Lightbox / 3D viewer state
  const [lightboxProjects, setLightboxProjects] = useState<Project[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Video modal state
  const [activeVideo, setActiveVideo] = useState<Project | null>(null);

  const openLightbox = (projects: Project[], idx: number) => {
    setLightboxProjects(projects);
    setLightboxIndex(idx);
    setLightboxOpen(true);
  };

  const prevItem = useCallback(() => {
    setLightboxIndex(
      (i) => (i - 1 + lightboxProjects.length) % lightboxProjects.length
    );
  }, [lightboxProjects.length]);

  const nextItem = useCallback(() => {
    setLightboxIndex((i) => (i + 1) % lightboxProjects.length);
  }, [lightboxProjects.length]);

  return (
    <>
      <section
        id="work"
        ref={ref}
        className="max-w-[1200px] mx-auto px-8 py-28 scroll-mt-16"
      >
        {/* Section heading */}
        <div className="mb-16">
          <p className="reveal text-[13px] uppercase tracking-[0.14em] text-secondary mb-3">
            Work
          </p>
          <h2
            className="reveal delay-100 font-heading font-bold text-primary tracking-[-0.025em] leading-[1.05]"
            style={{ fontSize: "clamp(2rem, 4vw, 3.25rem)" }}
          >
            Selected projects
          </h2>
        </div>

        {/* 01 Graphic design */}
        <div className="mb-24">
          <SubSectionHeader
            num="01"
            title="Graphic design"
            desc="Logos, posters, print and social media designs."
          />
          <div className="reveal grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {graphicProjects.map((project, idx) => (
              <ProjectTile
                key={project.id}
                project={project}
                aspectClass="aspect-[4/5]"
                onClick={() => openLightbox(graphicProjects, idx)}
              />
            ))}
          </div>
        </div>

        {/* 02 Video editing */}
        <div className="mb-24">
          <SubSectionHeader
            num="02"
            title="Video editing"
            desc="YouTube, short-form and commercial cuts. Click a tile to play."
          />
          <div className="reveal grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {videoProjects.map((project) => (
              <ProjectTile
                key={project.id}
                project={project}
                aspectClass="aspect-video"
                onClick={() => project.videoUrl && setActiveVideo(project)}
                showPlay
              />
            ))}
          </div>
        </div>

        {/* 03 Blender projects */}
        <div>
          <SubSectionHeader
            num="03"
            title="Blender projects"
            desc="3D scenes, renders and animations."
          />
          <div className="reveal grid grid-cols-1 md:grid-cols-2 gap-6">
            {blenderProjects.map((project, idx) => (
              <ProjectTile
                key={project.id}
                project={project}
                aspectClass="aspect-[16/10]"
                onClick={() => openLightbox(blenderProjects, idx)}
                showPlay={Boolean(project.videoUrl)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox / Image & Video Viewer */}
      {lightboxOpen && lightboxProjects.length > 0 && (
        <MediaLightbox
          projects={lightboxProjects}
          index={lightboxIndex}
          onClose={() => setLightboxOpen(false)}
          onPrev={prevItem}
          onNext={nextItem}
        />
      )}

      {/* Video Modal */}
      {activeVideo && activeVideo.videoUrl && (
        <VideoModal
          project={activeVideo}
          onClose={() => setActiveVideo(null)}
        />
      )}
    </>
  );
}
