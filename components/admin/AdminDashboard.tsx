"use client";
import { useState, useEffect, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Upload,
  Trash2,
  Pencil,
  Plus,
  X,
  Check,
  Film,
  Box,
  Image as ImageIcon,
  FileArchive,
  AlertCircle,
  LogOut,
} from "lucide-react";
import HeroEditor from "@/components/admin/HeroEditor";
import AboutEditor from "@/components/admin/AboutEditor";
import ExperienceEditor from "@/components/admin/ExperienceEditor";
import ContactManager from "@/components/admin/ContactManager";
import SocialsEditor from "@/components/admin/SocialsEditor";

type Section = "GRAPHIC" | "VIDEO" | "BLENDER";

type ProcessShotDraft = {
  id: string;
  file: File;
  previewUrl: string;
  caption: string;
};

type ExistingProcessShot = {
  id: string;
  url: string;
  key?: string | null;
  caption: string;
};

type StatusInfo = {
  dbConfigured: boolean;
  storageConfigured: boolean;
  dbConnected: boolean;
  itemCount: number;
  dbError: string | null;
};

type SavedItem = {
  id: string;
  section: Section;
  title: string;
  year: number;
  tags: string[];
  notes: string | null;
  thumbnailUrl: string;
  thumbnailKey: string | null;
  outputUrl: string | null;
  outputKey: string | null;
  outputMimeType: string | null;
  externalVideoUrl: string | null;
  blendFileUrl: string | null;
  blendFileKey: string | null;
  blendFileName: string | null;
  blendFileSize: number | null;
  processShots: Array<{
    id: string;
    url: string;
    key?: string | null;
    caption: string | null;
  }>;
  createdAt: string;
};

type UploadedAsset = {
  url: string;
  key: string;
  contentType: string;
  size: number;
  filename: string;
};

async function uploadFileToNeon(
  file: File,
  folder: string,
  onProgress?: (pct: number) => void
): Promise<UploadedAsset> {
  const contentType = file.type || "application/octet-stream";

  const presignRes = await fetch("/api/portfolio/presign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      filename: file.name,
      contentType,
      folder,
    }),
  });

  if (!presignRes.ok) {
    const err = await presignRes.json().catch(() => ({}));
    throw new Error(err.error || "Could not prepare upload URL.");
  }

  const { uploadUrl, key, publicUrl } = (await presignRes.json()) as {
    uploadUrl: string;
    key: string;
    publicUrl: string;
  };

  try {
    await new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", uploadUrl, true);
      xhr.setRequestHeader("Content-Type", contentType);
      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable && onProgress) {
          onProgress(Math.round((ev.loaded / ev.total) * 100));
        }
      };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve();
        } else {
          reject(new Error(`Storage returned status ${xhr.status}`));
        }
      };
      xhr.onerror = () => reject(new Error("CORS_OR_NETWORK"));
      xhr.send(file);
    });

    return {
      url: publicUrl,
      key,
      contentType,
      size: file.size,
      filename: file.name,
    };
  } catch (err) {
    if (file.size <= 4 * 1024 * 1024) {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);

      const fallbackRes = await fetch("/api/portfolio/upload", {
        method: "POST",
        body: fd,
      });

      if (fallbackRes.ok) {
        const data = (await fallbackRes.json()) as {
          publicUrl: string;
          key: string;
          contentType: string;
          size: number;
          filename: string;
        };
        onProgress?.(100);
        return {
          url: data.publicUrl,
          key: data.key,
          contentType: data.contentType,
          size: data.size,
          filename: data.filename,
        };
      }
    }

    if (err instanceof Error && err.message === "CORS_OR_NETWORK") {
      throw new Error(
        `Direct upload of "${file.name}" was blocked by S3 CORS or network. Configure CORS on your Neon Object Storage bucket for PUT from ${window.location.origin}.`
      );
    }
    throw err;
  }
}

