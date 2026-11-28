"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { isValidEmail } from "@/lib/utils/emailValidation";
import { cn } from "@/lib/utils";

const MAX_FILES = 5;
const MAX_FILE_BYTES = 20 * 1024 * 1024;
const ACCEPT =
  ".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.webp,.gif,.svg,.mp4,.mov,.webm,.zip";

type FormState = {
  fullName: string;
  email: string;
  whatsapp: string;
  projectTitle: string;
  description: string;
};

type FieldErrors = Partial<Record<keyof FormState | "files", string>>;

const initialForm: FormState = {
  fullName: "",
  email: "",
  whatsapp: "",
  projectTitle: "",
  description: "",
};

function isValidWhatsApp(value: string): boolean {
  const digits = value.replace(/[^\d+]/g, "");
  const normalized = digits.startsWith("+") ? digits.slice(1) : digits;
  return /^\d{8,15}$/.test(normalized);
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type HeroWhatsAppContactFormProps = {
  className?: string;
  heading?: string;
  description?: string;
};

export function HeroWhatsAppContactForm({
  className,
  heading = "Start your build.",
  description = "Tell us about the product you want to ship. We’ll map design, engineering, and delivery into one engagement.",
}: HeroWhatsAppContactFormProps) {
  const formId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<FormState>(initialForm);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">(
    "idle",
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    if (status !== "submitting") {
      setStatus("idle");
      setStatusMessage(null);
    }
  }

  function validate(): boolean {
    const next: FieldErrors = {};
    if (!form.fullName.trim()) next.fullName = "Full name is required.";
    const email = form.email.trim();
    if (!email) next.email = "Email address is required.";
    else if (!isValidEmail(email)) next.email = "Enter a valid email address.";
    if (!form.whatsapp.trim()) next.whatsapp = "WhatsApp number is required.";
    else if (!isValidWhatsApp(form.whatsapp.trim())) {
      next.whatsapp = "Enter a valid WhatsApp number with country code.";
    }
    if (!form.projectTitle.trim()) {
      next.projectTitle = "Project title is required.";
    }
    if (form.description.trim().length < 10) {
      next.description = "Description must be at least 10 characters.";
    }
    if (files.length > MAX_FILES) {
      next.files = `You can attach up to ${MAX_FILES} files.`;
    } else {
      const oversized = files.find((file) => file.size > MAX_FILE_BYTES);
      if (oversized) {
        next.files = `${oversized.name} is larger than 20 MB.`;
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleFiles(selected: FileList | null) {
    if (!selected) return;
    const incoming = Array.from(selected);
    const merged = [...files, ...incoming].slice(0, MAX_FILES);
    setFiles(merged);
    setErrors((prev) => {
      if (!prev.files) return prev;
      const next = { ...prev };
      delete next.files;
      return next;
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatusMessage(null);

    if (!validate()) {
      setStatus("error");
      setStatusMessage("Please fix the highlighted fields and try again.");
      return;
    }

    setStatus("submitting");

    try {
      const body = new FormData();
      body.set("fullName", form.fullName.trim());
      body.set("email", form.email.trim());
      body.set("whatsapp", form.whatsapp.trim());
      body.set("projectTitle", form.projectTitle.trim());
      body.set("description", form.description.trim());
      for (const file of files) {
        body.append("files", file);
      }

      const res = await fetch("/api/project-inquiry", {
        method: "POST",
        body,
      });

      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
        whatsappUrl?: string;
      };

      if (!res.ok || !payload.whatsappUrl) {
        setStatus("error");
        setStatusMessage(
          payload.error || "Could not send your inquiry. Please try again.",
        );
        return;
      }

      const popup = window.open(
        payload.whatsappUrl,
        "_blank",
        "noopener,noreferrer",
      );
      if (!popup) {
        window.location.href = payload.whatsappUrl;
      }

      setStatus("success");
      setStatusMessage(
        files.length > 0
          ? "Saved. WhatsApp opened with your inquiry and file links — review and tap Send."
          : "Saved. WhatsApp opened with your inquiry — review and tap Send.",
      );
      setForm(initialForm);
      setFiles([]);
    } catch {
      setStatus("error");
      setStatusMessage("Network error. Check your connection and try again.");
    }
  }

  const fieldClass =
    "w-full rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[#d4a574]/55 focus:ring-2 focus:ring-[#d4a574]/25 disabled:opacity-60";

  const labelClass = "mb-1.5 block text-left text-xs font-medium text-white/70";
  const submitting = status === "submitting";

  return (
    <div
      id="contact"
      className={cn(
        "mx-auto w-full max-w-2xl px-2 sm:px-4 pointer-events-auto",
        className,
      )}
    >
      <div className="mb-5 text-center sm:mb-6">
        <h2 className="text-silver-matte mb-2 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
          {heading}
        </h2>
        <p className="mx-auto max-w-xl text-sm font-light leading-relaxed text-white/55 sm:text-base">
          {description}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-[1.5rem] border border-white/10 bg-[#0b0f18]/85 p-4 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:p-6"
        aria-describedby={statusMessage ? `${formId}-status` : undefined}
      >
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
          <div>
            <label htmlFor={`${formId}-name`} className={labelClass}>
              Full Name <span className="text-[#d4a574]">*</span>
            </label>
            <input
              id={`${formId}-name`}
              name="fullName"
              autoComplete="name"
              value={form.fullName}
              disabled={submitting}
              onChange={(e) => updateField("fullName", e.target.value)}
              className={cn(fieldClass, errors.fullName && "border-red-400/60")}
              placeholder="Jane Founder"
              aria-invalid={Boolean(errors.fullName)}
            />
            {errors.fullName ? (
              <p className="mt-1 text-left text-xs text-red-300">{errors.fullName}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor={`${formId}-email`} className={labelClass}>
              Email Address <span className="text-[#d4a574]">*</span>
            </label>
            <input
              id={`${formId}-email`}
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              disabled={submitting}
              onChange={(e) => updateField("email", e.target.value)}
              className={cn(fieldClass, errors.email && "border-red-400/60")}
              placeholder="you@company.com"
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email ? (
              <p className="mt-1 text-left text-xs text-red-300">{errors.email}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor={`${formId}-whatsapp`} className={labelClass}>
              WhatsApp Number <span className="text-[#d4a574]">*</span>
            </label>
            <input
              id={`${formId}-whatsapp`}
              name="whatsapp"
              type="tel"
              autoComplete="tel"
              value={form.whatsapp}
              disabled={submitting}
              onChange={(e) => updateField("whatsapp", e.target.value)}
              className={cn(fieldClass, errors.whatsapp && "border-red-400/60")}
              placeholder="+44 7460 000000"
              aria-invalid={Boolean(errors.whatsapp)}
            />
            {errors.whatsapp ? (
              <p className="mt-1 text-left text-xs text-red-300">{errors.whatsapp}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor={`${formId}-title`} className={labelClass}>
              Project Title <span className="text-[#d4a574]">*</span>
            </label>
            <input
              id={`${formId}-title`}
              name="projectTitle"
              value={form.projectTitle}
              disabled={submitting}
              onChange={(e) => updateField("projectTitle", e.target.value)}
              className={cn(
                fieldClass,
                errors.projectTitle && "border-red-400/60",
              )}
              placeholder="Marketplace mobile app"
              aria-invalid={Boolean(errors.projectTitle)}
            />
            {errors.projectTitle ? (
              <p className="mt-1 text-left text-xs text-red-300">
                {errors.projectTitle}
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-3 sm:mt-4">
          <label htmlFor={`${formId}-description`} className={labelClass}>
            Description <span className="text-[#d4a574]">*</span>
          </label>
          <textarea
            id={`${formId}-description`}
            name="description"
            rows={3}
            value={form.description}
            disabled={submitting}
            onChange={(e) => updateField("description", e.target.value)}
            className={cn(
              fieldClass,
              "min-h-[84px] resize-y",
              errors.description && "border-red-400/60",
            )}
            placeholder="Goals, timeline, platforms, and anything we should know…"
            aria-invalid={Boolean(errors.description)}
          />
          {errors.description ? (
            <p className="mt-1 text-left text-xs text-red-300">
              {errors.description}
            </p>
          ) : null}
        </div>

        <div className="mt-3 sm:mt-4">
          <label htmlFor={`${formId}-files`} className={labelClass}>
            Reference documents, videos, images{" "}
            <span className="font-normal text-white/40">(optional)</span>
          </label>
          <div
            className={cn(
              "rounded-xl border border-dashed border-white/15 bg-white/[0.03] px-3.5 py-3 text-left",
              errors.files && "border-red-400/60",
            )}
          >
            <input
              ref={fileInputRef}
              id={`${formId}-files`}
              name="files"
              type="file"
              multiple
              accept={ACCEPT}
              disabled={submitting}
              className="block w-full text-xs text-white/60 file:mr-3 file:rounded-lg file:border-0 file:bg-[#d4a574]/20 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#f3e8d8] hover:file:bg-[#d4a574]/30"
              onChange={(e) => handleFiles(e.target.files)}
            />
            <p className="mt-2 text-[11px] leading-relaxed text-white/40">
              Up to {MAX_FILES} files, 20 MB each. Files are uploaded securely and
              shared as links in WhatsApp.
            </p>
            {files.length > 0 ? (
              <ul className="mt-2 space-y-1">
                {files.map((file, index) => (
                  <li
                    key={`${file.name}-${file.size}-${index}`}
                    className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.04] px-2.5 py-1.5 text-xs text-white/80"
                  >
                    <span className="truncate">
                      {file.name}{" "}
                      <span className="text-white/40">
                        ({formatBytes(file.size)})
                      </span>
                    </span>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => removeFile(index)}
                      className="shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium text-red-200 hover:bg-red-500/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300/50 disabled:opacity-50"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          {errors.files ? (
            <p className="mt-1 text-left text-xs text-red-300">{errors.files}</p>
          ) : null}
        </div>

        <div className="mt-5 flex flex-col items-stretch gap-3 sm:mt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-left text-[11px] text-white/40 sm:max-w-[55%]">
            Saves to our CRM, then opens WhatsApp{" "}
            <span className="text-white/60">+44 7460 004748</span>.
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="btn-modern-light inline-flex items-center justify-center gap-2 rounded-[1.1rem] px-7 py-3.5 text-sm font-semibold tracking-tight focus:outline-none focus:ring-2 focus:ring-[#d4a574] focus:ring-offset-2 focus:ring-offset-[#0b0f18] disabled:cursor-wait disabled:opacity-70"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.9 11.9 0 0 0 5.76 1.47h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.44ZM12.07 21.15h-.01a9.27 9.27 0 0 1-4.72-1.3l-.34-.2-3.74.98 1-3.64-.22-.37a9.25 9.25 0 0 1-1.42-4.93c0-5.11 4.16-9.27 9.28-9.27 2.48 0 4.81.97 6.56 2.72a9.2 9.2 0 0 1 2.72 6.56c0 5.12-4.17 9.28-9.3 9.28Zm5.1-6.95c-.28-.14-1.64-.81-1.9-.9-.25-.1-.44-.14-.62.14-.18.27-.71.9-.87 1.08-.16.18-.32.2-.6.07-.28-.14-1.17-.43-2.23-1.37-.82-.73-1.38-1.64-1.54-1.92-.16-.27-.02-.42.12-.56.13-.12.28-.32.42-.48.14-.16.18-.27.28-.45.09-.18.05-.34-.02-.48-.07-.14-.62-1.5-.85-2.05-.22-.53-.45-.46-.62-.47h-.53c-.18 0-.48.07-.73.34-.25.27-.96.94-.96 2.3s.98 2.67 1.12 2.85c.14.18 1.93 2.95 4.68 4.13.65.28 1.16.45 1.56.58.65.21 1.25.18 1.72.11.52-.08 1.64-.67 1.87-1.32.23-.65.23-1.2.16-1.32-.07-.11-.25-.18-.53-.32Z" />
            </svg>
            {submitting ? "Sending…" : "Send Message"}
          </button>
        </div>

        {statusMessage ? (
          <p
            id={`${formId}-status`}
            role="status"
            className={cn(
              "mt-4 rounded-xl px-3.5 py-2.5 text-left text-xs leading-relaxed sm:text-sm",
              status === "error"
                ? "border border-red-400/25 bg-red-500/10 text-red-100"
                : "border border-emerald-400/20 bg-emerald-500/10 text-emerald-100",
            )}
          >
            {statusMessage}
          </p>
        ) : null}
      </form>
    </div>
  );
}
