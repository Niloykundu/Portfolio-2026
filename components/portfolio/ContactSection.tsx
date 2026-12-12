"use client";
import { useState, FormEvent } from "react";
import { Check } from "lucide-react";
import { siteInfo } from "@/lib/portfolio-data";
import { useReveal } from "@/components/portfolio/useReveal";

type FormState = { name: string; email: string; message: string };
type FormErrors = Partial<FormState>;

function validate(values: FormState): FormErrors {
  const errors: FormErrors = {};
  if (!values.name.trim()) errors.name = "Please enter your name.";
  if (!values.email.trim()) errors.email = "Please enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (!values.message.trim()) errors.message = "Please enter a message.";
  return errors;
}

const INPUT_BASE =
  "w-full bg-transparent border rounded-[2px] px-4 py-3 text-sm text-primary placeholder:text-secondary/50 focus:outline-none focus:border-primary transition-colors duration-200";

export default function ContactSection({
  headline = "Let's make something together.",
  subtitle = "Open for freelance projects and collaborations.",
  email = siteInfo.email,
}: {
  headline?: string;
  subtitle?: string;
  email?: string;
}) {
  const ref = useReveal<HTMLElement>();

  const [values, setValues] = useState<FormState>({
    name: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [sending, setSending] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((er) => ({ ...er, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const errs = validate(values);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to send message.");
      }

      setEmailSent(Boolean(data.emailSent));
      setSubmitted(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSending(false);
    }
  };

  const handleReset = () => {
    setValues({ name: "", email: "", message: "" });
    setErrors({});
    setSubmitError(null);
    setSubmitted(false);
  };

  return (
    <section
      id="contact"
      ref={ref}
      className="border-t border-divider scroll-mt-16"
    >
      <div className="max-w-[1200px] mx-auto px-8 py-28 grid grid-cols-1 md:grid-cols-2 gap-14 md:gap-24">
        {/* Left */}
        <div>
          <p className="reveal text-[13px] uppercase tracking-[0.14em] text-secondary mb-3">
            Contact
          </p>
          <h2
            className="reveal delay-100 font-heading font-bold text-primary tracking-[-0.025em] leading-[1.05] mb-6 whitespace-pre-line"
            style={{ fontSize: "clamp(2rem, 3.8vw, 3.25rem)" }}
          >
            {headline}
          </h2>
          <p className="reveal delay-200 text-secondary text-base mb-8">
            {subtitle}
          </p>
          <a
            href={`mailto:${email}`}
            className="reveal delay-300 inline-block text-primary text-lg font-medium border-b-2 border-accent pb-1 hover:border-primary transition-colors duration-200"
          >
            {email}
          </a>

          <div className="reveal delay-300 mt-6 space-y-1.5 text-sm text-secondary">
            <p>
              Phone:{" "}
              <a
                href={`tel:${siteInfo.phone.replace(/\s+/g, "")}`}
                className="text-primary hover:underline"
              >
                {siteInfo.phone}
              </a>
            </p>
            <p>Location: {siteInfo.location}</p>
          </div>
        </div>

        {/* Right: form */}
        <div className="reveal delay-200">
          {submitted ? (
            <div className="border border-divider rounded-[2px] p-8 flex flex-col items-start justify-center min-h-[300px]">
              <div className="w-9 h-9 rounded-[2px] bg-accent flex items-center justify-center mb-5">
                <Check size={18} className="text-primary" aria-hidden="true" />
              </div>
              <p className="font-heading font-bold text-primary text-2xl tracking-[-0.025em] mb-2">
                Thank you for reaching out.
              </p>
              <p className="text-secondary text-sm leading-relaxed mb-6">
                We&apos;ve received your message
                {emailSent
                  ? " and sent a confirmation to your email"
                  : ""}
                . I will connect with you shortly.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="border border-secondary/45 text-primary px-4 py-2 rounded-[2px] text-xs font-medium hover:border-primary transition-colors cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col gap-5"
            >
              {/* Name */}
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2"
                >
                  Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={values.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  aria-invalid={Boolean(errors.name)}
                  className={`${INPUT_BASE} ${
                    errors.name ? "border-primary" : "border-secondary/40"
                  }`}
                />
                {errors.name && (
                  <p
                    role="alert"
                    className="text-xs text-primary border-l-2 border-accent pl-2.5 mt-2"
                  >
                    {errors.name}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2"
                >
                  Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={values.email}
                  onChange={handleChange}
                  placeholder="your@email.com"
                  aria-invalid={Boolean(errors.email)}
                  className={`${INPUT_BASE} ${
                    errors.email ? "border-primary" : "border-secondary/40"
                  }`}
                />
                {errors.email && (
                  <p
                    role="alert"
                    className="text-xs text-primary border-l-2 border-accent pl-2.5 mt-2"
                  >
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Message */}
              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-[13px] uppercase tracking-[0.14em] text-secondary mb-2"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  value={values.message}
                  onChange={handleChange}
                  placeholder="Tell me about your project..."
                  aria-invalid={Boolean(errors.message)}
                  className={`${INPUT_BASE} resize-none ${
                    errors.message ? "border-primary" : "border-secondary/40"
                  }`}
                />
                {errors.message && (
                  <p
                    role="alert"
                    className="text-xs text-primary border-l-2 border-accent pl-2.5 mt-2"
                  >
                    {errors.message}
                  </p>
                )}
              </div>

              {submitError && (
                <p
                  role="alert"
                  className="text-xs text-primary border-l-2 border-accent pl-2.5"
                >
                  {submitError}
                </p>
              )}

              <button
                type="submit"
                disabled={sending}
                className="mt-1 self-start bg-accent text-primary px-6 py-3 rounded-[2px] text-sm font-medium hover:opacity-90 transition-opacity duration-200 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {sending ? "Sending..." : "Send message"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
