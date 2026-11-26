"use client";
import { useState, useEffect, FormEvent } from "react";
import { Check, Image as ImageIcon, Save } from "lucide-react";

type HeroFormState = {
  editorName: string;
  headline: string;
  subheadline: string;
  heroImageUrl: string;
  heroImagePublicId: string | null;
  availabilityStatus: boolean;
  availabilityText: string;
  ctaPrimaryText: string;
  ctaSecondaryText: string;
};

const INPUT_CLASS =
  "w-full bg-transparent border border-secondary/40 rounded-[2px] px-4 py-2.5 text-sm text-primary placeholder:text-secondary/50 focus:outline-none focus:border-primary transition-colors";

export default function HeroEditor({
  uploadFile,
}: {
  uploadFile: (
    file: File,
    folder: string,
    onProgress?: (pct: number) => void
  ) => Promise<{ url: string; key: string }>;
}) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [form, setForm] = useState<HeroFormState>({
    editorName: "",
    headline: "",
    subheadline: "",
    heroImageUrl: "/assets/placeholder-portrait.svg",
    heroImagePublicId: null,
    availabilityStatus: true,
    availabilityText: "Available for freelance",
    ctaPrimaryText: "View work",
    ctaSecondaryText: "Contact",
  });

  const [portraitFile, setPortraitFile] = useState<File | null>(null);
  const [portraitPreview, setPortraitPreview] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/portfolio/hero")
      .then((r) => r.json())
      .then((data) => {
        if (data?.hero) {
          setForm(data.hero);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handlePortraitChange = (file: File | null) => {
    if (portraitPreview) URL.revokeObjectURL(portraitPreview);
    setPortraitFile(file);
    setPortraitPreview(file ? URL.createObjectURL(file) : null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.editorName.trim() || !form.headline.trim()) {
      setError("Name and hero headline are required.");
      return;
    }

    setSaving(true);
    setProgress(0);

    try {
      let nextImageUrl = form.heroImageUrl;
      let nextImageKey = form.heroImagePublicId;

      if (portraitFile) {
        const uploaded = await uploadFile(portraitFile, "hero", setProgress);
        nextImageUrl = uploaded.url;
        nextImageKey = uploaded.key;
      }

      const res = await fetch("/api/portfolio/hero", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          heroImageUrl: nextImageUrl,
          heroImagePublicId: nextImageKey,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to save hero section.");
      }

      const data = await res.json();
      if (data?.hero) setForm(data.hero);
      if (portraitPreview) URL.revokeObjectURL(portraitPreview);
      setPortraitFile(null);
      setPortraitPreview(null);
      setSuccess("Hero section updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save changes.");
    } finally {
      setSaving(false);
      setProgress(0);
    }
  };

  if (loading) {
    return <p className="text-sm text-secondary">Loading hero settings...</p>;
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-16 items-start"
    >
      {/* Left: Text fields */}
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="hero-name"
              className="block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2"
            >
              Your Name (Navbar &amp; Hero)
            </label>
            <input
              id="hero-name"
              type="text"
              value={form.editorName}
              onChange={(e) =>
                setForm((f) => ({ ...f, editorName: e.target.value }))
              }
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor="hero-badge"
              className="block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2"
            >
              Availability Badge Text
            </label>
            <input
              id="hero-badge"
              type="text"
              value={form.availabilityText}
              onChange={(e) =>
                setForm((f) => ({ ...f, availabilityText: e.target.value }))
              }
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-3 text-sm text-primary cursor-pointer">
          <input
            type="checkbox"
            checked={form.availabilityStatus}
            onChange={(e) =>
              setForm((f) => ({ ...f, availabilityStatus: e.target.checked }))
            }
            className="w-4 h-4 accent-[#59432D]"
          />
          Show &ldquo;Available&rdquo; badge in Hero
        </label>

        <div>
          <label
            htmlFor="hero-headline"
            className="block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2"
          >
            Hero Headline
          </label>
          <textarea
            id="hero-headline"
            rows={2}
            value={form.headline}
            onChange={(e) =>
              setForm((f) => ({ ...f, headline: e.target.value }))
            }
            className={`${INPUT_CLASS} resize-none`}
          />
        </div>

        <div>
          <label
            htmlFor="hero-bio"
            className="block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2"
          >
            Hero Intro Paragraph
          </label>
          <textarea
            id="hero-bio"
            rows={3}
            value={form.subheadline}
            onChange={(e) =>
              setForm((f) => ({ ...f, subheadline: e.target.value }))
            }
            className={`${INPUT_CLASS} resize-none`}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="hero-cta1"
              className="block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2"
            >
              Primary Button Label
            </label>
            <input
              id="hero-cta1"
              type="text"
              value={form.ctaPrimaryText}
              onChange={(e) =>
                setForm((f) => ({ ...f, ctaPrimaryText: e.target.value }))
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label
              htmlFor="hero-cta2"
              className="block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2"
            >
              Secondary Button Label
            </label>
            <input
              id="hero-cta2"
              type="text"
              value={form.ctaSecondaryText}
              onChange={(e) =>
                setForm((f) => ({ ...f, ctaSecondaryText: e.target.value }))
              }
              className={INPUT_CLASS}
            />
          </div>
        </div>

        {saving && portraitFile && (
          <div className="border border-divider rounded-[2px] p-4 space-y-2">
            <div className="flex items-center justify-between text-xs text-secondary">
              <span>Uploading portrait image...</span>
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

        {error && (
          <p
            role="alert"
            className="text-xs text-primary border-l-2 border-accent pl-3 py-1"
          >
            {error}
          </p>
        )}

        {success && (
          <div className="flex items-center gap-2 text-xs text-primary border border-divider rounded-[2px] px-4 py-3">
            <Check size={14} />
            <span>{success}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-accent text-primary px-6 py-3 rounded-[2px] text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
        >
          <Save size={15} />
          {saving ? "Saving..." : "Save hero section"}
        </button>
      </div>

      {/* Right: 4:5 Portrait Image Upload */}
      <div className="space-y-4">
        <p className="text-[13px] uppercase tracking-[0.14em] text-secondary">
          Hero Portrait Image (4:5)
        </p>

        <div className="aspect-[4/5] w-full max-w-[360px] bg-tile border border-divider rounded-[2px] overflow-hidden">
          <img
            src={portraitPreview || form.heroImageUrl}
            alt="Hero portrait preview"
            className="w-full h-full object-cover"
          />
        </div>

        <label className="inline-flex items-center gap-2 border border-secondary/45 hover:border-primary rounded-[2px] px-4 py-2.5 text-xs font-medium text-primary cursor-pointer transition-colors">
          <ImageIcon size={14} />
          {portraitFile ? portraitFile.name : "Upload new portrait image"}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => handlePortraitChange(e.target.files?.[0] ?? null)}
          />
        </label>
      </div>
    </form>
  );
}
