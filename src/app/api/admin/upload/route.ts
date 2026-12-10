import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/cms/auth";
import { readCMSDatabase, writeCMSDatabase } from "@/lib/cms/store";
import type { ImageAsset, ImageSourceType } from "@/lib/cms/types";

const ALLOWED_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);
const MAX_BYTES = 10 * 1024 * 1024;

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const alt = String(formData.get("alt") || "Maison Élégance interior design photograph").trim();
    const sourceType = (String(formData.get("sourceType") || "owner_supplied") as ImageSourceType);
    const targetBoard = String(formData.get("targetBoard") || "").trim();

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, message: "Please select an image file." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { ok: false, message: "Image must be under 10 MB." },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXTS.has(ext)) {
      return NextResponse.json(
        { ok: false, message: "Supported formats: JPG, PNG, WebP, AVIF." },
        { status: 400 }
      );
    }

    const safeBase = path
      .basename(file.name, ext)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || "interior-photo";

    const filename = `${safeBase}-${Date.now()}${ext}`;
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(path.join(uploadsDir, filename), bytes);

    const url = `/uploads/${filename}`;
    const asset: ImageAsset = {
      id: `img-${Date.now()}`,
      url,
      alt,
      width: 1000,
      height: 1500,
      aspectRatio: "2:3",
      sourceType,
      targetBoard,
      createdAt: new Date().toISOString(),
    };

    const db = readCMSDatabase();
    db.imageAssets.unshift(asset);
    writeCMSDatabase(db);

    return NextResponse.json({ ok: true, url, asset });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        message:
          err instanceof Error ? err.message : "Failed to upload image.",
      },
      { status: 500 }
    );
  }
}
