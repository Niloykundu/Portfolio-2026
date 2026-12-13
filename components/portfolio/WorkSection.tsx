"use client";
import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Play,
  Download,
  Layers,
} from "lucide-react";
import type { Project } from "@/lib/portfolio-data";
import {
  graphicProjects,
  videoProjects,
} from "@/lib/portfolio-data";
import { useReveal } from "@/components/portfolio/useReveal";

function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isVideoMedia(url?: string, mimeType?: string): boolean {
  if (mimeType?.startsWith("video/")) return true;
  if (!url) return false;
  return /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url);
}

function isVerticalVideo(project: Project): boolean {
  if (project.videoUrl && /\/shorts\//i.test(project.videoUrl)) return true;
  const tagSet = project.tags.map((t) => t.toLowerCase());
  return tagSet.some(
    (t) =>
      t.includes("reel") ||
      t.includes("short") ||
      t.includes("9:16") ||
      t.includes("vertical")
  );
}

function isLandscapeGraphic(project: Project): boolean {
  const tagSet = project.tags.map((t) => t.toLowerCase());
  return tagSet.some(
    (t) =>
      t.includes("thumbnail") ||
      t.includes("youtube") ||
      t.includes("16:9") ||
      t.includes("landscape") ||
      t.includes("banner")
  );
}

function toEmbedUrl(url?: string): string | undefined {
  if (!url) return undefined;
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com")) {
      if (u.pathname.startsWith("/embed/")) return url;
      if (u.pathname.startsWith("/shorts/")) {
        const id = u.pathname.split("/shorts/")[1]?.split("/")[0];
        if (id) return `https://www.youtube.com/embed/${id}`;
      }
      const v = u.searchParams.get("v");
      if (v) return `https://www.youtube.com/embed/${v}`;
    }
    if (u.hostname === "youtu.be") {
      const id = u.pathname.slice(1).split("/")[0];
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
    if (u.hostname.includes("vimeo.com") && !u.pathname.startsWith("/video/")) {
      const id = u.pathname.slice(1).split("/")[0];
      if (id && /^\d+$/.test(id)) return `https://player.vimeo.com/video/${id}`;
    }
  } catch {
    // return as-is if not a full URL
  }
  return url;
}

const prefetchedVideos = new Set<string>();

function prefetchVideo(url?: string) {
  if (!url || typeof window === "undefined" || prefetchedVideos.has(url)) return;
  prefetchedVideos.add(url);
  fetch(url, {
    headers: { Range: "bytes=0-524287" },
    mode: "cors",
    credentials: "omit",
  }).catch(() => {});
}

