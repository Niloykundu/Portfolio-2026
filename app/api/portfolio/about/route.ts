import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isAuthError } from "@/lib/auth";
import { siteInfo, toolsDetail } from "@/lib/portfolio-data";
import { isDatabaseConfigured } from "@/lib/storage";
import { revalidatePortfolioCache } from "@/lib/cache";

const DEFAULT_ABOUT = {
  heading: "Clean ideas, sharp timing, good light.",
  bio: siteInfo.aboutBio,
  tools: toolsDetail,
};

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ about: DEFAULT_ABOUT });
  }

  try {
    const [aboutRow, softwareRows] = await Promise.all([
      prisma.about.findFirst(),
      prisma.software.findMany({ orderBy: { sortOrder: "asc" } }),
    ]);

    revalidatePortfolioCache();
    return NextResponse.json({
      about: {
        heading:
          aboutRow?.title && aboutRow.title !== "ABOUT THE EDITOR"
            ? aboutRow.title
            : DEFAULT_ABOUT.heading,
        bio: aboutRow?.description || DEFAULT_ABOUT.bio,
        tools:
          softwareRows.length > 0
            ? softwareRows.map((s) => ({
                name: s.name,
                use: s.description || "",
              }))
            : DEFAULT_ABOUT.tools,
      },
    });
  } catch (err) {
    console.error("GET /api/portfolio/about error:", err);
    return NextResponse.json({ about: DEFAULT_ABOUT });
  }
}

type AboutPatchPayload = {
  heading?: string;
  bio?: string;
  tools?: Array<{ name: string; use: string }>;
};

export async function PATCH(req: NextRequest) {
  const auth = await requireAuth(req);
  if (isAuthError(auth)) return auth;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "DATABASE_URL is not configured in .env.local." },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as AboutPatchPayload;
    const heading = body.heading?.trim() || DEFAULT_ABOUT.heading;
    const bio = body.bio?.trim() || DEFAULT_ABOUT.bio;

    const existing = await prisma.about.findFirst();

    if (existing) {
      await prisma.about.update({
        where: { id: existing.id },
        data: { title: heading, description: bio },
      });
    } else {
      await prisma.about.create({
        data: { title: heading, description: bio },
      });
    }

    let savedTools = DEFAULT_ABOUT.tools;

    if (Array.isArray(body.tools)) {
      const cleaned = body.tools
        .map((t) => ({ name: t.name.trim(), use: t.use.trim() }))
        .filter((t) => Boolean(t.name));

      await prisma.$transaction([
        prisma.software.deleteMany(),
        ...(cleaned.length > 0
          ? [
              prisma.software.createMany({
                data: cleaned.map((t, idx) => ({
                  name: t.name,
                  description: t.use,
                  sortOrder: idx,
                })),
              }),
            ]
          : []),
      ]);

      savedTools = cleaned;
    }

    revalidatePortfolioCache();
    return NextResponse.json({
      about: {
        heading,
        bio,
        tools: savedTools,
      },
    });
  } catch (err) {
    console.error("PATCH /api/portfolio/about error:", err);
    return NextResponse.json(
      { error: "Failed to save about section." },
      { status: 500 }
    );
  }
}
