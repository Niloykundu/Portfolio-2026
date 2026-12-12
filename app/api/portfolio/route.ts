import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isAuthError } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/storage";
import { revalidatePortfolioCache } from "@/lib/cache";

const VALID_SECTIONS = new Set(["GRAPHIC", "VIDEO", "BLENDER"]);

export async function GET(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ items: [] });
  }

  try {
    const { searchParams } = new URL(req.url);
    const includeUnpublished = searchParams.get("all") === "true";
    const section = searchParams.get("section")?.toUpperCase();

    const where: { published?: boolean; section?: string } = {};
    if (!includeUnpublished) where.published = true;
    if (section && VALID_SECTIONS.has(section)) where.section = section;

    const items = await prisma.portfolioItem.findMany({
      where,
      include: {
        processShots: { orderBy: { sortOrder: "asc" } },
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ items });
  } catch (err) {
    console.error("GET /api/portfolio error:", err);
    return NextResponse.json(
      { error: "Failed to fetch portfolio items." },
      { status: 500 }
    );
  }
}

type CreatePayload = {
  section?: string;
  title?: string;
  year?: number;
  tags?: string[];
  notes?: string;
  thumbnailUrl?: string;
  thumbnailKey?: string;
  outputUrl?: string;
  outputKey?: string;
  outputMimeType?: string;
  externalVideoUrl?: string;
  blendFileUrl?: string;
  blendFileKey?: string;
  blendFileName?: string;
  blendFileSize?: number;
  published?: boolean;
  processShots?: Array<{
    url: string;
    key?: string;
    caption?: string;
  }>;
};

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (isAuthError(auth)) return auth;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "DATABASE_URL is not configured in .env.local." },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as CreatePayload;
    const section = body.section?.toUpperCase() || "";
    const title = body.title?.trim() || "";
    const year = Number(body.year) || new Date().getFullYear();

    if (!VALID_SECTIONS.has(section)) {
      return NextResponse.json(
        { error: "Section must be GRAPHIC, VIDEO, or BLENDER." },
        { status: 400 }
      );
    }

    if (!title) {
      return NextResponse.json(
        { error: "Project title is required." },
        { status: 400 }
      );
    }

    if (!body.thumbnailUrl?.trim()) {
      return NextResponse.json(
        { error: "A thumbnail or output image is required." },
        { status: 400 }
      );
    }

    const tags = Array.isArray(body.tags)
      ? body.tags.map((t) => t.trim()).filter(Boolean)
      : [];

    const processShots = Array.isArray(body.processShots)
      ? body.processShots.filter((s) => Boolean(s?.url?.trim()))
      : [];

    const item = await prisma.portfolioItem.create({
      data: {
        section,
        title,
        year,
        tags,
        notes: body.notes?.trim() || null,
        thumbnailUrl: body.thumbnailUrl.trim(),
        thumbnailKey: body.thumbnailKey?.trim() || null,
        outputUrl: body.outputUrl?.trim() || null,
        outputKey: body.outputKey?.trim() || null,
        outputMimeType: body.outputMimeType?.trim() || null,
        externalVideoUrl: body.externalVideoUrl?.trim() || null,
        blendFileUrl: body.blendFileUrl?.trim() || null,
        blendFileKey: body.blendFileKey?.trim() || null,
        blendFileName: body.blendFileName?.trim() || null,
        blendFileSize:
          typeof body.blendFileSize === "number" ? body.blendFileSize : null,
        published: body.published ?? true,
        processShots: {
          create: processShots.map((shot, idx) => ({
            url: shot.url.trim(),
            key: shot.key?.trim() || null,
            caption: shot.caption?.trim() || null,
            sortOrder: idx,
          })),
        },
      },
      include: {
        processShots: { orderBy: { sortOrder: "asc" } },
      },
    });

    revalidatePortfolioCache();
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    console.error("POST /api/portfolio error:", err);
    return NextResponse.json(
      { error: "Failed to save project." },
      { status: 500 }
    );
  }
}
