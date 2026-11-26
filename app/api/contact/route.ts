import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isAuthError } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/storage";
import { isMailerConfigured, sendContactEmail } from "@/lib/mailer";

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (isAuthError(auth)) return auth;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      inquiries: [],
      mailerConfigured: isMailerConfigured(),
    });
  }

  try {
    const inquiries = await prisma.contactInquiry.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({
      inquiries,
      mailerConfigured: isMailerConfigured(),
    });
  } catch (err) {
    console.error("GET /api/contact error:", err);
    return NextResponse.json(
      { error: "Failed to load messages." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      message?: string;
    };

    const name = body.name?.trim() || "";
    const email = body.email?.trim() || "";
    const message = body.message?.trim() || "";

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    let inquiryId: string | null = null;
    let ownerEmail: string | undefined;
    let senderDisplayName: string | undefined;

    if (isDatabaseConfigured()) {
      const [inquiry, settings] = await Promise.all([
        prisma.contactInquiry.create({
          data: {
            name,
            email,
            message,
            status: "UNREAD",
          },
        }),
        prisma.siteSettings.findUnique({
          where: { id: "singleton" },
          select: { email: true, editorName: true },
        }),
      ]);
      inquiryId = inquiry.id;
      if (settings?.email && settings.email !== "hello@youremail.com") {
        ownerEmail = settings.email;
      }
      if (settings?.editorName && settings.editorName !== "Your Name") {
        senderDisplayName = settings.editorName;
      }
    }

    let emailSent = false;
    if (isMailerConfigured()) {
      try {
        const res = await sendContactEmail({
          name,
          email,
          message,
          recipientEmail: ownerEmail,
          senderDisplayName,
        });
        emailSent = res.sent;
      } catch (mailErr) {
        console.error("Email send error (inquiry still saved):", mailErr);
      }
    }

    return NextResponse.json({
      success: true,
      inquiryId,
      emailSent,
    });
  } catch (err) {
    console.error("POST /api/contact error:", err);
    return NextResponse.json(
      { error: "Failed to send message. Please try again." },
      { status: 500 }
    );
  }
}
