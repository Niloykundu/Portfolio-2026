import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createSession } from "@/lib/auth";

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      adminId?: string;
      password?: string;
    };

    const adminId = body.adminId?.trim() || "";
    const password = body.password || "";

    const expectedId = process.env.ADMIN_ID;
    const expectedPassword = process.env.ADMIN_PASSWORD;

    if (!expectedId || !expectedPassword) {
      return NextResponse.json(
        {
          error:
            "ADMIN_ID and ADMIN_PASSWORD are not configured in .env.local.",
        },
        { status: 503 }
      );
    }

    if (
      !safeEqual(adminId, expectedId) ||
      !safeEqual(password, expectedPassword)
    ) {
      return NextResponse.json(
        { error: "Invalid Admin ID or password." },
        { status: 401 }
      );
    }

    await createSession({
      userId: "admin",
      email: expectedId,
      role: "ADMIN",
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("POST /api/admin/login error:", err);
    return NextResponse.json(
      { error: "Login failed. Please try again." },
      { status: 500 }
    );
  }
}
