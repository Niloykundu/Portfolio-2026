import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isAuthError } from "@/lib/auth";
import { siteInfo } from "@/lib/portfolio-data";
import { isDatabaseConfigured } from "@/lib/storage";
import { revalidatePortfolioCache } from "@/lib/cache";

const DEFAULT_CONTACT = {
  headline: "Let's make something together.",
  subtitle: "Open for freelance projects and collaborations.",
  email: siteInfo.email,
};

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ contact: DEFAULT_CONTACT });
  }

  try {
    const row = await prisma.siteSettings.findUnique({
      where: { id: "singleton" },
    });

    if (!row) {
      return NextResponse.json({ contact: DEFAULT_CONTACT });
    }

    return NextResponse.json({
      contact: {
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
      },
    });
  } catch (err) {
    console.error("GET /api/portfolio/contact error:", err);
    return NextResponse.json({ contact: DEFAULT_CONTACT });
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
      headline?: string;
      subtitle?: string;
      email?: string;
      inquiryId?: string;
      inquiryStatus?: string;
    };

    // Update inquiry status if inquiryId is provided
    if (body.inquiryId && body.inquiryStatus) {
      const inquiry = await prisma.contactInquiry.update({
        where: { id: body.inquiryId },
        data: { status: body.inquiryStatus },
      });
      return NextResponse.json({ inquiry });
    }

    const headline = body.headline?.trim() || DEFAULT_CONTACT.headline;
    const subtitle = body.subtitle?.trim() || DEFAULT_CONTACT.subtitle;
    const email = body.email?.trim() || DEFAULT_CONTACT.email;

    await prisma.siteSettings.upsert({
      where: { id: "singleton" },
      create: {
        id: "singleton",
        contactHeadline: headline,
        contactCtaText: subtitle,
        email,
      },
      update: {
        contactHeadline: headline,
        contactCtaText: subtitle,
        email,
      },
    });

    revalidatePortfolioCache();
    return NextResponse.json({
      contact: { headline, subtitle, email },
    });
  } catch (err) {
    console.error("PATCH /api/portfolio/contact error:", err);
    return NextResponse.json(
      { error: "Failed to save contact settings." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth(req);
  if (isAuthError(auth)) return auth;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("inquiryId");
    if (!id) {
      return NextResponse.json({ error: "inquiryId is required." }, { status: 400 });
    }

    await prisma.contactInquiry.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/portfolio/contact error:", err);
    return NextResponse.json(
      { error: "Failed to delete message." },
      { status: 500 }
    );
  }
}
