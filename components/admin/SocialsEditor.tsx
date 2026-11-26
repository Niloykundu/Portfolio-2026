"use client";
import { useState, useEffect, FormEvent } from "react";
import { ArrowUpRight, Check, Plus, Save, X } from "lucide-react";

type SocialRow = {
  id: string;
  label: string;
  url: string;
};

const INPUT_CLASS =
  "w-full bg-transparent border border-secondary/40 rounded-[2px] px-4 py-2.5 text-sm text-primary placeholder:text-secondary/50 focus:outline-none focus:border-primary transition-colors";

const LABEL_CLASS =
  "block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2";

export default function SocialsEditor() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [tagline, setTagline] = useState("");
  const [links, setLinks] = useState<SocialRow[]>([]);

  useEffect(() => {
    fetch("/api/portfolio/socials")
      .then((r) => r.json())
      .then((data) => {
        if (data?.socials) {
          setTagline(data.socials.tagline || "");
          setLinks(
            (data.socials.links || []).map(
              (l: { label: string; url: string }, idx: number) => ({
                id: `${Date.now()}-${idx}`,
                label: l.label || "",
                url: l.url || "",
              })
            )
          );
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const addLink = () => {
    setLinks((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random()}`, label: "", url: "" },
    ]);
  };

  const removeLink = (id: string) => {
    setLinks((prev) => prev.filter((l) => l.id !== id));
  };

  const updateLink = (id: string, field: "label" | "url", value: string) => {
    setLinks((prev) =>
      prev.map((l) => (l.id === id ? { ...l, [field]: value } : l))
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const cleaned = links
      .map((l) => {
        let url = l.url.trim();
        if (url && !/^https?:\/\//i.test(url)) {
          url = `https://${url}`;
        }
        return { label: l.label.trim(), url };
      })
      .filter((l) => Boolean(l.label && l.url));

    setSaving(true);
    try {
      const res = await fetch("/api/portfolio/socials", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tagline: tagline.trim(),
          links: cleaned,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to save social links.");
      }

      setLinks(
        cleaned.map((l, idx) => ({
          id: `${Date.now()}-${idx}`,
          label: l.label,
          url: l.url,
        }))
      );
      setSuccess("Social links & footer updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save changes.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-secondary">Loading social links...</p>;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-16 items-start">
      {/* Left: Editor Form */}
      <form onSubmit={handleSubmit} noValidate className="space-y-8">
        <div>
          <label htmlFor="footer-tagline" className={LABEL_CLASS}>
            Footer Tagline
          </label>
          <input
            id="footer-tagline"
            type="text"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="Design, video and 3D, made with care."
            className={INPUT_CLASS}
          />
        </div>

        <div className="border-t border-divider pt-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <label className="text-[13px] uppercase tracking-[0.14em] text-secondary">
              Social Links
            </label>
            <button
              type="button"
              onClick={addLink}
              className="inline-flex items-center gap-1.5 border border-secondary/40 hover:border-primary rounded-[2px] px-3 py-1.5 text-xs text-primary cursor-pointer transition-colors"
            >
              <Plus size={13} />
              Add link
            </button>
          </div>

          <div className="space-y-3">
            {links.map((link) => (
              <div
                key={link.id}
                className="grid grid-cols-1 sm:grid-cols-[160px_1fr_auto] gap-3 items-center border border-divider sm:border-0 rounded-[2px] p-3 sm:p-0"
              >
                <input
                  type="text"
                  value={link.label}
                  onChange={(e) => updateLink(link.id, "label", e.target.value)}
                  placeholder="Platform (e.g. Instagram)"
                  className={INPUT_CLASS}
                />
                <input
                  type="text"
                  value={link.url}
                  onChange={(e) => updateLink(link.id, "url", e.target.value)}
                  placeholder="https://..."
                  className={INPUT_CLASS}
                />
                <button
                  type="button"
                  onClick={() => removeLink(link.id)}
                  className="text-secondary hover:text-primary p-2 cursor-pointer justify-self-end"
                  aria-label="Remove social link"
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>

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
          {saving ? "Saving..." : "Save social links"}
        </button>
      </form>

      {/* Right: Live Footer Preview */}
      <div className="border-t lg:border-t-0 lg:border-l border-divider pt-10 lg:pt-0 lg:pl-12">
        <div className="flex items-baseline justify-between border-b border-divider pb-4 mb-6">
          <h2 className="font-heading font-bold text-primary text-xl tracking-[-0.025em]">
            Live Preview
          </h2>
          <span className="text-xs text-secondary">{links.length} links</span>
        </div>

        <p className="text-sm text-secondary mb-6">
          {tagline || "Design, video and 3D, made with care."}
        </p>

        <div className="flex flex-wrap gap-3">
          {links
            .filter((l) => l.label.trim())
            .map((link) => (
              <span
                key={link.id}
                className="inline-flex items-center gap-1.5 border border-secondary/40 text-secondary rounded-[2px] px-4 py-2 text-xs font-medium"
              >
                {link.label}
                <ArrowUpRight size={13} aria-hidden="true" />
              </span>
            ))}
        </div>
      </div>
    </div>
  );
}
