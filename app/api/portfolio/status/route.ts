import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isDatabaseConfigured, isStorageConfigured } from "@/lib/storage";

export async function GET() {
  const dbConfigured = isDatabaseConfigured();
  const storageConfigured = isStorageConfigured();

  let dbConnected = false;
  let itemCount = 0;
  let dbError: string | null = null;

  if (dbConfigured) {
    try {
      itemCount = await prisma.portfolioItem.count();
      dbConnected = true;
    } catch (err) {
      dbError =
        err instanceof Error
          ? err.message
          : "Could not connect to database or portfolio_items table does not exist yet.";
    }
  }

  return NextResponse.json({
    dbConfigured,
    storageConfigured,
    dbConnected,
    itemCount,
    dbError,
  });
}
