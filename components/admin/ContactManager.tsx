"use client";
import { useState, useEffect, FormEvent } from "react";
import {
  Check,
  Mail,
  Save,
  Trash2,
  AlertCircle,
  ExternalLink,
} from "lucide-react";

type Inquiry = {
  id: string;
  name: string;
  email: string;
  message: string;
  status: string;
  createdAt: string;
};

const INPUT_CLASS =
  "w-full bg-transparent border border-secondary/40 rounded-[2px] px-4 py-2.5 text-sm text-primary placeholder:text-secondary/50 focus:outline-none focus:border-primary transition-colors";

export default function ContactManager() {
  const [loading, setLoading] = useState(true);
  const [mailerConfigured, setMailerConfigured] = useState(false);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);

  const [headline, setHeadline] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/contact").then((r) => r.json()),
      fetch("/api/portfolio/contact").then((r) => r.json()),
    ])
      .then(([inboxData, settingsData]) => {
        setInquiries(inboxData?.inquiries || []);
        setMailerConfigured(Boolean(inboxData?.mailerConfigured));
        if (settingsData?.contact) {
          setHeadline(settingsData.contact.headline || "");
          setSubtitle(settingsData.contact.subtitle || "");
          setEmail(settingsData.contact.email || "");
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!headline.trim() || !email.trim()) {
      setError("Headline and email are required.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/portfolio/contact", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          headline: headline.trim(),
          subtitle: subtitle.trim(),
          email: email.trim(),
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to save contact settings.");
      }

      setSuccess("Contact section updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save changes.");
    } finally {
      setSaving(false);
    }
  };

  const updateInquiryStatus = async (id: string, status: string) => {
    const res = await fetch("/api/portfolio/contact", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inquiryId: id, inquiryStatus: status }),
    });
    if (res.ok) {
      setInquiries((prev) =>
        prev.map((q) => (q.id === id ? { ...q, status } : q))
      );
    }
  };

  const deleteInquiry = async (id: string) => {
    if (!confirm("Delete this message?")) return;
    const res = await fetch(`/api/portfolio/contact?inquiryId=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setInquiries((prev) => prev.filter((q) => q.id !== id));
    }
  };

  if (loading) {
    return (
      <p className="text-sm text-secondary">
        Loading contact settings &amp; inbox...
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] gap-16 items-start">
      {/* Left: Contact Section Settings */}
      <div className="space-y-8">
        <div>
          <h2 className="font-heading font-bold text-primary text-xl tracking-[-0.025em] mb-1">
            Contact Section Text
          </h2>
          <p className="text-xs text-secondary">
            Messages sent on your portfolio are saved here and emailed when
            Gmail is configured.
          </p>
        </div>

        {!mailerConfigured && (
          <div className="border border-divider rounded-[2px] p-4 bg-tile/30 flex items-start gap-3">
            <AlertCircle
              size={16}
              className="text-primary flex-shrink-0 mt-0.5"
            />
            <div className="text-xs text-secondary leading-relaxed space-y-1">
              <p className="text-primary font-semibold">
                Email auto-reply not configured yet
              </p>
              <p>
                Messages are still saved to your Inbox on the right. To also
                receive email alerts and send automatic &ldquo;Thank you —
                I&apos;ll connect shortly&rdquo; emails to clients, add{" "}
                <code>GMAIL_USER</code> and <code>GMAIL_APP_PASSWORD</code> to{" "}
                <code>.env.local</code>.
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSaveSettings} className="space-y-5">
          <div>
            <label
              htmlFor="contact-headline"
              className="block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2"
            >
              Contact Headline
            </label>
            <input
              id="contact-headline"
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor="contact-subtitle"
              className="block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2"
            >
              Subtitle Line
            </label>
            <input
              id="contact-subtitle"
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor="contact-email-addr"
              className="block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2"
            >
              Your Contact Email
            </label>
            <input
              id="contact-email-addr"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={INPUT_CLASS}
            />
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
            {saving ? "Saving..." : "Save contact section"}
          </button>
        </form>
      </div>

      {/* Right: Received Messages Inbox */}
      <div className="border-t lg:border-t-0 lg:border-l border-divider pt-10 lg:pt-0 lg:pl-12">
        <div className="flex items-baseline justify-between border-b border-divider pb-4 mb-6">
          <h2 className="font-heading font-bold text-primary text-xl tracking-[-0.025em]">
            Received Messages
          </h2>
          <span className="text-xs text-secondary">
            {inquiries.length} total
          </span>
        </div>

        {inquiries.length === 0 ? (
          <div className="border border-divider rounded-[2px] p-8 text-center">
            <Mail size={20} className="text-secondary mx-auto mb-3" />
            <p className="text-sm text-secondary">
              No messages received yet. When someone submits your contact form,
              it will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {inquiries.map((inq) => (
              <div
                key={inq.id}
                className="border border-divider rounded-[2px] p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-primary">
                      {inq.name}
                    </p>
                    <a
                      href={`mailto:${inq.email}`}
                      className="inline-flex items-center gap-1 text-xs text-secondary hover:text-primary border-b border-accent pb-0.5 mt-0.5"
                    >
                      {inq.email}
                      <ExternalLink size={11} />
                    </a>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={inq.status}
                      onChange={(e) =>
                        updateInquiryStatus(inq.id, e.target.value)
                      }
                      aria-label="Message status"
                      className="bg-bg border border-divider rounded-[2px] px-2 py-1 text-[11px] uppercase tracking-[0.08em] text-secondary focus:outline-none focus:border-primary"
                    >
                      <option value="UNREAD">Unread</option>
                      <option value="READ">Read</option>
                      <option value="REPLIED">Replied</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => deleteInquiry(inq.id)}
                      className="text-secondary hover:text-primary p-1.5 cursor-pointer"
                      aria-label="Delete message"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-secondary leading-relaxed whitespace-pre-wrap">
                  {inq.message}
                </p>

                <p className="text-[11px] text-secondary/70">
                  {new Date(inq.createdAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
