import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import { PORTFOLIO_CACHE_TAG } from "@/lib/cache";
import { isDatabaseConfigured } from "@/lib/storage";
import {
  siteInfo,
  toolsDetail,
  experience,
  graphicProjects,
  videoProjects,
  blenderProjects,
  type Project,
} from "@/lib/portfolio-data";

export type ExperienceItem = {
  years: string;
  role: string;
  company: string;
  description: string;
};

export type ExperienceSettings = {
  items: ExperienceItem[];
  stats: {
    projects: number;
    clients: number;
    years: number;
  };
};

const DEFAULT_EXPERIENCE: ExperienceSettings = {
  items: experience.map((e) => ({
    years: e.years,
    role: e.role,
    company: e.company,
    description: e.description,
  })),
  stats: siteInfo.stats,
};

export const getExperienceSettings = unstable_cache(
  async (): Promise<ExperienceSettings> => {
    if (!isDatabaseConfigured()) {
      return DEFAULT_EXPERIENCE;
    }

    try {
      const [rows, aboutRow] = await Promise.all([
        prisma.portfolioExperience.findMany({ orderBy: { sortOrder: "asc" } }),
        prisma.about.findFirst(),
      ]);

      return {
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
      };
    } catch {
      return DEFAULT_EXPERIENCE;
    }
  },
  ["portfolio-experience"],
  { revalidate: 300, tags: [PORTFOLIO_CACHE_TAG] }
);

export type AboutSettings = {
  heading: string;
  bio: string;
  tools: Array<{ name: string; use: string }>;
};

const DEFAULT_ABOUT: AboutSettings = {
  heading: "Clean ideas, sharp timing, good light.",
  bio: siteInfo.aboutBio,
  tools: toolsDetail,
};

export const getAboutSettings = unstable_cache(
  async (): Promise<AboutSettings> => {
    if (!isDatabaseConfigured()) {
      return DEFAULT_ABOUT;
    }

    try {
      const [aboutRow, softwareRows] = await Promise.all([
        prisma.about.findFirst(),
        prisma.software.findMany({ orderBy: { sortOrder: "asc" } }),
      ]);

      return {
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
      };
    } catch {
      return DEFAULT_ABOUT;
    }
  },
  ["portfolio-about"],
  { revalidate: 300, tags: [PORTFOLIO_CACHE_TAG] }
);

export type HeroSettings = {
  editorName: string;
  headline: string;
  subheadline: string;
  heroImageUrl: string;
  availabilityStatus: boolean;
  availabilityText: string;
  ctaPrimaryText: string;
  ctaSecondaryText: string;
};

const DEFAULT_HERO: HeroSettings = {
  editorName: siteInfo.name,
  headline: "Designer, video editor & 3D artist.",
  subheadline: siteInfo.bio,
  heroImageUrl: siteInfo.portrait,
  availabilityStatus: siteInfo.available,
  availabilityText: "Available for freelance",
  ctaPrimaryText: "View work",
  ctaSecondaryText: "Contact",
};

export type ContactSettings = {
  headline: string;
  subtitle: string;
  email: string;
};

const DEFAULT_CONTACT: ContactSettings = {
  headline: "Let's make something together.",
  subtitle: "Open for freelance projects and collaborations.",
  email: siteInfo.email,
};

export type FooterSettings = {
  tagline: string;
  links: Array<{ label: string; url: string }>;
};

const DEFAULT_FOOTER: FooterSettings = {
  tagline: "Design, video and 3D, made with care.",
  links: [
    { label: "Instagram", url: siteInfo.socials.instagram },
    { label: "LinkedIn", url: siteInfo.socials.linkedin },
  ],
};

export const getFooterSettings = unstable_cache(
  async (): Promise<FooterSettings> => {
    if (!isDatabaseConfigured()) {
      return DEFAULT_FOOTER;
    }

    try {
      const [rows, settings] = await Promise.all([
        prisma.socialLink.findMany({ orderBy: { sortOrder: "asc" } }),
        prisma.siteSettings.findUnique({ where: { id: "singleton" } }),
      ]);

      return {
        tagline: settings?.footerText || DEFAULT_FOOTER.tagline,
        links:
          rows.length > 0
            ? rows.map((r) => ({ label: r.label, url: r.url }))
            : DEFAULT_FOOTER.links,
      };
    } catch {
      return DEFAULT_FOOTER;
    }
  },
  ["portfolio-footer"],
  { revalidate: 300, tags: [PORTFOLIO_CACHE_TAG] }
);

