import { NextRequest, NextResponse } from "next/server";
import { requireAuth, isAuthError } from "@/lib/auth";
import {
  buildObjectKey,
  isStorageConfigured,
  uploadBufferToStorage,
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
    const formData = await req.formData();
    const file = formData.get("file");
    const rawFolder = formData.get("folder");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "A file is required." },
        { status: 400 }
      );
    }

    const folder =
      typeof rawFolder === "string" && ALLOWED_FOLDERS.has(rawFolder)
        ? rawFolder
        : "graphic";

    const key = buildObjectKey(folder, file.name);
    const buffer = Buffer.from(await file.arrayBuffer());
    const contentType = file.type || "application/octet-stream";

    const publicUrl = await uploadBufferToStorage(key, buffer, contentType);

    return NextResponse.json({
      key,
      publicUrl,
      contentType,
      size: file.size,
      filename: file.name,
    });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: "Failed to upload file to Neon Object Storage." },
      { status: 500 }
    );
  }
}
