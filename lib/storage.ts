import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const BUCKET = process.env.NEON_STORAGE_BUCKET || "upload";

export function isStorageConfigured(): boolean {
  return Boolean(
    process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY &&
      process.env.AWS_ENDPOINT_URL_S3
  );
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

function getS3Client(): S3Client {
  if (!isStorageConfigured()) {
    throw new Error(
      "Neon Object Storage is not configured. Set AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_ENDPOINT_URL_S3, and AWS_REGION in .env.local."
    );
  }

  return new S3Client({
    region: process.env.AWS_REGION || "us-east-2",
    endpoint: process.env.AWS_ENDPOINT_URL_S3,
    forcePathStyle: true,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    },
  });
}

export function sanitizeFileName(filename: string): string {
  return filename
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function buildObjectKey(folder: string, filename: string): string {
  const cleanFolder = folder.replace(/[^a-z0-9_-]/gi, "");
  const cleanName = sanitizeFileName(filename) || "file";
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return `portfolio/${cleanFolder}/${stamp}-${cleanName}`;
}

export function getPublicObjectUrl(key: string): string {
  const endpoint = (process.env.AWS_ENDPOINT_URL_S3 || "").replace(/\/+$/, "");
  return `${endpoint}/${BUCKET}/${key}`;
}

export async function createPresignedUploadUrl(
  key: string,
  contentType: string
): Promise<string> {
  const s3 = getS3Client();
  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    ContentType: contentType || "application/octet-stream",
    CacheControl: "public, max-age=31536000, immutable",
  });
  return getSignedUrl(s3, command, { expiresIn: 900 });
}

export async function createPresignedDownloadUrl(
  key: string,
  downloadFilename: string
): Promise<string> {
  const s3 = getS3Client();
  const safeName = downloadFilename.replace(/"/g, "");
  const command = new GetObjectCommand({
    Bucket: BUCKET,
    Key: key,
    ResponseContentDisposition: `attachment; filename="${safeName}"`,
  });
  return getSignedUrl(s3, command, { expiresIn: 300 });
}

export async function uploadBufferToStorage(
  key: string,
  body: Uint8Array | Buffer,
  contentType: string
): Promise<string> {
  const s3 = getS3Client();
  await s3.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType || "application/octet-stream",
      CacheControl: "public, max-age=31536000, immutable",
    })
  );
  return getPublicObjectUrl(key);
}

export async function deleteObjectFromStorage(key: string): Promise<void> {
  if (!key || !isStorageConfigured()) return;
  const s3 = getS3Client();
  await s3.send(
    new DeleteObjectCommand({
      Bucket: BUCKET,
      Key: key,
    })
  );
}
