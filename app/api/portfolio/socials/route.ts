import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isAuthError } from "@/lib/auth";
import { siteInfo } from "@/lib/portfolio-data";
import { isDatabaseConfigured } from "@/lib/storage";
import { revalidatePortfolioCache } from "@/lib/cache";

const DEFAULT_LINKS = [
  { label: "Instagram", url: siteInfo.socials.instagram },
  { label: "Behance", url: siteInfo.socials.behance },
  { label: "YouTube", url: siteInfo.socials.youtube },
  { label: "LinkedIn", url: siteInfo.socials.linkedin },
  { label: "ArtStation", url: siteInfo.socials.artstation },
];

const DEFAULT_TAGLINE = "Design, video and 3D, made with care.";

export async function GET() {
  if (!isDatabaseConfigured()) {
    revalidatePortfolioCache();
    return NextResponse.json({
      socials: {
        tagline: DEFAULT_TAGLINE,
        links: DEFAULT_LINKS,
      },
    });
  }

  try {
    const [rows, settings] = await Promise.all([
      prisma.socialLink.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.siteSettings.findUnique({ where: { id: "singleton" } }),
    ]);

    revalidatePortfolioCache();
    return NextResponse.json({
      socials: {
        tagline: settings?.footerText || DEFAULT_TAGLINE,
        links:
          rows.length > 0
            ? rows.map((r) => ({ label: r.label, url: r.url }))
            : DEFAULT_LINKS,
      },
    });
  } catch (err) {
    console.error("GET /api/portfolio/socials error:", err);
    revalidatePortfolioCache();
    return NextResponse.json({
      socials: {
        tagline: DEFAULT_TAGLINE,
        links: DEFAULT_LINKS,
      },
    });
  }
}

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
    const body = (await req.json()) as {
      tagline?: string;
      links?: Array<{ label: string; url: string }>;
    };

    const tagline = body.tagline?.trim() || DEFAULT_TAGLINE;
    const cleanedLinks = Array.isArray(body.links)
      ? body.links
          .map((l) => ({ label: l.label.trim(), url: l.url.trim() }))
          .filter((l) => Boolean(l.label && l.url))
      : DEFAULT_LINKS;

    await prisma.$transaction([
      prisma.socialLink.deleteMany(),
      ...(cleanedLinks.length > 0
        ? [
            prisma.socialLink.createMany({
              data: cleanedLinks.map((l, idx) => ({
                platform: l.label.toLowerCase().replace(/\s+/g, "-"),
                label: l.label,
                url: l.url,
                sortOrder: idx,
              })),
            }),
          ]
        : []),
      prisma.siteSettings.upsert({
        where: { id: "singleton" },
        create: { id: "singleton", footerText: tagline },
        update: { footerText: tagline },
      }),
    ]);

    revalidatePortfolioCache();
    return NextResponse.json({
      socials: {
        tagline,
        links: cleanedLinks,
      },
    });
  } catch (err) {
    console.error("PATCH /api/portfolio/socials error:", err);
    return NextResponse.json(
      { error: "Failed to save social links." },
      { status: 500 }
    );
  }
}
