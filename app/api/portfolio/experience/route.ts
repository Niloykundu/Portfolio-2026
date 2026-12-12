import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isAuthError } from "@/lib/auth";
import { experience, siteInfo } from "@/lib/portfolio-data";
import { isDatabaseConfigured } from "@/lib/storage";
import { revalidatePortfolioCache } from "@/lib/cache";

const DEFAULT_EXPERIENCE = {
  items: experience.map((e) => ({
    years: e.years,
    role: e.role,
    company: e.company,
    description: e.description,
  })),
  stats: siteInfo.stats,
};

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ experience: DEFAULT_EXPERIENCE });
  }

  try {
    const [rows, aboutRow] = await Promise.all([
      prisma.portfolioExperience.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.about.findFirst(),
    ]);

    revalidatePortfolioCache();
    return NextResponse.json({
      experience: {
        items:
          rows.length > 0
            ? rows.map((r) => ({
                years: r.years,
                role: r.role,
                company: r.company,
                description: r.description,
              }))
            : DEFAULT_EXPERIENCE.items,
        stats: aboutRow
          ? {
              projects: aboutRow.projectsCompleted,
              clients: aboutRow.clientsCount,
              years: aboutRow.yearsExperience,
            }
          : DEFAULT_EXPERIENCE.stats,
      },
    });
  } catch (err) {
    console.error("GET /api/portfolio/experience error:", err);
    return NextResponse.json({ experience: DEFAULT_EXPERIENCE });
  }
}

type ExperiencePatchPayload = {
  items?: Array<{
    years: string;
    role: string;
    company: string;
    description: string;
  }>;
  stats?: {
    projects?: number;
    clients?: number;
    years?: number;
  };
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
    const body = (await req.json()) as ExperiencePatchPayload;

    const cleanedItems = Array.isArray(body.items)
      ? body.items
          .map((item) => ({
            years: item.years.trim(),
            role: item.role.trim(),
            company: item.company.trim(),
            description: item.description.trim(),
          }))
          .filter((item) => Boolean(item.role || item.years))
      : DEFAULT_EXPERIENCE.items;

    await prisma.$transaction([
      prisma.portfolioExperience.deleteMany(),
      ...(cleanedItems.length > 0
        ? [
            prisma.portfolioExperience.createMany({
              data: cleanedItems.map((item, idx) => ({
                years: item.years,
                role: item.role,
                company: item.company,
                description: item.description,
                sortOrder: idx,
              })),
            }),
          ]
        : []),
    ]);

    const nextStats = {
      projects: Number(body.stats?.projects ?? DEFAULT_EXPERIENCE.stats.projects),
      clients: Number(body.stats?.clients ?? DEFAULT_EXPERIENCE.stats.clients),
      years: Number(body.stats?.years ?? DEFAULT_EXPERIENCE.stats.years),
    };

    const existingAbout = await prisma.about.findFirst();
    if (existingAbout) {
      await prisma.about.update({
        where: { id: existingAbout.id },
        data: {
          projectsCompleted: nextStats.projects,
          clientsCount: nextStats.clients,
          yearsExperience: nextStats.years,
        },
      });
    } else {
      await prisma.about.create({
        data: {
          title: "Clean ideas, sharp timing, good light.",
          description: siteInfo.aboutBio,
          projectsCompleted: nextStats.projects,
          clientsCount: nextStats.clients,
          yearsExperience: nextStats.years,
        },
      });
    }

    revalidatePortfolioCache();
    return NextResponse.json({
      experience: {
        items: cleanedItems,
        stats: nextStats,
      },
    });
  } catch (err) {
    console.error("PATCH /api/portfolio/experience error:", err);
    return NextResponse.json(
      { error: "Failed to save experience section." },
      { status: 500 }
    );
  }
}
