import { NextResponse, type NextRequest } from "next/server";
import { getUploadsBucket } from "@/lib/db/uploads";

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

/**
 * GET /api/uploads/inquiries/{id}/{file}
 * Public read for shareable WhatsApp attachment links (unguessable UUID paths).
 */
export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const { path } = await context.params;
    if (!path?.length) {
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    }

    // Only serve inquiry uploads; never list or serve arbitrary prefixes.
    if (path[0] !== "inquiries" || path.length < 3) {
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    }

    const key = path.map(decodeURIComponent).join("/");
    const bucket = await getUploadsBucket();
    const object = await bucket.get(key);

    if (!object) {
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    }

    const headers = new Headers();
    headers.set(
      "Content-Type",
      object.httpMetadata?.contentType || "application/octet-stream",
    );
    if (object.httpMetadata?.contentDisposition) {
      headers.set("Content-Disposition", object.httpMetadata.contentDisposition);
    }
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
    headers.set("ETag", object.httpEtag);

    return new NextResponse(object.body, { status: 200, headers });
  } catch (error) {
    console.error("GET /api/uploads", error);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
