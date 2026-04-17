import { NextRequest } from "next/server";
import { nanoid } from "nanoid";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const uploadType = formData.get("type") as string || "file";

    if (!file) {
      return Response.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.size > 100 * 1024 * 1024) {
      return Response.json({ error: "File too large (max 100MB)" }, { status: 400 });
    }

    const ext = file.name.split(".").pop() || "bin";
    const key = `${uploadType}/${nanoid(16)}.${ext}`;

    // In production, upload to your storage provider (S3, Vercel Blob, UploadThing, etc.)
    // For now, we return a generated key that references the file.
    // The actual file bytes would be stored via your chosen provider's SDK.
    //
    // Example with Vercel Blob:
    //   import { put } from '@vercel/blob';
    //   const blob = await put(key, file, { access: 'public' });
    //   return Response.json({ key: blob.url, ... });

    const bytes = await file.arrayBuffer();
    const base64 = Buffer.from(bytes).toString("base64");
    const dataUrl = `data:${file.type};base64,${base64.slice(0, 100)}...`;

    // Store in memory / return key for reference
    // In a real deployment, replace with actual blob storage upload
    return Response.json({
      key,
      name: file.name,
      size: file.size,
      type: file.type,
      // In production this would be the CDN URL from your storage provider
      url: dataUrl,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return Response.json({ error: "Upload failed" }, { status: 500 });
  }
}
