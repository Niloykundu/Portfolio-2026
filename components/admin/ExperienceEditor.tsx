"use client";
import { useState, useEffect, FormEvent } from "react";
import { Check, Plus, Save, X } from "lucide-react";

type ExpRow = {
  id: string;
  years: string;
  role: string;
  company: string;
  description: string;
};

const INPUT_CLASS =
  "w-full bg-transparent border border-secondary/40 rounded-[2px] px-4 py-2.5 text-sm text-primary placeholder:text-secondary/50 focus:outline-none focus:border-primary transition-colors";

const LABEL_CLASS =
  "block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2";

export default function ExperienceEditor() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [items, setItems] = useState<ExpRow[]>([]);
  const [projectsCount, setProjectsCount] = useState("50");
  const [clientsCount, setClientsCount] = useState("30");
  const [yearsCount, setYearsCount] = useState("4");

  useEffect(() => {
    fetch("/api/portfolio/experience")
      .then((r) => r.json())
      .then((data) => {
        if (data?.experience) {
          setItems(
            (data.experience.items || []).map(
              (
                item: {
                  years: string;
                  role: string;
                  company: string;
                  description: string;
                },
                idx: number
              ) => ({
                id: `${Date.now()}-${idx}`,
                years: item.years || "",
                role: item.role || "",
                company: item.company || "",
                description: item.description || "",
              })
            )
          );
          if (data.experience.stats) {
            setProjectsCount(String(data.experience.stats.projects ?? 50));
            setClientsCount(String(data.experience.stats.clients ?? 30));
            setYearsCount(String(data.experience.stats.years ?? 4));
          }
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const addRow = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random()}`,
        years: "",
        role: "",
        company: "",
        description: "",
      },
    ]);
  };

  const removeRow = (id: string) => {
    setItems((prev) => prev.filter((r) => r.id !== id));
  };

  const updateRow = (
    id: string,
    field: "years" | "role" | "company" | "description",
    value: string
  ) => {
    setItems((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value } : r))
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    setSaving(true);
    try {
      const res = await fetch("/api/portfolio/experience", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((r) => ({
            years: r.years.trim(),
            role: r.role.trim(),
            company: r.company.trim(),
            description: r.description.trim(),
          })),
          stats: {
            projects: Number(projectsCount) || 0,
            clients: Number(clientsCount) || 0,
            years: Number(yearsCount) || 0,
          },
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to save experience section.");
      }

      setSuccess("Experience section updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save changes.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <p className="text-sm text-secondary">Loading experience settings...</p>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-16 items-start">
      {/* Left: Editor Form */}
      <form onSubmit={handleSubmit} noValidate className="space-y-8">
        <div>
          <p className={LABEL_CLASS}>Key Stats</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-3">
            <div>
              <label htmlFor="stat-projects" className={LABEL_CLASS}>
                Projects (+)
              </label>
              <input
                id="stat-projects"
                type="number"
                value={projectsCount}
                onChange={(e) => setProjectsCount(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="stat-clients" className={LABEL_CLASS}>
                Clients (+)
              </label>
              <input
                id="stat-clients"
                type="number"
                value={clientsCount}
                onChange={(e) => setClientsCount(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="stat-years" className={LABEL_CLASS}>
                Years
              </label>
              <input
                id="stat-years"
                type="number"
                value={yearsCount}
                onChange={(e) => setYearsCount(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>
        </div>

        <div className="border-t border-divider pt-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <label className="text-[13px] uppercase tracking-[0.14em] text-secondary">
              Work History &amp; Education
            </label>
            <button
              type="button"
              onClick={addRow}
              className="inline-flex items-center gap-1.5 border border-secondary/40 hover:border-primary rounded-[2px] px-3 py-1.5 text-xs text-primary cursor-pointer transition-colors"
            >
              <Plus size={13} />
              Add row
            </button>
          </div>

          <div className="space-y-4">
            {items.map((row) => (
              <div
                key={row.id}
                className="border border-divider rounded-[2px] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="grid grid-cols-1 sm:grid-cols-[150px_1fr_1fr] gap-3 flex-1">
                    <input
                      type="text"
                      value={row.years}
                      onChange={(e) =>
                        updateRow(row.id, "years", e.target.value)
                      }
                      placeholder="2024 – Present"
                      className={INPUT_CLASS}
                    />
                    <input
                      type="text"
                      value={row.role}
                      onChange={(e) =>
                        updateRow(row.id, "role", e.target.value)
                      }
                      placeholder="Role / Degree"
                      className={INPUT_CLASS}
                    />
                    <input
                      type="text"
                      value={row.company}
                      onChange={(e) =>
                        updateRow(row.id, "company", e.target.value)
                      }
                      placeholder="Company / Freelance"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeRow(row.id)}
                    className="text-secondary hover:text-primary p-2 cursor-pointer"
                    aria-label="Remove row"
                  >
                    <X size={16} />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={row.description}
                  onChange={(e) =>
                    updateRow(row.id, "description", e.target.value)
                  }
                  placeholder="Short description of what you did..."
                  className={`${INPUT_CLASS} resize-none`}
                />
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
          {saving ? "Saving..." : "Save experience section"}
        </button>
      </form>

      {/* Right: Live Preview */}
      <div className="border-t lg:border-t-0 lg:border-l border-divider pt-10 lg:pt-0 lg:pl-12">
        <div className="flex items-baseline justify-between border-b border-divider pb-4 mb-6">
          <h2 className="font-heading font-bold text-primary text-xl tracking-[-0.025em]">
            Live Preview
          </h2>
          <span className="text-xs text-secondary">{items.length} rows</span>
        </div>

        <div className="divide-y divide-divider border-b border-divider">
          {items.map((row) => (
            <div key={row.id} className="py-4 space-y-1">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-sm font-semibold text-primary">
                  {row.role || "Role title"}
                </p>
                <span className="text-xs font-mono text-secondary flex-shrink-0">
                  {row.years || "Years"}
                </span>
              </div>
              <p className="text-xs text-secondary">
                {row.company || "Company / Freelance"}
              </p>
              {row.description && (
                <p className="text-xs text-secondary/80 leading-relaxed pt-1">
                  {row.description}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4 pt-6">
          <div>
            <p className="font-heading font-bold text-primary text-2xl">
              {projectsCount || 0}+
            </p>
            <p className="text-[11px] text-secondary mt-1">Projects</p>
          </div>
          <div>
            <p className="font-heading font-bold text-primary text-2xl">
              {clientsCount || 0}+
            </p>
            <p className="text-[11px] text-secondary mt-1">Clients</p>
          </div>
          <div>
            <p className="font-heading font-bold text-primary text-2xl">
              {yearsCount || 0}
            </p>
            <p className="text-[11px] text-secondary mt-1">Years</p>
          </div>
        </div>
      </div>
    </div>
  );
}