function formatMB(bytes?: number | null): string {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isVerticalVideoItem(item: {
  section: Section;
  tags: string[];
  externalVideoUrl?: string | null;
}): boolean {
  if (item.section !== "VIDEO") return false;
  if (item.externalVideoUrl && /\/shorts\//i.test(item.externalVideoUrl)) {
    return true;
  }
  return item.tags.some((t) => {
    const l = t.toLowerCase();
    return (
      l.includes("reel") ||
      l.includes("short") ||
      l.includes("9:16") ||
      l.includes("vertical")
    );
  });
}

const SECTION_META: Record<
  Section,
  { num: string; label: string; desc: string }
> = {
  GRAPHIC: {
    num: "01",
    label: "Graphic design",
    desc: "Upload final artwork and optional process screenshots.",
  },
  VIDEO: {
    num: "02",
    label: "Video editing",
    desc: "Upload a video file (MP4/WebM/MOV), thumbnail cover, and timeline/process shots.",
  },
  BLENDER: {
    num: "03",
    label: "Blender projects",
    desc: "Upload the rendered output (image or video), .blend source file, and process screenshots.",
  },
};

const INPUT_CLASS =
  "w-full bg-transparent border border-secondary/40 rounded-[2px] px-4 py-2.5 text-sm text-primary placeholder:text-secondary/50 focus:outline-none focus:border-primary transition-colors";

export default function AdminDashboard({ adminId }: { adminId?: string }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    "projects" | "hero" | "about" | "experience" | "contact" | "socials"
  >("projects");

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  };
  const [status, setStatus] = useState<StatusInfo | null>(null);
  const [items, setItems] = useState<SavedItem[]>([]);
  const [loadingList, setLoadingList] = useState(true);

  // Edit mode state
  const [editingItem, setEditingItem] = useState<SavedItem | null>(null);
  const [clearBlendOnEdit, setClearBlendOnEdit] = useState(false);

  // Form state
  const [section, setSection] = useState<Section>("BLENDER");
  const [videoFormat, setVideoFormat] = useState<"16:9" | "9:16">("16:9");
  const [listFilter, setListFilter] = useState<"ALL" | Section>("ALL");
  const [showAllList, setShowAllList] = useState(false);
  const [title, setTitle] = useState("");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [tagsText, setTagsText] = useState("");
  const [notes, setNotes] = useState("");
  const [externalVideoUrl, setExternalVideoUrl] = useState("");

  const [outputFile, setOutputFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [blendFile, setBlendFile] = useState<File | null>(null);
  const [existingShots, setExistingShots] = useState<ExistingProcessShot[]>([]);
  const [processDrafts, setProcessDrafts] = useState<ProcessShotDraft[]>([]);

  const [uploading, setUploading] = useState(false);
  const [uploadStage, setUploadStage] = useState("");
  const [progress, setProgress] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const loadData = async () => {
    setLoadingList(true);
    try {
      const [statusRes, itemsRes] = await Promise.all([
        fetch("/api/portfolio/status"),
        fetch("/api/portfolio?all=true"),
      ]);
      if (statusRes.ok) {
        setStatus(await statusRes.json());
      }
      if (itemsRes.ok) {
        const data = await itemsRes.json();
        setItems(data.items ?? []);
      }
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddProcessShots = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const next: ProcessShotDraft[] = Array.from(files).map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      previewUrl: URL.createObjectURL(file),
      caption: "",
    }));
    setProcessDrafts((prev) => [...prev, ...next]);
  };

  const handleRemoveProcessShot = (id: string) => {
    setProcessDrafts((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const handleUpdateCaption = (id: string, caption: string) => {
    setProcessDrafts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, caption } : p))
    );
  };

  const handleUpdateExistingCaption = (id: string, caption: string) => {
    setExistingShots((prev) =>
      prev.map((s) => (s.id === id ? { ...s, caption } : s))
    );
  };

  const handleRemoveExistingShot = (id: string) => {
    setExistingShots((prev) => prev.filter((s) => s.id !== id));
  };

  const resetForm = () => {
    setEditingItem(null);
    setClearBlendOnEdit(false);
    setVideoFormat("16:9");
    setTitle("");
    setYear(String(new Date().getFullYear()));
    setTagsText("");
    setNotes("");
    setExternalVideoUrl("");
    setOutputFile(null);
    setThumbnailFile(null);
    setBlendFile(null);
    setExistingShots([]);
    processDrafts.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    setProcessDrafts([]);
  };

  const startEditing = (item: SavedItem) => {
    setFormError(null);
    setFormSuccess(null);
    setEditingItem(item);
    setClearBlendOnEdit(false);
    setSection(item.section);
    setVideoFormat(isVerticalVideoItem(item) ? "9:16" : "16:9");
    setTitle(item.title);
    setYear(String(item.year));
    setTagsText(item.tags.join(", "));
    setNotes(item.notes ?? "");
    setExternalVideoUrl(item.externalVideoUrl ?? "");
    setOutputFile(null);
    setThumbnailFile(null);
    setBlendFile(null);
    setExistingShots(
      item.processShots.map((s) => ({
        id: s.id,
        url: s.url,
        key: s.key ?? null,
        caption: s.caption ?? "",
      }))
    );
    processDrafts.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    setProcessDrafts([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!title.trim()) {
      setFormError("Please enter a project name.");
      return;
    }

    const isEdit = Boolean(editingItem);

    if (!isEdit) {
      if (section === "GRAPHIC" && !outputFile && !thumbnailFile) {
        setFormError("Please select an artwork image to upload.");
        return;
      }

      if (section === "VIDEO") {
        if (!outputFile && !externalVideoUrl.trim()) {
          setFormError(
            "Please upload a video file or provide an embed video URL."
          );
          return;
        }
        if (!thumbnailFile) {
          setFormError("Please upload a thumbnail image for the video tile.");
          return;
        }
      }

      if (section === "BLENDER") {
        if (!outputFile) {
          setFormError(
            "Please upload the Blender rendered output (image or video)."
          );
          return;
        }
        if (outputFile.type.startsWith("video/") && !thumbnailFile) {
          setFormError(
            "Since your Blender output is a video, please also upload a thumbnail image."
          );
          return;
        }
      }
    }

    setUploading(true);
    setProgress(0);

    try {
      let uploadedOutput: UploadedAsset | null = null;
      let uploadedThumb: UploadedAsset | null = null;
      let uploadedBlend: UploadedAsset | null = null;
      const uploadedShots: Array<{ url: string; key: string; caption: string }> =
        [];

      const folder = section.toLowerCase();

      if (outputFile) {
        setUploadStage(`Uploading output (${outputFile.name})...`);
        uploadedOutput = await uploadFileToNeon(outputFile, folder, setProgress);
      }

      if (thumbnailFile) {
        setUploadStage(`Uploading thumbnail (${thumbnailFile.name})...`);
        setProgress(0);
        uploadedThumb = await uploadFileToNeon(
          thumbnailFile,
          "thumbnails",
          setProgress
        );
      }

      if (section === "BLENDER" && blendFile) {
        setUploadStage(`Uploading .blend file (${blendFile.name})...`);
        setProgress(0);
        uploadedBlend = await uploadFileToNeon(blendFile, "blend", setProgress);
      }

      for (let i = 0; i < processDrafts.length; i++) {
        const draft = processDrafts[i];
        setUploadStage(
          `Uploading process screenshot ${i + 1}/${processDrafts.length}...`
        );
        setProgress(0);
        const res = await uploadFileToNeon(draft.file, "process", setProgress);
        uploadedShots.push({
          url: res.url,
          key: res.key,
          caption: draft.caption,
        });
      }

      setUploadStage(
        isEdit
          ? "Updating project in Neon Postgres..."
          : "Saving project to Neon Postgres..."
      );
      setProgress(100);

      let tags = tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      if (section === "VIDEO") {
        if (videoFormat === "9:16") {
          const hasVerticalTag = tags.some((t) => {
            const l = t.toLowerCase();
            return (
              l.includes("reel") ||
              l.includes("short") ||
              l.includes("9:16") ||
              l.includes("vertical")
            );
          });
          if (!hasVerticalTag) tags = [...tags, "Shorts"];
        } else {
          tags = tags.filter((t) => {
            const l = t.toLowerCase();
            return (
              !l.includes("reel") &&
              !l.includes("short") &&
              !l.includes("9:16") &&
              !l.includes("vertical")
            );
          });
        }
      }

      if (isEdit && editingItem) {
        const nextThumbnailUrl =
          uploadedThumb?.url ||
          (uploadedOutput && !uploadedOutput.contentType.startsWith("video/")
            ? uploadedOutput.url
            : editingItem.thumbnailUrl);
        const nextThumbnailKey =
          uploadedThumb?.key ||
          (uploadedOutput && !uploadedOutput.contentType.startsWith("video/")
            ? uploadedOutput.key
            : editingItem.thumbnailKey);

        const combinedShots = [
          ...existingShots.map((s) => ({
            url: s.url,
            key: s.key ?? null,
            caption: s.caption,
          })),
          ...uploadedShots,
        ];

        const patchBody: Record<string, unknown> = {
          section,
          title: title.trim(),
          year: Number(year) || new Date().getFullYear(),
          tags,
          notes: notes.trim() || null,
          thumbnailUrl: nextThumbnailUrl,
          thumbnailKey: nextThumbnailKey,
          externalVideoUrl: externalVideoUrl.trim() || null,
          processShots: combinedShots,
        };

        if (uploadedOutput) {
          patchBody.outputUrl = uploadedOutput.url;
          patchBody.outputKey = uploadedOutput.key;
          patchBody.outputMimeType = uploadedOutput.contentType;
        }

        if (uploadedBlend) {
          patchBody.blendFileUrl = uploadedBlend.url;
          patchBody.blendFileKey = uploadedBlend.key;
          patchBody.blendFileName = uploadedBlend.filename;
          patchBody.blendFileSize = uploadedBlend.size;
        } else if (clearBlendOnEdit || section !== "BLENDER") {
          patchBody.blendFileUrl = null;
          patchBody.blendFileKey = null;
          patchBody.blendFileName = null;
          patchBody.blendFileSize = null;
        }

        const saveRes = await fetch(`/api/portfolio/${editingItem.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patchBody),
        });

        if (!saveRes.ok) {
          const err = await saveRes.json().catch(() => ({}));
          throw new Error(err.error || "Failed to update project.");
        }

        setFormSuccess(`"${title.trim()}" updated.`);
        resetForm();
        await loadData();
      } else {
        const finalThumbnailUrl =
          uploadedThumb?.url ||
          (uploadedOutput && !uploadedOutput.contentType.startsWith("video/")
            ? uploadedOutput.url
            : "");
        const finalThumbnailKey =
          uploadedThumb?.key ||
          (uploadedOutput && !uploadedOutput.contentType.startsWith("video/")
            ? uploadedOutput.key
            : undefined);

        const saveRes = await fetch("/api/portfolio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            section,
            title: title.trim(),
            year: Number(year) || new Date().getFullYear(),
            tags,
            notes: notes.trim() || undefined,
            thumbnailUrl: finalThumbnailUrl,
            thumbnailKey: finalThumbnailKey,
            outputUrl: uploadedOutput?.url,
            outputKey: uploadedOutput?.key,
            outputMimeType: uploadedOutput?.contentType,
            externalVideoUrl: externalVideoUrl.trim() || undefined,
            blendFileUrl: uploadedBlend?.url,
            blendFileKey: uploadedBlend?.key,
            blendFileName: uploadedBlend?.filename,
            blendFileSize: uploadedBlend?.size,
            processShots: uploadedShots,
          }),
        });

        if (!saveRes.ok) {
          const err = await saveRes.json().catch(() => ({}));
          throw new Error(err.error || "Failed to save project.");
        }

        setFormSuccess(`"${title.trim()}" uploaded and published.`);
        resetForm();
        await loadData();
      }
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Upload failed. Please try again."
      );
    } finally {
      setUploading(false);
      setUploadStage("");
      setProgress(0);
    }
  };

  const handleDelete = async (id: string, itemTitle: string) => {
    if (!confirm(`Delete "${itemTitle}" and its uploaded files?`)) return;
    const res = await fetch(`/api/portfolio/${id}`, { method: "DELETE" });
    if (res.ok) {
      if (editingItem?.id === id) {
        resetForm();
      }
      setItems((prev) => prev.filter((i) => i.id !== id));
    }
  };

  const needsSetup =
    status &&
    (!status.dbConfigured || !status.storageConfigured || !status.dbConnected);

  return (
    <div className="min-h-screen bg-bg text-primary">
      {/* Top bar */}
      <header className="border-b border-divider">
        <div className="max-w-[1200px] mx-auto px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm text-secondary hover:text-primary transition-colors"
            >
              <ArrowLeft size={15} />
              Back to portfolio
            </Link>
          </div>
          <div className="flex items-center gap-4">
            {adminId && (
              <span className="hidden sm:inline text-xs text-secondary">
                Signed in as <strong className="text-primary">{adminId}</strong>
              </span>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 border border-divider hover:border-primary text-secondary hover:text-primary px-3 py-1.5 rounded-[2px] text-xs transition-colors cursor-pointer"
            >
              <LogOut size={13} />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-8 py-16">
        {/* Heading */}
        <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[13px] uppercase tracking-[0.14em] text-secondary mb-3">
              Backend · Neon Postgres + Object Storage
            </p>
            <h1
              className="font-heading font-bold text-primary tracking-[-0.025em] leading-[1.05]"
              style={{ fontSize: "clamp(2rem, 4vw, 3.25rem)" }}
            >
              {activeTab === "hero"
                ? "Edit hero section"
                : activeTab === "about"
                  ? "Edit about section"
                  : activeTab === "experience"
                    ? "Edit experience section"
                    : activeTab === "contact"
                      ? "Contact & inbox"
                      : activeTab === "socials"
                        ? "Social links & footer"
                        : editingItem
                          ? `Edit: ${editingItem.title}`
                          : "Upload projects"}
            </h1>
          </div>

          <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
            {activeTab === "projects" && editingItem && (
              <button
                type="button"
                onClick={resetForm}
                className="border border-secondary/45 text-primary px-4 py-2 rounded-[2px] text-xs font-medium hover:border-primary transition-colors cursor-pointer mr-2"
              >
                Cancel edit
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveTab("projects")}
              className={`px-4 py-2 rounded-[2px] text-xs font-medium border transition-colors cursor-pointer ${
                activeTab === "projects"
                  ? "bg-accent border-accent text-primary"
                  : "border-divider text-secondary hover:text-primary"
              }`}
            >
              Projects
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("hero")}
              className={`px-4 py-2 rounded-[2px] text-xs font-medium border transition-colors cursor-pointer ${
                activeTab === "hero"
                  ? "bg-accent border-accent text-primary"
                  : "border-divider text-secondary hover:text-primary"
              }`}
            >
              Hero Section
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("about")}
              className={`px-4 py-2 rounded-[2px] text-xs font-medium border transition-colors cursor-pointer ${
                activeTab === "about"
                  ? "bg-accent border-accent text-primary"
                  : "border-divider text-secondary hover:text-primary"
              }`}
            >
              About Section
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("experience")}
              className={`px-4 py-2 rounded-[2px] text-xs font-medium border transition-colors cursor-pointer ${
                activeTab === "experience"
                  ? "bg-accent border-accent text-primary"
                  : "border-divider text-secondary hover:text-primary"
              }`}
            >
              Experience
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("contact")}
              className={`px-4 py-2 rounded-[2px] text-xs font-medium border transition-colors cursor-pointer ${
                activeTab === "contact"
                  ? "bg-accent border-accent text-primary"
                  : "border-divider text-secondary hover:text-primary"
              }`}
            >
              Contact &amp; Inbox
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("socials")}
              className={`px-4 py-2 rounded-[2px] text-xs font-medium border transition-colors cursor-pointer ${
                activeTab === "socials"
                  ? "bg-accent border-accent text-primary"
                  : "border-divider text-secondary hover:text-primary"
              }`}
            >
              Social Links
            </button>
          </div>
        </div>

        {/* Setup status banner */}
        {needsSetup && (
          <div className="mb-12 border border-divider rounded-[2px] p-6 bg-tile/40">
            <div className="flex items-start gap-3">
              <AlertCircle
                size={18}
                className="text-primary flex-shrink-0 mt-0.5"
              />
              <div className="text-sm space-y-2">
                <p className="font-semibold text-primary">
                  Neon environment setup needed before uploading
                </p>
                <ul className="text-secondary space-y-1 list-disc list-inside">
                  <li>
                    Neon Postgres (<code>DATABASE_URL</code>):{" "}
                    {status.dbConfigured ? "Configured" : "Missing in .env.local"}
                  </li>
                  <li>
                    Database tables:{" "}
                    {status.dbConnected
                      ? "Ready"
                      : `Not ready — run "npx prisma db push"`}
                  </li>
                  <li>
                    Neon Object Storage (<code>AWS_ACCESS_KEY_ID</code>,{" "}
                    <code>AWS_SECRET_ACCESS_KEY</code>,{" "}
                    <code>AWS_ENDPOINT_URL_S3</code>):{" "}
                    {status.storageConfigured
                      ? "Configured"
                      : "Missing in .env.local"}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === "hero" ? (
          <HeroEditor uploadFile={uploadFileToNeon} />
        ) : activeTab === "about" ? (
          <AboutEditor />
        ) : activeTab === "experience" ? (
          <ExperienceEditor />
        ) : activeTab === "contact" ? (
          <ContactManager />
        ) : activeTab === "socials" ? (
          <SocialsEditor />
        ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-16 items-start">
          {/* Left: Upload / Edit Form */}
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Section selector */}
            <div>
              <p className="text-[13px] uppercase tracking-[0.14em] text-secondary mb-3">
                Section
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(["GRAPHIC", "VIDEO", "BLENDER"] as Section[]).map((sec) => {
                  const meta = SECTION_META[sec];
                  const active = section === sec;
                  return (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => {
                        setSection(sec);
                        setFormError(null);
                      }}
                      className={`text-left p-4 rounded-[2px] border transition-colors cursor-pointer ${
                        active
                          ? "bg-accent border-accent text-primary"
                          : "border-divider text-secondary hover:border-secondary/60 hover:text-primary"
                      }`}
                    >
                      <span className="block text-[11px] font-mono opacity-80 mb-1">
                        {meta.num}
                      </span>
                      <span className="block text-sm font-semibold">
                        {meta.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-secondary mt-3">
                {SECTION_META[section].desc}
              </p>
            </div>

            {section === "VIDEO" && (
              <div>
                <p className="text-[13px] uppercase tracking-[0.14em] text-secondary mb-3">
                  Video Ratio
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setVideoFormat("16:9")}
                    className={`p-3 rounded-[2px] border text-left transition-colors cursor-pointer ${
                      videoFormat === "16:9"
                        ? "bg-accent border-accent text-primary"
                        : "border-divider text-secondary hover:border-secondary/60 hover:text-primary"
                    }`}
                  >
                    <span className="block text-xs font-semibold">
                      16:9 Widescreen
                    </span>
                    <span className="block text-[11px] opacity-80 mt-0.5">
                      YouTube, commercial, cinematic
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVideoFormat("9:16")}
                    className={`p-3 rounded-[2px] border text-left transition-colors cursor-pointer ${
                      videoFormat === "9:16"
                        ? "bg-accent border-accent text-primary"
                        : "border-divider text-secondary hover:border-secondary/60 hover:text-primary"
                    }`}
                  >
                    <span className="block text-xs font-semibold">
                      9:16 Reels &amp; Shorts
                    </span>
                    <span className="block text-[11px] opacity-80 mt-0.5">
                      Vertical thumbnail &amp; player
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* Metadata row */}
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_110px] gap-4">
              <div>
                <label
                  htmlFor="proj-title"
                  className="block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2"
                >
                  Project Name
                </label>
                <input
                  id="proj-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Brutalist Courtyard"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor="proj-year"
                  className="block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2"
                >
                  Year
                </label>
                <input
                  id="proj-year"
                  type="number"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="proj-tags"
                className="block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2"
              >
                Tags (comma separated)
              </label>
              <input
                id="proj-tags"
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder={
                  section === "BLENDER"
                    ? "Blender, Cycles, Lighting"
                    : section === "VIDEO"
                      ? "Documentary, Edit, DaVinci Resolve"
                      : "Branding, Logo, Print"
                }
                className={INPUT_CLASS}
              />
            </div>

            {/* Main output file */}
            <div className="border-t border-divider pt-6 space-y-5">
              <div>
                <label className="block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2">
                  {section === "VIDEO"
                    ? "Video File (MP4, WebM, MOV)"
                    : section === "BLENDER"
                      ? "Rendered Output (Image or Video)"
                      : "Artwork Image"}
                  {editingItem && editingItem.outputUrl ? (
                    <span className="ml-2 normal-case tracking-normal text-secondary/70">
                      (Current file saved — choose to replace)
                    </span>
                  ) : null}
                </label>
                <label className="flex items-center justify-between gap-4 border border-secondary/40 hover:border-primary rounded-[2px] px-4 py-3 cursor-pointer transition-colors">
                  <span className="flex items-center gap-3 text-sm text-primary truncate">
                    {section === "VIDEO" ? (
                      <Film size={16} className="text-secondary flex-shrink-0" />
                    ) : section === "BLENDER" ? (
                      <Box size={16} className="text-secondary flex-shrink-0" />
                    ) : (
                      <ImageIcon
                        size={16}
                        className="text-secondary flex-shrink-0"
                      />
                    )}
                    <span className="truncate">
                      {outputFile
                        ? `${outputFile.name} (${formatMB(outputFile.size)})`
                        : editingItem?.outputUrl
                          ? "Keep current output (or click to replace)..."
                          : "Choose output file..."}
                    </span>
                  </span>
                  <span className="text-xs text-secondary flex-shrink-0">
                    Browse
                  </span>
                  <input
                    type="file"
                    accept={
                      section === "VIDEO"
                        ? "video/mp4,video/webm,video/quicktime,video/*"
                        : section === "BLENDER"
                          ? "image/*,video/mp4,video/webm,video/quicktime"
                          : "image/*"
                    }
                    className="sr-only"
                    onChange={(e) =>
                      setOutputFile(e.target.files?.[0] ?? null)
                    }
                  />
                </label>
              </div>

              {section === "VIDEO" && (
                <div>
                  <label
                    htmlFor="ext-video"
                    className="block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2"
                  >
                    Or YouTube / Vimeo Embed URL (optional)
                  </label>
                  <input
                    id="ext-video"
                    type="url"
                    value={externalVideoUrl}
                    onChange={(e) => setExternalVideoUrl(e.target.value)}
                    placeholder="https://www.youtube.com/embed/..."
                    className={INPUT_CLASS}
                  />
                </div>
              )}

              {/* Thumbnail */}
              <div>
                <label className="block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2">
                  Thumbnail / Cover Image{" "}
                  {editingItem
                    ? "(Optional — keep current or replace)"
                    : section === "VIDEO"
                      ? "(Required)"
                      : "(Optional — uses output image if omitted)"}
                </label>
                <label className="flex items-center justify-between gap-4 border border-secondary/40 hover:border-primary rounded-[2px] px-4 py-3 cursor-pointer transition-colors">
                  <span className="flex items-center gap-3 text-sm text-primary truncate">
                    <ImageIcon
                      size={16}
                      className="text-secondary flex-shrink-0"
                    />
                    <span className="truncate">
                      {thumbnailFile
                        ? `${thumbnailFile.name} (${formatMB(thumbnailFile.size)})`
                        : editingItem?.thumbnailUrl
                          ? "Keep current thumbnail (or click to replace)..."
                          : "Choose thumbnail image..."}
                    </span>
                  </span>
                  <span className="text-xs text-secondary flex-shrink-0">
                    Browse
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) =>
                      setThumbnailFile(e.target.files?.[0] ?? null)
                    }
                  />
                </label>
              </div>

              {/* .blend file (Blender only) */}
              {section === "BLENDER" && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-[13px] uppercase tracking-[0.14em] text-secondary">
                      Blender Source File (.blend / .zip / .glb)
                    </label>
                    {editingItem?.blendFileUrl && !clearBlendOnEdit && !blendFile && (
                      <button
                        type="button"
                        onClick={() => setClearBlendOnEdit(true)}
                        className="text-xs text-secondary hover:text-primary cursor-pointer"
                      >
                        Remove .blend
                      </button>
                    )}
                  </div>
                  <label className="flex items-center justify-between gap-4 border border-secondary/40 hover:border-primary rounded-[2px] px-4 py-3 cursor-pointer transition-colors">
                    <span className="flex items-center gap-3 text-sm text-primary truncate">
                      <FileArchive
                        size={16}
                        className="text-secondary flex-shrink-0"
                      />
                      <span className="truncate">
                        {blendFile
                          ? `${blendFile.name} (${formatMB(blendFile.size)})`
                          : editingItem?.blendFileName && !clearBlendOnEdit
                            ? `Current: ${editingItem.blendFileName} (${formatMB(editingItem.blendFileSize)})`
                            : "Choose .blend file (downloadable in viewer)..."}
                      </span>
                    </span>
                    <span className="text-xs text-secondary flex-shrink-0">
                      Browse
                    </span>
                    <input
                      type="file"
                      accept=".blend,.blend1,.zip,.glb,.gltf"
                      className="sr-only"
                      onChange={(e) => {
                        setBlendFile(e.target.files?.[0] ?? null);
                        setClearBlendOnEdit(false);
                      }}
                    />
                  </label>
                </div>
              )}
            </div>

            {/* Process screenshots */}
            <div className="border-t border-divider pt-6">
              <div className="flex items-center justify-between gap-4 mb-3">
                <label className="text-[13px] uppercase tracking-[0.14em] text-secondary">
                  Process Screenshots (Wireframes, Nodes, Timeline)
                </label>
                <label className="inline-flex items-center gap-1.5 border border-secondary/40 hover:border-primary rounded-[2px] px-3 py-1.5 text-xs text-primary cursor-pointer transition-colors">
                  <Plus size={13} />
                  Add screenshots
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={(e) => {
                      handleAddProcessShots(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>

              {(existingShots.length > 0 || processDrafts.length > 0) && (
                <div className="space-y-3 mt-4">
                  {existingShots.map((shot, idx) => (
                    <div
                      key={shot.id}
                      className="flex items-center gap-3 border border-divider rounded-[2px] p-2.5"
                    >
                      <img
                        src={shot.url}
                        alt={shot.caption || `Saved process ${idx + 1}`}
                        className="w-16 h-12 object-cover rounded-[2px] border border-divider flex-shrink-0"
                      />
                      <input
                        type="text"
                        value={shot.caption}
                        onChange={(e) =>
                          handleUpdateExistingCaption(shot.id, e.target.value)
                        }
                        placeholder="Caption (e.g. Clay render, Shader nodes, Timeline)"
                        className="flex-1 bg-transparent border border-secondary/30 rounded-[2px] px-3 py-1.5 text-xs text-primary placeholder:text-secondary/50 focus:outline-none focus:border-primary"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveExistingShot(shot.id)}
                        className="text-secondary hover:text-primary p-1.5 cursor-pointer"
                        aria-label="Remove saved screenshot"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}

                  {processDrafts.map((shot, idx) => (
                    <div
                      key={shot.id}
                      className="flex items-center gap-3 border border-divider rounded-[2px] p-2.5"
                    >
                      <img
                        src={shot.previewUrl}
                        alt={`New process ${idx + 1}`}
                        className="w-16 h-12 object-cover rounded-[2px] border border-divider flex-shrink-0"
                      />
                      <input
                        type="text"
                        value={shot.caption}
                        onChange={(e) =>
                          handleUpdateCaption(shot.id, e.target.value)
                        }
                        placeholder="Caption (e.g. Clay render, Shader nodes, Timeline)"
                        className="flex-1 bg-transparent border border-secondary/30 rounded-[2px] px-3 py-1.5 text-xs text-primary placeholder:text-secondary/50 focus:outline-none focus:border-primary"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveProcessShot(shot.id)}
                        className="text-secondary hover:text-primary p-1.5 cursor-pointer"
                        aria-label="Remove screenshot"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Process notes */}
            <div>
              <label
                htmlFor="proj-notes"
                className="block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2"
              >
                Process Notes (optional)
              </label>
              <textarea
                id="proj-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Render settings, editing pacing, lighting setup, tools used..."
                className={`${INPUT_CLASS} resize-none`}
              />
            </div>

            {/* Progress / feedback */}
            {uploading && (
              <div className="border border-divider rounded-[2px] p-4 space-y-2">
                <div className="flex items-center justify-between text-xs text-secondary">
                  <span>{uploadStage}</span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full h-1 bg-divider rounded-[2px] overflow-hidden">
                  <div
                    className="h-full bg-accent transition-all duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {formError && (
              <p
                role="alert"
                className="text-xs text-primary border-l-2 border-accent pl-3 py-1"
              >
                {formError}
              </p>
            )}

            {formSuccess && (
              <div className="flex items-center gap-2 text-xs text-primary border border-divider rounded-[2px] px-4 py-3">
                <Check size={14} />
                <span>{formSuccess}</span>
              </div>
            )}

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={uploading}
                className="inline-flex items-center gap-2 bg-accent text-primary px-6 py-3 rounded-[2px] text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
              >
                <Upload size={15} />
                {uploading
                  ? "Saving..."
                  : editingItem
                    ? "Save changes"
                    : "Publish project"}
              </button>

              {editingItem && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="border border-secondary/45 text-primary px-5 py-3 rounded-[2px] text-sm font-medium hover:border-primary transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Right: Existing Uploaded Projects */}
          <div className="border-t lg:border-t-0 lg:border-l border-divider pt-10 lg:pt-0 lg:pl-12">
            <div className="flex items-baseline justify-between border-b border-divider pb-4 mb-4">
              <h2 className="font-heading font-bold text-primary text-xl tracking-[-0.025em]">
                Uploaded projects
              </h2>
              <span className="text-xs text-secondary">
                {items.length} total
              </span>
            </div>

            {items.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-5">
                {(["ALL", "GRAPHIC", "VIDEO", "BLENDER"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => {
                      setListFilter(f);
                      setShowAllList(false);
                    }}
                    className={`px-2.5 py-1 rounded-[2px] text-[11px] uppercase tracking-[0.08em] border transition-colors cursor-pointer ${
                      listFilter === f
                        ? "bg-accent border-accent text-primary"
                        : "border-divider text-secondary hover:text-primary"
                    }`}
                  >
                    {f === "ALL" ? "All" : f}
                  </button>
                ))}
              </div>
            )}

            {loadingList ? (
              <p className="text-sm text-secondary">Loading projects...</p>
            ) : items.length === 0 ? (
              <p className="text-sm text-secondary leading-relaxed">
                No projects uploaded to the database yet. Once you publish one,
                it will replace the placeholder items in that section on your
                live portfolio.
              </p>
            ) : (
              (() => {
                const filtered =
                  listFilter === "ALL"
                    ? items
                    : items.filter((i) => i.section === listFilter);
                const visible = showAllList ? filtered : filtered.slice(0, 6);

                return (
                  <>
                    <div className="divide-y divide-divider">
                      {visible.map((item) => {
                        const isEditingThis = editingItem?.id === item.id;
                        const isVert = isVerticalVideoItem(item);
                        const thumbClass =
                          item.section === "VIDEO"
                            ? isVert
                              ? "w-10 h-16"
                              : "w-16 h-10"
                            : "w-14 h-14";

                        return (
                          <div
                            key={item.id}
                            className={`py-4 flex items-center gap-4 justify-between ${
                              isEditingThis
                                ? "bg-tile/30 -mx-3 px-3 rounded-[2px]"
                                : ""
                            }`}
                          >
                            <div className="flex items-center gap-3.5 min-w-0">
                              <img
                                src={item.thumbnailUrl}
                                alt={item.title}
                                className={`${thumbClass} object-cover rounded-[2px] border border-divider bg-tile flex-shrink-0`}
                              />
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-primary truncate">
                                  {item.title}
                                </p>
                                <p className="text-[11px] uppercase tracking-[0.1em] text-secondary mt-0.5 truncate">
                                  {item.section}
                                  {item.section === "VIDEO"
                                    ? isVert
                                      ? " · 9:16"
                                      : " · 16:9"
                                    : ""}
                                  {" · "}
                                  {item.year}
                                  {item.blendFileName
                                    ? ` · ${item.blendFileName}`
                                    : ""}
                                  {item.processShots.length > 0
                                    ? ` · ${item.processShots.length} process`
                                    : ""}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 flex-shrink-0">
                              <button
                                type="button"
                                onClick={() => startEditing(item)}
                                className="text-secondary hover:text-primary p-2 cursor-pointer"
                                aria-label={`Edit ${item.title}`}
                                title="Edit project"
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(item.id, item.title)}
                                className="text-secondary hover:text-primary p-2 cursor-pointer"
                                aria-label={`Delete ${item.title}`}
                                title="Delete project"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {filtered.length > 6 && (
                      <div className="mt-5">
                        <button
                          type="button"
                          onClick={() => setShowAllList((v) => !v)}
                          className="border border-secondary/45 hover:border-primary text-primary px-4 py-2 rounded-[2px] text-xs font-medium transition-colors cursor-pointer"
                        >
                          {showAllList
                            ? "Show less"
                            : `Show all (${filtered.length})`}
                        </button>
                      </div>
                    )}
                  </>
                );
              })()
            )}
          </div>
        </div>
        )}
      </main>
    </div>
  );
}
