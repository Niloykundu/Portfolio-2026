import { NextRequest, NextResponse } from "next/server";
import { requireAuth, isAuthError } from "@/lib/auth";
import {
  buildObjectKey,
  createPresignedUploadUrl,
  getPublicObjectUrl,
  isStorageConfigured,
} from "@/lib/storage";

const ALLOWED_FOLDERS = new Set([
  "graphic",
  "video",
  "blender",
  "thumbnails",
  "process",
  "blend",
  "hero",
]);

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (isAuthError(auth)) return auth;

  if (!isStorageConfigured()) {
    return NextResponse.json(
      {
        error:
          "Neon Object Storage is not configured. Add AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_ENDPOINT_URL_S3, and AWS_REGION to .env.local.",
      },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as {
      filename?: string;
      contentType?: string;
      folder?: string;
    };

    const filename = body.filename?.trim();
    if (!filename) {
      return NextResponse.json(
        { error: "filename is required." },
        { status: 400 }
      );
    }

    const folder =
      body.folder && ALLOWED_FOLDERS.has(body.folder) ? body.folder : "graphic";
    const contentType =
      body.contentType?.trim() || "application/octet-stream";

    const key = buildObjectKey(folder, filename);
    const uploadUrl = await createPresignedUploadUrl(key, contentType);
    const publicUrl = getPublicObjectUrl(key);

    return NextResponse.json({
      uploadUrl,
      key,
      publicUrl,
      contentType,
    });
  } catch (err) {
    console.error("Presign error:", err);
    return NextResponse.json(
      { error: "Failed to generate upload URL." },
      { status: 500 }
    );
  }
}