export const getContactSettings = unstable_cache(
  async (): Promise<ContactSettings> => {
    if (!isDatabaseConfigured()) {
      return DEFAULT_CONTACT;
    }

    try {
      const row = await prisma.siteSettings.findUnique({
        where: { id: "singleton" },
      });
      if (!row) return DEFAULT_CONTACT;

      return {
        headline:
          row.contactHeadline &&
          row.contactHeadline !== "LET'S MAKE SOMETHING\nWORTH WATCHING."
            ? row.contactHeadline
            : DEFAULT_CONTACT.headline,
        subtitle:
          row.contactCtaText && row.contactCtaText !== "START A PROJECT"
            ? row.contactCtaText
            : DEFAULT_CONTACT.subtitle,
        email:
          row.email && row.email !== "hello@youremail.com"
            ? row.email
            : DEFAULT_CONTACT.email,
      };
    } catch {
      return DEFAULT_CONTACT;
    }
  },
  ["portfolio-contact"],
  { revalidate: 300, tags: [PORTFOLIO_CACHE_TAG] }
);

export const getHeroSettings = unstable_cache(
  async (): Promise<HeroSettings> => {
    if (!isDatabaseConfigured()) {
      return DEFAULT_HERO;
    }

    try {
      const row = await prisma.siteSettings.findUnique({
        where: { id: "singleton" },
      });
      if (!row) return DEFAULT_HERO;

      return {
        editorName: row.editorName || DEFAULT_HERO.editorName,
        headline: row.headline || DEFAULT_HERO.headline,
        subheadline: row.subheadline || DEFAULT_HERO.subheadline,
        heroImageUrl: row.heroImageUrl || DEFAULT_HERO.heroImageUrl,
        availabilityStatus: row.availabilityStatus,
        availabilityText: row.availabilityText || DEFAULT_HERO.availabilityText,
        ctaPrimaryText: row.ctaPrimaryText || DEFAULT_HERO.ctaPrimaryText,
        ctaSecondaryText: row.ctaSecondaryText || DEFAULT_HERO.ctaSecondaryText,
      };
    } catch {
      return DEFAULT_HERO;
    }
  },
  ["portfolio-hero"],
  { revalidate: 300, tags: [PORTFOLIO_CACHE_TAG] }
);

export type PortfolioSectionsData = {
  graphic: Project[];
  video: Project[];
  blender: Project[];
};

export const getPortfolioSections = unstable_cache(
  async (): Promise<PortfolioSectionsData> => {
    if (!isDatabaseConfigured()) {
      return {
        graphic: graphicProjects,
        video: videoProjects,
        blender: blenderProjects,
      };
    }

    try {
      const items = await prisma.portfolioItem.findMany({
        where: { published: true },
        include: {
          processShots: {
            orderBy: { sortOrder: "asc" },
          },
        },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      });

      const mapItem = (item: (typeof items)[number]): Project => ({
        id: item.id,
        title: item.title,
        year: item.year,
        tags: item.tags,
        image: item.thumbnailUrl,
        outputUrl: item.outputUrl ?? undefined,
        outputMimeType: item.outputMimeType ?? undefined,
        videoUrl: item.externalVideoUrl ?? undefined,
        blendFileUrl: item.blendFileUrl ?? undefined,
        blendFileName: item.blendFileName ?? undefined,
        blendFileSize: item.blendFileSize ?? undefined,
        notes: item.notes ?? undefined,
        processShots: item.processShots.map((shot) => ({
          id: shot.id,
          url: shot.url,
          caption: shot.caption,
        })),
      });

      const dbGraphic = items
        .filter((i) => i.section === "GRAPHIC")
        .map(mapItem);
      const dbVideo = items
        .filter((i) => i.section === "VIDEO")
        .map(mapItem);
      const dbBlender = items
        .filter((i) => i.section === "BLENDER")
        .map(mapItem);

      return {
        graphic: dbGraphic.length > 0 ? dbGraphic : graphicProjects,
        video: dbVideo.length > 0 ? dbVideo : videoProjects,
        blender: dbBlender.length > 0 ? dbBlender : blenderProjects,
      };
    } catch (err) {
      console.warn("Falling back to static portfolio data:", err);
      return {
        graphic: graphicProjects,
        video: videoProjects,
        blender: blenderProjects,
      };
    }
  },
  ["portfolio-sections"],
  { revalidate: 300, tags: [PORTFOLIO_CACHE_TAG] }
);
