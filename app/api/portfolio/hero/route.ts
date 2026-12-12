import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isAuthError } from "@/lib/auth";
import { siteInfo } from "@/lib/portfolio-data";
import { deleteObjectFromStorage, isDatabaseConfigured } from "@/lib/storage";
import { revalidatePortfolioCache } from "@/lib/cache";

const DEFAULT_HERO = {
  editorName: siteInfo.name,
  headline: "Designer, video editor & 3D artist.",
  subheadline: siteInfo.bio,
  heroImageUrl: siteInfo.portrait,
  heroImagePublicId: null as string | null,
  availabilityStatus: siteInfo.available,
  availabilityText: "Available for freelance",
  ctaPrimaryText: "View work",
  ctaSecondaryText: "Contact",
};

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ hero: DEFAULT_HERO });
  }

  try {
    const row = await prisma.siteSettings.findUnique({
      where: { id: "singleton" },
    });

    if (!row) {
      return NextResponse.json({ hero: DEFAULT_HERO });
    }

    revalidatePortfolioCache();
    return NextResponse.json({
      hero: {
        editorName: row.editorName,
        headline: row.headline,
        subheadline: row.subheadline ?? DEFAULT_HERO.subheadline,
        heroImageUrl: row.heroImageUrl ?? DEFAULT_HERO.heroImageUrl,
        heroImagePublicId: row.heroImagePublicId,
        availabilityStatus: row.availabilityStatus,
        availabilityText: row.availabilityText,
        ctaPrimaryText: row.ctaPrimaryText,
        ctaSecondaryText: row.ctaSecondaryText,
      },
    });
  } catch (err) {
    console.error("GET /api/portfolio/hero error:", err);
    return NextResponse.json({ hero: DEFAULT_HERO });
  }
}

type HeroPatchPayload = {
  editorName?: string;
  headline?: string;
  subheadline?: string;
  heroImageUrl?: string;
  heroImagePublicId?: string | null;
  availabilityStatus?: boolean;
  availabilityText?: string;
  ctaPrimaryText?: string;
  ctaSecondaryText?: string;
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
    const body = (await req.json()) as HeroPatchPayload;

    const existing = await prisma.siteSettings.findUnique({
      where: { id: "singleton" },
    });

    if (
      body.heroImagePublicId !== undefined &&
      existing?.heroImagePublicId &&
      existing.heroImagePublicId !== body.heroImagePublicId
    ) {
      await deleteObjectFromStorage(existing.heroImagePublicId).catch(() => {});
    }

    const updated = await prisma.siteSettings.upsert({
      where: { id: "singleton" },
      create: {
        id: "singleton",
        siteName: body.editorName?.trim() || DEFAULT_HERO.editorName,
        editorName: body.editorName?.trim() || DEFAULT_HERO.editorName,
        headline: body.headline?.trim() || DEFAULT_HERO.headline,
        subheadline: body.subheadline?.trim() || DEFAULT_HERO.subheadline,
        heroImageUrl: body.heroImageUrl?.trim() || DEFAULT_HERO.heroImageUrl,
        heroImagePublicId: body.heroImagePublicId?.trim() || null,
        availabilityStatus:
          body.availabilityStatus ?? DEFAULT_HERO.availabilityStatus,
        availabilityText:
          body.availabilityText?.trim() || DEFAULT_HERO.availabilityText,
        ctaPrimaryText:
          body.ctaPrimaryText?.trim() || DEFAULT_HERO.ctaPrimaryText,
        ctaSecondaryText:
          body.ctaSecondaryText?.trim() || DEFAULT_HERO.ctaSecondaryText,
      },
      update: {
        ...(body.editorName !== undefined
          ? {
              editorName: body.editorName.trim(),
              siteName: body.editorName.trim(),
            }
          : {}),
        ...(body.headline !== undefined
          ? { headline: body.headline.trim() }
          : {}),
        ...(body.subheadline !== undefined
          ? { subheadline: body.subheadline.trim() }
          : {}),
        ...(body.heroImageUrl !== undefined
          ? { heroImageUrl: body.heroImageUrl.trim() }
          : {}),
        ...(body.heroImagePublicId !== undefined
          ? { heroImagePublicId: body.heroImagePublicId?.trim() || null }
          : {}),
        ...(body.availabilityStatus !== undefined
          ? { availabilityStatus: body.availabilityStatus }
          : {}),
        ...(body.availabilityText !== undefined
          ? { availabilityText: body.availabilityText.trim() }
          : {}),
        ...(body.ctaPrimaryText !== undefined
          ? { ctaPrimaryText: body.ctaPrimaryText.trim() }
          : {}),
        ...(body.ctaSecondaryText !== undefined
          ? { ctaSecondaryText: body.ctaSecondaryText.trim() }
          : {}),
      },
    });

    revalidatePortfolioCache();
    return NextResponse.json({
      hero: {
        editorName: updated.editorName,
        headline: updated.headline,
        subheadline: updated.subheadline ?? DEFAULT_HERO.subheadline,
        heroImageUrl: updated.heroImageUrl ?? DEFAULT_HERO.heroImageUrl,
        heroImagePublicId: updated.heroImagePublicId,
        availabilityStatus: updated.availabilityStatus,
        availabilityText: updated.availabilityText,
        ctaPrimaryText: updated.ctaPrimaryText,
        ctaSecondaryText: updated.ctaSecondaryText,
      },
    });
  } catch (err) {
    console.error("PATCH /api/portfolio/hero error:", err);
    return NextResponse.json(
      { error: "Failed to save hero settings." },
      { status: 500 }
    );
  }
}
