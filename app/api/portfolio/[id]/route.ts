import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isAuthError } from "@/lib/auth";
import { deleteObjectFromStorage } from "@/lib/storage";
import { revalidatePortfolioCache } from "@/lib/cache";

const VALID_SECTIONS = new Set(["GRAPHIC", "VIDEO", "BLENDER"]);

type PatchPayload = {
  section?: string;
  title?: string;
  year?: number;
  tags?: string[];
  notes?: string | null;
  published?: boolean;
  thumbnailUrl?: string;
  thumbnailKey?: string | null;
  outputUrl?: string | null;
  outputKey?: string | null;
  outputMimeType?: string | null;
  externalVideoUrl?: string | null;
  blendFileUrl?: string | null;
  blendFileKey?: string | null;
  blendFileName?: string | null;
  blendFileSize?: number | null;
  processShots?: Array<{
    url: string;
    key?: string | null;
    caption?: string | null;
  }>;
};

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (isAuthError(auth)) return auth;

  try {
    const { id } = await context.params;
    const body = (await req.json()) as PatchPayload;

    const existing = await prisma.portfolioItem.findUnique({
      where: { id },
      include: { processShots: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Project not found." },
        { status: 404 }
      );
    }

    const keysToDelete: string[] = [];

    if (
      body.thumbnailKey !== undefined &&
      existing.thumbnailKey &&
      existing.thumbnailKey !== body.thumbnailKey &&
      existing.thumbnailKey !== body.outputKey
    ) {
      keysToDelete.push(existing.thumbnailKey);
    }

    if (
      body.outputKey !== undefined &&
      existing.outputKey &&
      existing.outputKey !== body.outputKey &&
      existing.outputKey !== body.thumbnailKey
    ) {
      keysToDelete.push(existing.outputKey);
    }

    if (
      body.blendFileKey !== undefined &&
      existing.blendFileKey &&
      existing.blendFileKey !== body.blendFileKey
    ) {
      keysToDelete.push(existing.blendFileKey);
    }

    let nextProcessShotsUpdate:
      | {
          deleteMany: Record<string, never>;
          create: Array<{
            url: string;
            key: string | null;
            caption: string | null;
            sortOrder: number;
          }>;
        }
      | undefined;

    if (Array.isArray(body.processShots)) {
      const incomingKeys = new Set(
        body.processShots.map((s) => s.key).filter((k): k is string => Boolean(k))
      );
      for (const oldShot of existing.processShots) {
        if (oldShot.key && !incomingKeys.has(oldShot.key)) {
          keysToDelete.push(oldShot.key);
        }
      }

      const validShots = body.processShots.filter((s) => Boolean(s?.url?.trim()));
      nextProcessShotsUpdate = {
        deleteMany: {},
        create: validShots.map((shot, idx) => ({
          url: shot.url.trim(),
          key: shot.key?.trim() || null,
          caption: shot.caption?.trim() || null,
          sortOrder: idx,
        })),
      };
    }

    const nextSection = body.section?.toUpperCase();

    const item = await prisma.portfolioItem.update({
      where: { id },
      data: {
        ...(nextSection && VALID_SECTIONS.has(nextSection)
          ? { section: nextSection }
          : {}),
        ...(body.title !== undefined ? { title: body.title.trim() } : {}),
        ...(body.year !== undefined ? { year: Number(body.year) } : {}),
        ...(body.tags !== undefined
          ? { tags: body.tags.map((t) => t.trim()).filter(Boolean) }
          : {}),
        ...(body.notes !== undefined
          ? { notes: body.notes?.trim() || null }
          : {}),
        ...(body.published !== undefined ? { published: body.published } : {}),
        ...(body.thumbnailUrl !== undefined
          ? { thumbnailUrl: body.thumbnailUrl.trim() }
          : {}),
        ...(body.thumbnailKey !== undefined
          ? { thumbnailKey: body.thumbnailKey?.trim() || null }
          : {}),
        ...(body.outputUrl !== undefined
          ? { outputUrl: body.outputUrl?.trim() || null }
          : {}),
        ...(body.outputKey !== undefined
          ? { outputKey: body.outputKey?.trim() || null }
          : {}),
        ...(body.outputMimeType !== undefined
          ? { outputMimeType: body.outputMimeType?.trim() || null }
          : {}),
        ...(body.externalVideoUrl !== undefined
          ? { externalVideoUrl: body.externalVideoUrl?.trim() || null }
          : {}),
        ...(body.blendFileUrl !== undefined
          ? { blendFileUrl: body.blendFileUrl?.trim() || null }
          : {}),
        ...(body.blendFileKey !== undefined
          ? { blendFileKey: body.blendFileKey?.trim() || null }
          : {}),
        ...(body.blendFileName !== undefined
          ? { blendFileName: body.blendFileName?.trim() || null }
          : {}),
        ...(body.blendFileSize !== undefined
          ? { blendFileSize: body.blendFileSize }
          : {}),
        ...(nextProcessShotsUpdate
          ? { processShots: nextProcessShotsUpdate }
          : {}),
      },
      include: {
        processShots: { orderBy: { sortOrder: "asc" } },
      },
    });

    if (keysToDelete.length > 0) {
      await Promise.allSettled(
        keysToDelete.map((key) => deleteObjectFromStorage(key))
      );
    }

    revalidatePortfolioCache();
    return NextResponse.json({ item });
  } catch (err) {
    console.error("PATCH /api/portfolio/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update project." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (isAuthError(auth)) return auth;

  try {
    const { id } = await context.params;

    const existing = await prisma.portfolioItem.findUnique({
      where: { id },
      include: { processShots: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Project not found." },
        { status: 404 }
      );
    }

    const keysToDelete = [
      existing.thumbnailKey,
      existing.outputKey,
      existing.blendFileKey,
      ...existing.processShots.map((s) => s.key),
    ].filter((k): k is string => Boolean(k));

    await prisma.portfolioItem.delete({ where: { id } });

    await Promise.allSettled(
      keysToDelete.map((key) => deleteObjectFromStorage(key))
    );

    revalidatePortfolioCache();
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/portfolio/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete project." },
      { status: 500 }
    );
  }
}
