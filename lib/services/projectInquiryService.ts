import { z } from "zod";
import { getDb } from "@/lib/db/d1";
import { getUploadsBucket } from "@/lib/db/uploads";

export const WHATSAPP_BUSINESS_NUMBER = "447460004748";
export const MAX_INQUIRY_FILES = 5;
export const MAX_INQUIRY_FILE_BYTES = 20 * 1024 * 1024;

const ALLOWED_EXTENSIONS = new Set([
  "pdf",
  "doc",
  "docx",
  "txt",
  "png",
  "jpg",
  "jpeg",
  "webp",
  "gif",
  "svg",
  "mp4",
  "mov",
  "webm",
  "zip",
]);

export type InquiryAttachment = {
  name: string;
  url: string;
  size: number;
  type: string;
  key: string;
};

export type ProjectInquiryRecord = {
  id: string;
  full_name: string;
  email: string;
  whatsapp: string;
  project_title: string;
  description: string;
  attachments: InquiryAttachment[];
  created_at: string;
};

export class ProjectInquiryValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ProjectInquiryValidationError";
  }
}

export class ProjectInquiryPersistenceError extends Error {
  constructor() {
    super("Failed to persist project inquiry");
    this.name = "ProjectInquiryPersistenceError";
  }
}

export class ProjectInquiryUploadError extends Error {
  constructor() {
    super("Failed to upload inquiry attachment");
    this.name = "ProjectInquiryUploadError";
  }
}

export const projectInquiryFieldsSchema = z.object({
  fullName: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(255),
  whatsapp: z
    .string()
    .trim()
    .min(8)
    .max(24)
    .refine((value) => {
      const digits = value.replace(/[^\d+]/g, "");
      const normalized = digits.startsWith("+") ? digits.slice(1) : digits;
      return /^\d{8,15}$/.test(normalized);
    }, "Invalid WhatsApp number"),
  projectTitle: z.string().trim().min(1).max(200),
  description: z.string().trim().min(10).max(4000),
});

export type ProjectInquiryFields = z.infer<typeof projectInquiryFieldsSchema>;

function sanitizeFileName(name: string): string {
  const base = name.split(/[/\\]/).pop()?.trim() || "file";
  const cleaned = base.replace(/[^\w.\-()+ ]+/g, "_").replace(/\s+/g, "-");
  return cleaned.slice(0, 120) || "file";
}

function getExtension(fileName: string): string {
  const parts = fileName.toLowerCase().split(".");
  return parts.length > 1 ? (parts.at(-1) ?? "") : "";
}

export function assertAllowedInquiryFile(file: File): void {
  if (file.size <= 0) {
    throw new ProjectInquiryValidationError("Empty files are not allowed.");
  }
  if (file.size > MAX_INQUIRY_FILE_BYTES) {
    throw new ProjectInquiryValidationError(
      `${file.name} is larger than 20 MB.`,
    );
  }
  const ext = getExtension(file.name);
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new ProjectInquiryValidationError(
      `${file.name} has an unsupported file type.`,
    );
  }
}

export function buildInquiryWhatsAppMessage(
  fields: ProjectInquiryFields,
  attachments: InquiryAttachment[],
  inquiryId: string,
): string {
  const lines = [
    "*New Project Inquiry — J Nova Systems*",
    "",
    `*Inquiry ID:* \`${inquiryId}\``,
    `*Full Name:* ${fields.fullName}`,
    `*Email:* ${fields.email}`,
    `*WhatsApp:* ${fields.whatsapp}`,
    `*Project Title:* ${fields.projectTitle}`,
    "",
    "*Description:*",
    fields.description,
  ];

  if (attachments.length > 0) {
    lines.push("", `*Reference files (${attachments.length}):*`);
    for (const file of attachments) {
      lines.push(`• ${file.name}`, `  ${file.url}`);
    }
  }

  lines.push("", "_Saved to J Nova Systems CRM · jnovasystems.com_");
  return lines.join("\n");
}

export function buildInquiryWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodeURIComponent(message)}`;
}

function originFromRequest(requestUrl: string): string {
  const url = new URL(requestUrl);
  return url.origin;
}

/**
 * Uploads optional reference files to R2 and returns public Worker URLs.
 */
export async function uploadInquiryAttachments(
  inquiryId: string,
  files: File[],
  requestUrl: string,
): Promise<InquiryAttachment[]> {
  if (files.length === 0) return [];
  if (files.length > MAX_INQUIRY_FILES) {
    throw new ProjectInquiryValidationError(
      `You can attach up to ${MAX_INQUIRY_FILES} files.`,
    );
  }

  const bucket = await getUploadsBucket();
  const origin = originFromRequest(requestUrl);
  const attachments: InquiryAttachment[] = [];

  for (const file of files) {
    assertAllowedInquiryFile(file);
    const safeName = sanitizeFileName(file.name);
    const key = `inquiries/${inquiryId}/${crypto.randomUUID()}-${safeName}`;

    try {
      await bucket.put(key, await file.arrayBuffer(), {
        httpMetadata: {
          contentType: file.type || "application/octet-stream",
          contentDisposition: `inline; filename="${safeName}"`,
        },
        customMetadata: {
          inquiryId,
          originalName: safeName,
        },
      });
    } catch (error) {
      console.error("inquiry attachment upload", error);
      throw new ProjectInquiryUploadError();
    }

    attachments.push({
      name: safeName,
      url: `${origin}/api/uploads/${key
        .split("/")
        .map((segment) => encodeURIComponent(segment))
        .join("/")}`,
      size: file.size,
      type: file.type || "application/octet-stream",
      key,
    });
  }

  return attachments;
}

/**
 * Full submit pipeline: upload → D1 → WhatsApp deep link.
 * Uses one inquiry id for both R2 object keys and the D1 row.
 */
export async function submitProjectInquiry(
  fields: ProjectInquiryFields,
  files: File[],
  requestUrl: string,
): Promise<{ record: ProjectInquiryRecord; whatsappUrl: string }> {
  const parsed = projectInquiryFieldsSchema.parse(fields);
  const inquiryId = crypto.randomUUID();
  const attachments = await uploadInquiryAttachments(
    inquiryId,
    files,
    requestUrl,
  );

  // Persist with the same id used for upload keys.
  const created_at = new Date().toISOString();
  const email = parsed.email.toLowerCase();
  const attachmentsJson = JSON.stringify(attachments);

  try {
    const db = await getDb();
    const result = await db
      .prepare(
        `INSERT INTO project_inquiries
          (id, full_name, email, whatsapp, project_title, description, attachments, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        inquiryId,
        parsed.fullName,
        email,
        parsed.whatsapp,
        parsed.projectTitle,
        parsed.description,
        attachmentsJson,
        created_at,
      )
      .run();

    if (!result.success) {
      throw new ProjectInquiryPersistenceError();
    }
  } catch (error) {
    if (
      error instanceof ProjectInquiryPersistenceError ||
      error instanceof ProjectInquiryUploadError ||
      error instanceof ProjectInquiryValidationError
    ) {
      throw error;
    }
    console.error("project_inquiries insert", error);
    throw new ProjectInquiryPersistenceError();
  }

  const record: ProjectInquiryRecord = {
    id: inquiryId,
    full_name: parsed.fullName,
    email,
    whatsapp: parsed.whatsapp,
    project_title: parsed.projectTitle,
    description: parsed.description,
    attachments,
    created_at,
  };

  const message = buildInquiryWhatsAppMessage(parsed, attachments, inquiryId);
  return {
    record,
    whatsappUrl: buildInquiryWhatsAppUrl(message),
  };
}
