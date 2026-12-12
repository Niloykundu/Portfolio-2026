import type { Metadata, Viewport } from "next";
import { Inter, Bricolage_Grotesque } from "next/font/google";
import { siteInfo } from "@/lib/portfolio-data";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0A0C0E",
};

export const metadata: Metadata = {
  title: {
    default: `${siteInfo.name} — ${siteInfo.title}`,
    template: `%s | ${siteInfo.name}`,
  },
  description: `Portfolio of ${siteInfo.name}, a graphic designer, video editor and Blender 3D artist based in ${siteInfo.location}.`,
  keywords: [
    "graphic designer",
    "video editor",
    "Blender 3D artist",
    "brand design",
    "motion graphics",
    "DaVinci Resolve",
    "portfolio",
  ],
  authors: [{ name: siteInfo.name }],
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ||
      (process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000")
  ),
  openGraph: {
    title: `${siteInfo.name} — ${siteInfo.title}`,
    description: `Portfolio of ${siteInfo.name}, a graphic designer, video editor and Blender 3D artist based in ${siteInfo.location}.`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteInfo.name} — ${siteInfo.title}`,
    description: `Portfolio of ${siteInfo.name}, a graphic designer, video editor and Blender 3D artist based in ${siteInfo.location}.`,
  },
  robots: {
    index: true,
    follow: true,
  },
};

function getStorageOrigin(): string | null {
  const raw = process.env.AWS_ENDPOINT_URL_S3;
  if (!raw) return null;
  try {
    return new URL(raw).origin;
  } catch {
    return null;
  }
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const storageOrigin = getStorageOrigin();

  return (
    <html lang="en" className={`${inter.variable} ${bricolage.variable}`}>
      {storageOrigin && (
        <head>
          <link rel="dns-prefetch" href={storageOrigin} />
          <link
            rel="preconnect"
            href={storageOrigin}
            crossOrigin="anonymous"
          />
        </head>
      )}
      <body className="bg-bg text-primary antialiased">{children}</body>
    </html>
  );
}
