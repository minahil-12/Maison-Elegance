import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/cms/auth";
import {
  readCMSDatabase,
  readSubmissions,
  writeCMSDatabase,
} from "@/lib/cms/store";
import type {
  AffiliateRecommendation,
  Article,
  Category,
  InteriorGalleryItem,
  SiteSettings,
} from "@/lib/cms/types";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = readCMSDatabase();
  const submissions = readSubmissions();
  return NextResponse.json({ db, submissions });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      action: string;
      payload: unknown;
    };
    const db = readCMSDatabase();

    switch (body.action) {
      case "upsert_article": {
        const incoming = body.payload as Article;
        if (!incoming.slug || !incoming.title) {
          return NextResponse.json(
            { ok: false, message: "Article title and slug are required." },
            { status: 400 }
          );
        }
        const now = new Date().toISOString();
        const idx = db.articles.findIndex((a) => a.id === incoming.id);
        const normalized: Article = {
          ...incoming,
          updatedAt: now,
          publishedAt: incoming.publishedAt || now,
        };
        if (idx >= 0) {
          db.articles[idx] = normalized;
        } else {
          db.articles.unshift(normalized);
        }
        break;
      }

      case "delete_article": {
        const { id } = body.payload as { id: string };
        db.articles = db.articles.filter((a) => a.id !== id);
        break;
      }

      case "update_settings": {
        const nextSettings = body.payload as SiteSettings;
        db.siteSettings = {
          ...db.siteSettings,
          ...nextSettings,
        };
        break;
      }

      case "upsert_category": {
        const incoming = body.payload as Category;
        const idx = db.categories.findIndex((c) => c.slug === incoming.slug);
        if (idx >= 0) {
          db.categories[idx] = incoming;
        } else {
          db.categories.push(incoming);
        }
        break;
      }

      case "upsert_gallery_item": {
        const incoming = body.payload as InteriorGalleryItem;
        const idx = db.galleries.findIndex((g) => g.id === incoming.id);
        if (idx >= 0) {
          db.galleries[idx] = incoming;
        } else {
          db.galleries.push(incoming);
        }
        break;
      }

      case "upsert_affiliate": {
        const incoming = body.payload as AffiliateRecommendation;
        const idx = db.affiliates.findIndex((a) => a.id === incoming.id);
        if (idx >= 0) {
          db.affiliates[idx] = incoming;
        } else {
          db.affiliates.push(incoming);
        }
        break;
      }

      default:
        return NextResponse.json(
          { ok: false, message: "Unknown CMS action." },
          { status: 400 }
        );
    }

    const result = writeCMSDatabase(db);
    if (!result.ok) {
      return NextResponse.json(
        { ok: false, message: result.error },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, db });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid CMS payload." },
      { status: 400 }
    );
  }
}
