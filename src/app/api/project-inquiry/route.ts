import { NextResponse, type NextRequest } from "next/server";
import {
  ProjectInquiryPersistenceError,
  ProjectInquiryUploadError,
  ProjectInquiryValidationError,
  projectInquiryFieldsSchema,
  submitProjectInquiry,
} from "@/lib/services/projectInquiryService";

function isZodValidationError(error: unknown): boolean {
  return error instanceof Error && "issues" in (error as { issues?: unknown });
}

/**
 * POST /api/project-inquiry
 * multipart/form-data: fullName, email, whatsapp, projectTitle, description, files[]
 * Saves to D1, uploads optional files to R2, returns a WhatsApp deep link with file URLs.
 */
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const fields = projectInquiryFieldsSchema.parse({
      fullName: String(formData.get("fullName") ?? ""),
      email: String(formData.get("email") ?? ""),
      whatsapp: String(formData.get("whatsapp") ?? ""),
      projectTitle: String(formData.get("projectTitle") ?? ""),
      description: String(formData.get("description") ?? ""),
    });

    const files = formData
      .getAll("files")
      .filter((entry): entry is File => entry instanceof File && entry.size > 0);

    const { record, whatsappUrl } = await submitProjectInquiry(
      fields,
      files,
      req.url,
    );

    return NextResponse.json({
      ok: true,
      id: record.id,
      whatsappUrl,
      attachments: record.attachments.map(({ name, url, size, type }) => ({
        name,
        url,
        size,
        type,
      })),
    });
  } catch (error) {
    if (
      isZodValidationError(error) ||
      error instanceof ProjectInquiryValidationError
    ) {
      return NextResponse.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "Please check the form and try again.",
        },
        { status: 400 },
      );
    }
    if (error instanceof ProjectInquiryUploadError) {
      return NextResponse.json(
        { error: "Could not upload your files. Please try again." },
        { status: 502 },
      );
    }
    if (error instanceof ProjectInquiryPersistenceError) {
      return NextResponse.json(
        { error: "Could not save your inquiry. Please try again later." },
        { status: 500 },
      );
    }
    console.error("POST /api/project-inquiry", error);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
