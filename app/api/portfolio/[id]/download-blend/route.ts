import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createPresignedDownloadUrl, isStorageConfigured } from "@/lib/storage";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const item = await prisma.portfolioItem.findUnique({
      where: { id },
      select: {
        blendFileKey: true,
        blendFileUrl: true,
        blendFileName: true,
        title: true,
      },
    });

    if (!item || (!item.blendFileKey && !item.blendFileUrl)) {
      return NextResponse.json(
        { error: "Blender file not found." },
        { status: 404 }
      );
    }

    const filename =
      item.blendFileName ||
      `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.blend`;

    if (item.blendFileKey && isStorageConfigured()) {
      const signedUrl = await createPresignedDownloadUrl(
        item.blendFileKey,
        filename
      );
      return NextResponse.redirect(signedUrl);
    }

    if (item.blendFileUrl) {
      return NextResponse.redirect(item.blendFileUrl);
    }

    return NextResponse.json(
      { error: "Blender file unavailable." },
      { status: 404 }
    );
  } catch (err) {
    console.error("Download .blend error:", err);
    return NextResponse.json(
      { error: "Failed to prepare download." },
      { status: 500 }
    );
  }
}
