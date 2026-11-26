"use client";
import { useState, useEffect, FormEvent } from "react";
import { Check, Plus, Save, X } from "lucide-react";

type ToolRow = {
  id: string;
  name: string;
  use: string;
};

const INPUT_CLASS =
  "w-full bg-transparent border border-secondary/40 rounded-[2px] px-4 py-2.5 text-sm text-primary placeholder:text-secondary/50 focus:outline-none focus:border-primary transition-colors";

export default function AboutEditor() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [heading, setHeading] = useState("");
  const [bio, setBio] = useState("");
  const [tools, setTools] = useState<ToolRow[]>([]);

  useEffect(() => {
    fetch("/api/portfolio/about")
      .then((r) => r.json())
      .then((data) => {
        if (data?.about) {
          setHeading(data.about.heading || "");
          setBio(data.about.bio || "");
          setTools(
            (data.about.tools || []).map(
              (t: { name: string; use: string }, idx: number) => ({
                id: `${Date.now()}-${idx}`,
                name: t.name,
                use: t.use,
              })
            )
          );
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const addTool = () => {
    setTools((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random()}`, name: "", use: "" },
    ]);
  };

  const removeTool = (id: string) => {
    setTools((prev) => prev.filter((t) => t.id !== id));
  };

  const updateTool = (id: string, field: "name" | "use", value: string) => {
    setTools((prev) =>
      prev.map((t) => (t.id === id ? { ...t, [field]: value } : t))
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!heading.trim() || !bio.trim()) {
      setError("Heading and bio are required.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/portfolio/about", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          heading: heading.trim(),
          bio: bio.trim(),
          tools: tools
            .map((t) => ({ name: t.name.trim(), use: t.use.trim() }))
            .filter((t) => Boolean(t.name)),
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to save about section.");
      }

      setSuccess("About section updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save changes.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-secondary">Loading about settings...</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-[760px] space-y-6">
      <div>
        <label
          htmlFor="about-heading"
          className="block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2"
        >
          About Heading
        </label>
        <input
          id="about-heading"
          type="text"
          value={heading}
          onChange={(e) => setHeading(e.target.value)}
          placeholder="Clean ideas, sharp timing, good light."
          className={INPUT_CLASS}
        />
      </div>

      <div>
        <label
          htmlFor="about-bio"
          className="block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2"
        >
          About Bio Paragraph
        </label>
        <textarea
          id="about-bio"
          rows={4}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className={`${INPUT_CLASS} resize-none`}
        />
      </div>

      <div className="border-t border-divider pt-6">
        <div className="flex items-center justify-between gap-4 mb-4">
          <label className="text-[13px] uppercase tracking-[0.14em] text-secondary">
            Tools &amp; Uses
          </label>
          <button
            type="button"
            onClick={addTool}
            className="inline-flex items-center gap-1.5 border border-secondary/40 hover:border-primary rounded-[2px] px-3 py-1.5 text-xs text-primary cursor-pointer transition-colors"
          >
            <Plus size={13} />
            Add tool
          </button>
        </div>

        <div className="space-y-3">
          {tools.map((tool) => (
            <div
              key={tool.id}
              className="grid grid-cols-[1fr_1fr_auto] gap-3 items-center"
            >
              <input
                type="text"
                value={tool.name}
                onChange={(e) => updateTool(tool.id, "name", e.target.value)}
                placeholder="Tool name (e.g. Blender)"
                className={INPUT_CLASS}
              />
              <input
                type="text"
                value={tool.use}
                onChange={(e) => updateTool(tool.id, "use", e.target.value)}
                placeholder="Use (e.g. 3D and animation)"
                className={INPUT_CLASS}
              />
              <button
                type="button"
                onClick={() => removeTool(tool.id)}
                className="text-secondary hover:text-primary p-2 cursor-pointer"
                aria-label="Remove tool"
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
        {saving ? "Saving..." : "Save about section"}
      </button>
    </form>
  );
}