/* ─── Reusable Project Tile ─────────────────────────────────────────── */
function ProjectTile({
  project,
  aspectClass,
  onClick,
  onPrefetch,
  showPlay = false,
}: {
  project: Project;
  aspectClass: string;
  onClick: () => void;
  onPrefetch?: () => void;
  showPlay?: boolean;
}) {
  const processCount = project.processShots?.length ?? 0;

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={onPrefetch}
      onFocus={onPrefetch}
      className="group text-left w-full cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded-[2px]"
    >
      <div
        className={`relative overflow-hidden rounded-[2px] border border-divider bg-tile ${aspectClass}`}
      >
        <Image
          src={project.image}
          alt={project.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
          unoptimized={project.image.endsWith(".svg")}
          className="object-cover group-hover:scale-[1.04] transition-transform duration-700"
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
        {(project.blendFileUrl || processCount > 0) && (
          <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
            {project.blendFileUrl && (
              <span className="bg-bg/90 border border-divider text-primary text-[10px] uppercase tracking-[0.1em] px-2 py-0.5 rounded-[2px]">
                .blend
              </span>
            )}
            {processCount > 0 && (
              <span className="bg-bg/90 border border-divider text-secondary text-[10px] uppercase tracking-[0.1em] px-2 py-0.5 rounded-[2px] inline-flex items-center gap-1">
                <Layers size={10} aria-hidden="true" />
                {processCount}
              </span>
            )}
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

/* ─── Image / 3D / Process Lightbox ─────────────────────────────────── */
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
  const processShots = current.processShots ?? [];

  // null = viewing main output; number = viewing processShots[shotIndex]
  const [activeShotIndex, setActiveShotIndex] = useState<number | null>(null);

  useEffect(() => {
    setActiveShotIndex(null);
  }, [index, current.id]);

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

  const mainOutputUrl = current.outputUrl || current.image;
  const showingShot =
    activeShotIndex !== null ? processShots[activeShotIndex] : null;
  const stageIsVideo =
    !showingShot &&
    isVideoMedia(current.outputUrl, current.outputMimeType);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      className="fixed inset-0 z-50 bg-bg/95 overflow-y-auto flex items-center justify-center p-5 sm:p-10"
      onClick={onClose}
    >
      {/* Close */}
      <button
        type="button"
        className="fixed top-5 right-5 z-10 text-secondary hover:text-primary transition-colors p-2 cursor-pointer bg-bg/80 rounded-[2px]"
        onClick={onClose}
        aria-label="Close viewer"
      >
        <X size={24} />
      </button>

      {/* Prev */}
      {projects.length > 1 && (
        <button
          type="button"
          className="fixed left-3 sm:left-6 top-1/2 -translate-y-1/2 z-10 text-secondary hover:text-primary transition-colors p-2 cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            onPrev();
          }}
          aria-label="Previous project"
        >
          <ChevronLeft size={30} />
        </button>
      )}

      {/* Main content */}
      <div
        className="w-full max-w-[min(90vw,960px)] my-auto flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Stage */}
        {showingShot ? (
          <img
            src={showingShot.url}
            alt={showingShot.caption || `${current.title} process`}
            className="max-w-full max-h-[68vh] object-contain rounded-[2px] border border-divider"
          />
        ) : current.videoUrl ? (
          <div className="w-full aspect-video border border-divider rounded-[2px] overflow-hidden bg-bg">
            <iframe
              src={toEmbedUrl(current.videoUrl)}
              title={current.title}
              className="w-full h-full"
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : stageIsVideo && current.outputUrl ? (
          <video
            src={current.outputUrl}
            poster={current.image}
            controls
            autoPlay
            playsInline
            className="w-full max-h-[68vh] rounded-[2px] border border-divider bg-bg"
          />
        ) : (
          <img
            src={mainOutputUrl}
            alt={current.title}
            className="max-w-full max-h-[68vh] object-contain rounded-[2px] border border-divider"
          />
        )}

        {/* Metadata + .blend download row */}
        <div className="mt-5 w-full flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-divider pb-4">
          <div>
            <p className="text-base font-semibold text-primary">
              {current.title}
              {showingShot?.caption ? (
                <span className="text-secondary font-normal">
                  {" "}
                  — {showingShot.caption}
                </span>
              ) : null}
            </p>
            <p className="text-[11px] uppercase tracking-[0.12em] text-secondary mt-1">
              {current.tags.join(" · ")} · {current.year} · {index + 1}/
              {projects.length}
            </p>
          </div>

          {current.blendFileUrl && (
            <a
              href={`/api/portfolio/${current.id}/download-blend`}
              className="inline-flex items-center gap-2 bg-accent text-primary px-4 py-2 rounded-[2px] text-xs font-medium hover:opacity-90 transition-opacity flex-shrink-0 self-start sm:self-auto"
            >
              <Download size={14} aria-hidden="true" />
              Download {current.blendFileName || ".blend"}
              {current.blendFileSize ? (
                <span className="text-secondary">
                  ({formatBytes(current.blendFileSize)})
                </span>
              ) : null}
            </a>
          )}
        </div>

        {/* Process notes */}
        {current.notes && (
          <p className="mt-4 w-full text-sm text-secondary leading-relaxed">
            {current.notes}
          </p>
        )}

        {/* Process screenshots strip */}
        {processShots.length > 0 && (
          <div className="mt-5 w-full">
            <p className="text-[11px] uppercase tracking-[0.12em] text-secondary mb-2.5">
              Output &amp; Process
            </p>
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {/* Final output button */}
              <button
                type="button"
                onClick={() => setActiveShotIndex(null)}
                className={`flex-shrink-0 text-left cursor-pointer rounded-[2px] border transition-colors ${
                  activeShotIndex === null
                    ? "border-primary"
                    : "border-divider hover:border-secondary/60"
                }`}
              >
                <div className="w-24 h-16 overflow-hidden bg-tile">
                  <img
                    src={current.image}
                    alt="Final output"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="block text-[10px] uppercase tracking-[0.08em] text-secondary px-1.5 py-1 truncate w-24">
                  Final output
                </span>
              </button>

              {processShots.map((shot, sIdx) => (
                <button
                  key={shot.id}
                  type="button"
                  onClick={() => setActiveShotIndex(sIdx)}
                  className={`flex-shrink-0 text-left cursor-pointer rounded-[2px] border transition-colors ${
                    activeShotIndex === sIdx
                      ? "border-primary"
                      : "border-divider hover:border-secondary/60"
                  }`}
                >
                  <div className="w-24 h-16 overflow-hidden bg-tile">
                    <img
                      src={shot.url}
                      alt={shot.caption || `Process ${sIdx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="block text-[10px] uppercase tracking-[0.08em] text-secondary px-1.5 py-1 truncate w-24">
                    {shot.caption || `Process ${sIdx + 1}`}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Next */}
      {projects.length > 1 && (
        <button
          type="button"
          className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 z-10 text-secondary hover:text-primary transition-colors p-2 cursor-pointer"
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
  const processShots = project.processShots ?? [];
  const [activeShotIndex, setActiveShotIndex] = useState<number | null>(null);
  const [videoReady, setVideoReady] = useState(false);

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

  const showingShot =
    activeShotIndex !== null ? processShots[activeShotIndex] : null;
  const vertical = !showingShot && isVerticalVideo(project);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      className="fixed inset-0 z-50 bg-bg/95 overflow-y-auto flex items-center justify-center p-5 sm:p-10"
      onClick={onClose}
    >
      <button
        type="button"
        className="fixed top-5 right-5 z-10 text-secondary hover:text-primary transition-colors p-2 cursor-pointer bg-bg/80 rounded-[2px]"
        onClick={onClose}
        aria-label="Close video"
      >
        <X size={24} />
      </button>

      <div
        className="w-full max-w-[min(90vw,960px)] my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {showingShot ? (
          <div className="w-full aspect-video border border-divider rounded-[2px] overflow-hidden bg-bg flex items-center justify-center">
            <img
              src={showingShot.url}
              alt={showingShot.caption || "Process screenshot"}
              className="max-w-full max-h-full object-contain"
            />
          </div>
        ) : project.outputUrl ? (
          <div
            className={`relative ${
              vertical
                ? "aspect-[9/16] h-[min(74vh,680px)] max-w-full mx-auto border border-divider rounded-[2px] overflow-hidden bg-bg"
                : "w-full aspect-video border border-divider rounded-[2px] overflow-hidden bg-bg"
            }`}
          >
            {!videoReady && (
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-bg/55 text-xs uppercase tracking-[0.14em] text-secondary">
                Loading video...
              </div>
            )}
            <video
              src={project.outputUrl}
              poster={project.image}
              controls
              autoPlay
              playsInline
              preload="auto"
              onCanPlay={() => setVideoReady(true)}
              onPlaying={() => setVideoReady(true)}
              onWaiting={() => setVideoReady(false)}
              className="w-full h-full object-contain"
            />
          </div>
        ) : (
          <div
            className={
              vertical
                ? "aspect-[9/16] h-[min(74vh,680px)] max-w-full mx-auto border border-divider rounded-[2px] overflow-hidden bg-bg"
                : "w-full aspect-video border border-divider rounded-[2px] overflow-hidden bg-bg"
            }
          >
            <iframe
              src={toEmbedUrl(project.videoUrl)}
              title={project.title}
              className="w-full h-full"
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}

        <div className="mt-4 flex items-baseline justify-between gap-4 border-b border-divider pb-4">
          <div>
            <p className="text-base font-semibold text-primary">
              {project.title}
              {showingShot?.caption ? (
                <span className="text-secondary font-normal">
                  {" "}
                  — {showingShot.caption}
                </span>
              ) : null}
            </p>
            <p className="text-[11px] uppercase tracking-[0.12em] text-secondary mt-1">
              {project.tags.join(" · ")}
            </p>
          </div>
          <span className="text-xs text-secondary">{project.year}</span>
        </div>

        {project.notes && (
          <p className="mt-4 text-sm text-secondary leading-relaxed">
            {project.notes}
          </p>
        )}

        {processShots.length > 0 && (
          <div className="mt-5">
            <p className="text-[11px] uppercase tracking-[0.12em] text-secondary mb-2.5">
              Video &amp; Process Screenshots
            </p>
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setActiveShotIndex(null)}
                className={`flex-shrink-0 text-left cursor-pointer rounded-[2px] border transition-colors ${
                  activeShotIndex === null
                    ? "border-primary"
                    : "border-divider hover:border-secondary/60"
                }`}
              >
                <div className="w-24 h-16 overflow-hidden bg-tile relative">
                  <img
                    src={project.image}
                    alt="Video cut"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="block text-[10px] uppercase tracking-[0.08em] text-secondary px-1.5 py-1 truncate w-24">
                  Video cut
                </span>
              </button>

              {processShots.map((shot, sIdx) => (
                <button
                  key={shot.id}
                  type="button"
                  onClick={() => setActiveShotIndex(sIdx)}
                  className={`flex-shrink-0 text-left cursor-pointer rounded-[2px] border transition-colors ${
                    activeShotIndex === sIdx
                      ? "border-primary"
                      : "border-divider hover:border-secondary/60"
                  }`}
                >
                  <div className="w-24 h-16 overflow-hidden bg-tile">
                    <img
                      src={shot.url}
                      alt={shot.caption || `Process ${sIdx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="block text-[10px] uppercase tracking-[0.08em] text-secondary px-1.5 py-1 truncate w-24">
                    {shot.caption || `Process ${sIdx + 1}`}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── WorkSection ───────────────────────────────────────────────────── */
export default function WorkSection({
  graphicItems = graphicProjects,
  videoItems = videoProjects,
}: {
  graphicItems?: Project[];
  videoItems?: Project[];
  blenderItems?: Project[];
}) {
  const ref = useReveal<HTMLElement>();

  // Lightbox / 3D viewer state
  const [lightboxProjects, setLightboxProjects] = useState<Project[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Video modal state
  const [activeVideo, setActiveVideo] = useState<Project | null>(null);

  // Show-all toggles & category filter
  const [showAllPosters, setShowAllPosters] = useState(false);
  const [videoCategory, setVideoCategory] = useState<string>("All");
  const [showAllWide, setShowAllWide] = useState(false);
  const [showAllVertical, setShowAllVertical] = useState(false);

  // Idle-warm the first 3 hosted MP4 headers (256 KB range) for instant playback
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const hosted = videoItems
        .map((v) => v.outputUrl)
        .filter((u): u is string => Boolean(u))
        .slice(0, 3);
      hosted.forEach((url) => {
        if (!prefetchedVideos.has(url)) {
          prefetchedVideos.add(url);
          fetch(url, {
            headers: { Range: "bytes=0-262143" },
            mode: "cors",
            credentials: "omit",
          }).catch(() => {});
        }
      });
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [videoItems]);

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
        <div id="work-graphic" className="mb-24 scroll-mt-24">
          <SubSectionHeader
            num="01"
            title="Graphic design"
            desc="Logos, posters, thumbnails and social media designs."
          />
          {(() => {
            const posters = graphicItems.filter((p) => !isLandscapeGraphic(p));
            const visiblePosters = showAllPosters
              ? posters
              : posters.slice(0, 4);
            const thumbnails = graphicItems.filter((p) =>
              isLandscapeGraphic(p)
            );
            return (
              <div className="space-y-12">
                {posters.length > 0 && (
                  <div>
                    {thumbnails.length > 0 && (
                      <p className="text-[11px] uppercase tracking-[0.14em] text-secondary mb-5">
                        Posters &amp; Print (4:5)
                      </p>
                    )}
                    <div className="reveal grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                      {visiblePosters.map((project) => {
                        const idx = graphicItems.findIndex(
                          (g) => g.id === project.id
                        );
                        return (
                          <ProjectTile
                            key={project.id}
                            project={project}
                            aspectClass="aspect-[4/5]"
                            onClick={() => openLightbox(graphicItems, idx)}
                          />
                        );
                      })}
                    </div>
                    {posters.length > 4 && (
                      <div className="mt-6">
                        <button
                          type="button"
                          onClick={() => setShowAllPosters((v) => !v)}
                          className="border border-secondary/45 hover:border-primary text-primary px-5 py-2 rounded-[2px] text-xs font-medium transition-colors cursor-pointer"
                        >
                          {showAllPosters
                            ? "Show less"
                            : `Show all (${posters.length})`}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {thumbnails.length > 0 && (
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-secondary mb-5">
                      Thumbnails &amp; Banners (16:9)
                    </p>
                    <div className="reveal grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                      {thumbnails.map((project) => {
                        const idx = graphicItems.findIndex(
                          (g) => g.id === project.id
                        );
                        return (
                          <ProjectTile
                            key={project.id}
                            project={project}
                            aspectClass="aspect-video"
                            onClick={() => openLightbox(graphicItems, idx)}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </div>

        {/* 02 Video editing */}
        <div id="work-video" className="scroll-mt-24">
          <SubSectionHeader
            num="02"
            title="Video editing"
            desc="YouTube, short-form and commercial cuts. Click a tile to play."
          />
          {(() => {
            const categories = [
              "All",
              "Commercial",
              "Motion Graphics",
              "Cinematic",
              "Reels & Shorts",
            ];

            const matchesCategory = (p: Project): boolean => {
              if (videoCategory === "All") return true;
              const joined = p.tags.join(" ").toLowerCase();
              if (videoCategory === "Commercial") {
                return (
                  joined.includes("commercial") ||
                  joined.includes("ad") ||
                  joined.includes("review")
                );
              }
              if (videoCategory === "Motion Graphics") {
                return (
                  joined.includes("motion") ||
                  joined.includes("parallax") ||
                  joined.includes("after effects") ||
                  joined.includes("typography")
                );
              }
              if (videoCategory === "Cinematic") {
                return (
                  joined.includes("cinematic") ||
                  joined.includes("color") ||
                  joined.includes("documentary")
                );
              }
              if (videoCategory === "Reels & Shorts") {
                return isVerticalVideo(p);
              }
              return true;
            };

            const filteredVideos = videoItems.filter(matchesCategory);
            const widescreen = filteredVideos.filter(
              (p) => !isVerticalVideo(p)
            );
            const vertical = filteredVideos.filter((p) => isVerticalVideo(p));
            const visibleWide = showAllWide
              ? widescreen
              : widescreen.slice(0, 3);
            const visibleVertical = showAllVertical
              ? vertical
              : vertical.slice(0, 4);

            return (
              <div className="space-y-12">
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => {
                    const active = videoCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setVideoCategory(cat);
                          setShowAllWide(false);
                          setShowAllVertical(false);
                        }}
                        className={`px-3.5 py-1.5 rounded-[2px] text-xs font-medium border transition-colors cursor-pointer ${
                          active
                            ? "bg-accent border-accent text-primary"
                            : "border-divider text-secondary hover:border-secondary/60 hover:text-primary"
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>

                {widescreen.length > 0 && (
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-secondary mb-5">
                      Widescreen (16:9)
                    </p>
                    <div className="reveal grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                      {visibleWide.map((project) => (
                        <ProjectTile
                          key={project.id}
                          project={project}
                          aspectClass="aspect-video"
                          onPrefetch={() => prefetchVideo(project.outputUrl)}
                          onClick={() =>
                            (project.outputUrl || project.videoUrl) &&
                            setActiveVideo(project)
                          }
                          showPlay
                        />
                      ))}
                    </div>
                    {widescreen.length > 3 && (
                      <div className="mt-6">
                        <button
                          type="button"
                          onClick={() => setShowAllWide((v) => !v)}
                          className="border border-secondary/45 hover:border-primary text-primary px-5 py-2 rounded-[2px] text-xs font-medium transition-colors cursor-pointer"
                        >
                          {showAllWide
                            ? "Show less"
                            : `Show all (${widescreen.length})`}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {vertical.length > 0 && (
                  <div>
                    {widescreen.length > 0 && (
                      <p className="text-[11px] uppercase tracking-[0.14em] text-secondary mb-5">
                        Reels &amp; Shorts (9:16)
                      </p>
                    )}
                    <div className="reveal grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
                      {visibleVertical.map((project) => (
                        <ProjectTile
                          key={project.id}
                          project={project}
                          aspectClass="aspect-[9/16]"
                          onPrefetch={() => prefetchVideo(project.outputUrl)}
                          onClick={() =>
                            (project.outputUrl || project.videoUrl) &&
                            setActiveVideo(project)
                          }
                          showPlay
                        />
                      ))}
                    </div>
                    {vertical.length > 4 && (
                      <div className="mt-6">
                        <button
                          type="button"
                          onClick={() => setShowAllVertical((v) => !v)}
                          className="border border-secondary/45 hover:border-primary text-primary px-5 py-2 rounded-[2px] text-xs font-medium transition-colors cursor-pointer"
                        >
                          {showAllVertical
                            ? "Show less"
                            : `Show all (${vertical.length})`}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      </section>

      {/* Lightbox / Image & Video & .blend Viewer */}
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
      {activeVideo && (activeVideo.outputUrl || activeVideo.videoUrl) && (
        <VideoModal
          project={activeVideo}
          onClose={() => setActiveVideo(null)}
        />
      )}
    </>
  );
}
